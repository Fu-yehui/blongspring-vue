import axios from 'axios'
import constants from '../utils/constants'

import { refreshToken } from './modules'

// 刷新锁：防止重复刷新
let isRefreshing = false
// 请求队列：等待刷新完成的请求
let refreshSubscribers: Array<(token: string | null) => void> = []

// 添加到队列
const subscribeTokenRefresh = (cb: (token: string | null) => void) => {
  refreshSubscribers.push(cb)
}

// 执行队列
const onRefreshed = (token: string | null) => {
  refreshSubscribers.forEach(cb => cb(token))
  refreshSubscribers = []
}

// 创建 axios 实例
const api = axios.create({
  baseURL: constants.BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
api.interceptors.request.use(
  async (config) => {
    // 添加 token
    let token = localStorage.getItem('token')
    if (token) {
      // 跳过刷新 token 的请求本身，避免无限循环
      const isRefreshRequest = config.url?.includes(constants.auth_refresh_token_url)
      if (!isRefreshRequest) {
        const result = await refresh()
        if (result === true) {
          // 执行了刷新，token 已更新
          token = localStorage.getItem('token')
        } else if (typeof result === 'string') {
          // 返回的是 token 字符串，表示等待刷新完成
          token = result || token
        }
      }
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)
const refresh = async () => {
  // 如果正在刷新，返回 Promise 等待刷新完成
  if (isRefreshing) {
    console.log('token 正在刷新中，加入等待队列')
    return new Promise<string>((resolve) => {
      subscribeTokenRefresh((token: string | null) => {
        resolve(token || '')
      })
    })
  }

  const { useUserInfoStore } = await import('@/stores/userinfo')
  const userinfo = useUserInfoStore()
  console.log('refresh')
  if (userinfo.tokenNeedsRefresh()) {
    console.log('token needs refresh')
    isRefreshing = true // 加锁
    try {
      const response = await refreshToken()
      if (response.code === 200) {
        console.log('token refresh success', response)
        userinfo.setTokenAndExpiration(response.data.token, response.data.expiration)
        const newToken = response.data.token
        onRefreshed(newToken) // 执行队列
        return true
      } else {
        console.log('token refresh failed', response)
        onRefreshed(null) // 刷新失败，通知队列
        return false
      }
    } catch (e) {
      console.log(e)
      onRefreshed(null) // 异常，通知队列
      return false
    } finally {
      isRefreshing = false // 释放锁
    }
  }
  return false
}

// 响应拦截器
api.interceptors.response.use(
  async (response) => {
    if (response.data.code === 401) {
      const { useUserInfoStore } = await import('@/stores/userinfo')
      const userinfo = useUserInfoStore()
      userinfo.logout()
      window.location.href = '/login'
      return Promise.reject(response)
    }
    return response.data
  },
  (error) => {
    // 处理 401 状态
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api