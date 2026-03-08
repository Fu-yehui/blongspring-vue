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
   background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
   padding: 20px;
}

.login-card {
   background: white;
   border-radius: 16px;
   box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
   padding: 40px;
   width: 100%;
   max-width: 420px;
   animation: slideUp 0.5s ease-out;
}

@keyframes slideUp {
   from {
      opacity: 0;
      transform: translateY(30px);
   }

   to {
      opacity: 1;
      transform: translateY(0);
   }
}

.login-title {
   text-align: center;
   color: #333;
   font-size: 28px;
   margin-bottom: 30px;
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
   color: #e74c3c;
   font-size: 22px;
   margin-bottom: 10px;
}

.error-content p {
   color: #666;
   font-size: 14px;
}
.success-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 300px;
}

.success-content {
    text-align: center;
}

.success-icon {
    width: 80px;
    height: 80px;
    background: #52c41a;
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 48px;
    margin: 0 auto 20px;
    animation: scaleIn 0.3s ease-out;
}

.login-form {
   display: flex;
   flex-direction: column;
   gap: 20px;
}

.form-group {
   display: flex;
   flex-direction: column;
   gap: 8px;
}

.form-input {
   width: 100%;
   padding: 14px 18px;
   border: 2px solid #e1e1e1;
   border-radius: 10px;
   font-size: 15px;
   transition: all 0.3s ease;
   outline: none;
   box-sizing: border-box;
}

.form-input:focus {
   border-color: #667eea;
   box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-input.input-error {
   border-color: #e74c3c;
}

.form-input::placeholder {
   color: #aaa;
}

.error-message {
   color: #e74c3c;
   font-size: 13px;
   padding-left: 4px;
}

.login-button {
   width: 100%;
   padding: 14px;
   background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
   color: white;
   border: none;
   border-radius: 10px;
   font-size: 16px;
   font-weight: 600;
   cursor: pointer;
   transition: all 0.3s ease;
   margin-top: 10px;
}

.login-button:hover:not(:disabled) {
   transform: translateY(-2px);
   box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.login-button:active:not(:disabled) {
   transform: translateY(0);
}

.login-button:disabled {
   opacity: 0.6;
   cursor: not-allowed;
}
</style>