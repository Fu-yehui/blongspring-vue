import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useUserInfoStore = defineStore('userinfo', () => {
  const isLoggedIn = ref(false)
  const user = ref(null)

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user-store')
    isLoggedIn.value = false
    user.value = null
  }

  return { isLoggedIn, user, logout }
},
  {
    persist: {
      key: 'user-store',      // 自定义 localStorage 的 key
      storage: localStorage,  // 存储方式
      paths: ['user']     // 只持久化 userInfo，token 已单独管理
    }
  })
