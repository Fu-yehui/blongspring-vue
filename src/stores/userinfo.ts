import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { User } from '@/api/modules/type'

export const useUserInfoStore = defineStore('userinfo', () => {
  const isLoggedIn = ref(false)
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const expiration = ref<number | null>(null)
  const expiresAt = ref<number | null>(null) // 直接存储过期时间戳

  function setTokenAndExpiration(tokenValue: string, expirationValue: number) {
    token.value = tokenValue
    expiration.value = expirationValue
    expiresAt.value = Date.now() + expirationValue // 计算并设置过期时间戳
    localStorage.setItem('token', tokenValue)
  }
  function setLoginInfo(userData: any, tokenValue: string, expirationValue: number) {
    isLoggedIn.value = true
    user.value = userData
    token.value = tokenValue
    expiration.value = expirationValue
    expiresAt.value = Date.now() + expirationValue // 计算并设置过期时间戳
    localStorage.setItem('token', tokenValue)
  }
  function isTokenValid() {
    console.log('判断token是否有效')
    console.log('Date.now()',Date.now())
    console.log('expiresAt',expiresAt.value)
    console.log('Date.now() > expiresAt.value',Date.now() > expiresAt.value)
    if (Date.now() > expiresAt.value) {
      console.log('token已过期,请登录')
      logout()
      return false
    }
    return true
  }

  function logout() {
    console.log('logout！ 清除localStorage中的token和user-store,pinia 中的数据全部重置')
    localStorage.removeItem('token')
    localStorage.removeItem('user-store')
    isLoggedIn.value = false
    user.value = null
    token.value = null
    expiration.value = null
    expiresAt.value = null
  }
  function tokenNeedsRefresh() {
    if (!expiresAt.value) return false
    const now = Date.now()
    const timeUntilExpiry = expiresAt.value - now
    return timeUntilExpiry < 180000
  }

  return { isLoggedIn, user, token, expiration, expiresAt, logout, isTokenValid,setLoginInfo, tokenNeedsRefresh, setTokenAndExpiration }
},
  {
    persist: {
      key: 'user-store',      // 自定义 localStorage 的 key
      storage: localStorage  // 存储方式
    }
  })
