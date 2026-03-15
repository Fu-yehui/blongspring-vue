<script setup>
import { ref } from 'vue'
import { login } from '@/api/modules'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserInfoStore } from '@/stores/userinfo'


const identifier = ref('')
const password = ref('')
const loading = ref(false)
const error = ref(null)
const router = useRouter()
const route = useRoute()
const userInfo = useUserInfoStore()
const isSuccess = ref(false)
const errorMsgObject = ref({
   identifier: null,
   password: null
})
const clearErrorMsg = (field) => {
   errorMsgObject.value[field] = null
}
const handleLogin = async () => {
   errorMsgObject.value = { identifier: null, password: null }
   loading.value = true
   error.value = null
   const params = { identifier: identifier.value, password: password.value }
   console.log('登入 params:', params)
   try {
      const response = await login(params)
      console.log('登入 response:', response)
      if (response.code === 200) {
         console.log('登入成功：', response.data)
         // 保存用户信息，Token
         // localStorage.setItem('user', JSON.stringify(response.data.user))
         // userInfo.user = response.data.user
         // userInfo.isLoggedIn = true
         // userInfo.token = response.data.token
         // userInfo.expiration = response.data.expiration
         userInfo.setLoginInfo(response.data.user, response.data.token, response.data.expiration)
         // console.log('expiresAt:',userInfo.expiresAt)
         // localStorage.setItem('token', response.data.token)
         const redirect = localStorage.getItem('redirect')
         isSuccess.value=true
         setTimeout(()=>{
              redirect ? router.push(redirect) : router.push('/')
         },3000)
      } else if (response.code == 4000) {
         errorMsgObject.value = response.data
      } else if (response.code == 2003) {
         errorMsgObject.value.password = response.message
      } else if (response.code == 2006) {
         errorMsgObject.value.identifier = response.message
      }
   } catch (err) {
      error.value = err.message
   } finally {
      loading.value = false
   }
}
</script>

<template>
   <div class="login-container">
      <div class="login-card">
         <h1 class="login-title">欢迎登录</h1>

         <div v-if="loading" class="loading-container">
            <LoadingSpinner>
               <p>登入中...</p>
            </LoadingSpinner>
         </div>

         <div v-else-if="error" class="error-container">
            <div class="error-content">
               <h2>😢 登入失败！</h2>
               <p>{{ error }}</p>
            </div>
         </div>
         <!-- 成功状态 -->
         <div v-else-if="isSuccess" class="success-container">
            <div class="success-content">
               <div class="success-icon">✓</div>
               <h2>登入成功！{{ userInfo.user.username }}</h2>
               <p>即将跳转到原访问页面...</p>
                <button @click="router.push('/')" class="back-btn">点击首页</button>
            </div>
         </div>

         <form v-else class="login-form" @submit.prevent="handleLogin">
            <div class="form-group">
               <input type="text" id="identifier" class="form-input"
                  :class="{ 'input-error': errorMsgObject.identifier }" placeholder="请输入用户名或邮箱" v-model="identifier"
                  autocomplete="username" @input="clearErrorMsg('identifier')" />
               <span v-if="errorMsgObject.identifier !== null" class="error-message">
                  {{ errorMsgObject.identifier }}
               </span>
            </div>

            <div class="form-group">
               <input type="password" id="password" class="form-input"
                  :class="{ 'input-error': errorMsgObject.password }" placeholder="请输入密码" v-model="password"
                  autocomplete="current-password" @input="clearErrorMsg('password')" />
               <span v-if="errorMsgObject.password !== null" class="error-message">
                  {{ errorMsgObject.password }}
               </span>
            </div>

            <button type="submit" class="login-button" :disabled="loading">
               登入
            </button>
         </form>
      </div>
   </div>
</template>

<style scoped>
.login-container {
   min-height: 100vh;
   display: flex;
   align-items: center;
   justify-content: center;
   background: var(--bg-page);
   padding: 20px;
}

.login-card {
   background: var(--bg-card);
   border-radius: var(--radius-medium);
   box-shadow: var(--shadow-card);
   border: 1px solid var(--border-light);
   padding: 40px;
   width: 100%;
   max-width: 400px;
   animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
   from {
      opacity: 0;
      transform: translateY(20px);
   }

   to {
      opacity: 1;
      transform: translateY(0);
   }
}

.login-title {
   text-align: center;
   color: var(--text-primary);
   font-size: 24px;
   margin-bottom: 32px;
   font-weight: 600;
}

.loading-container,
.error-container {
   display: flex;
   justify-content: center;
   align-items: center;
   min-height: 200px;
}

.error-content h2 {
   color: #ff4d4f;
   font-size: 18px;
   margin-bottom: 8px;
}

.error-content p {
   color: var(--text-secondary);
   font-size: 13px;
}

.success-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 200px;
}

.success-content {
    text-align: center;
}

.success-icon {
    width: 60px;
    height: 60px;
    background: #52c41a;
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    margin: 0 auto 16px;
    animation: scaleIn 0.3s ease-out;
}

@keyframes scaleIn {
    from {
        transform: scale(0);
    }
    to {
        transform: scale(1);
    }
}

.login-form {
   display: flex;
   flex-direction: column;
   gap: 20px;
}

.form-group {
   display: flex;
   flex-direction: column;
   gap: 6px;
}

.form-input {
   width: 100%;
   padding: 12px 14px;
   border: 1px solid var(--border-normal);
   border-radius: var(--radius-small);
   font-size: 14px;
   transition: all 0.2s ease;
   outline: none;
   box-sizing: border-box;
   color: var(--text-primary);
}

.form-input:focus {
   border-color: var(--zhihu-blue);
   box-shadow: 0 0 0 2px var(--zhihu-blue-light);
}

.form-input.input-error {
   border-color: #ff4d4f;
}

.form-input::placeholder {
   color: var(--text-tertiary);
}

.error-message {
   color: #ff4d4f;
   font-size: 12px;
   padding-left: 4px;
}

.login-button {
   width: 100%;
   padding: 12px;
   background: var(--zhihu-blue);
   color: white;
   border: none;
   border-radius: var(--radius-small);
   font-size: 15px;
   font-weight: 500;
   cursor: pointer;
   transition: all 0.2s ease;
   margin-top: 8px;
}

.login-button:hover:not(:disabled) {
   background: var(--zhihu-blue-hover);
}

.login-button:disabled {
   opacity: 0.5;
   cursor: not-allowed;
}
</style>