<script setup>
import { ref } from 'vue'
import { register } from '@/api/modules/auth'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { useRouter } from 'vue-router'

const username = ref('')
const password = ref('')
const email = ref('')
const avatar = ref('')
const loading = ref(false)
const errorMsg = ref('')
const router = useRouter()
const isSuccess = ref(false)
const errorMsgObject = ref({
    username: null,
    password: null,
    email: null,
})
// 文件选择相关
const avatarFile = ref(null)
const isConverting = ref(false)
const clearFieldError = (field) => {
    errorMsgObject.value[field] = null
    errorMsg.value = null
}
const validateParams = () => {
    // 验证username
    errorMsgObject.value.username = null
    if (!username.value.trim()) {
        errorMsgObject.value.username = '用户名不能为空'
        return false
    }
    if (username.value.trim().length < 2 || username.value.trim().length > 10) {
        errorMsgObject.value.username = '用户名长度在 2 到 10 之间'
        return false
    }
    // 密码验证
    errorMsgObject.value.password = null
    if (!password.value.trim()) {
        errorMsgObject.value.password = '密码不能为空'
        return false
    }
    if (password.value.trim().length < 6) {
        errorMsgObject.value.password = '密码长度至少为 6 位'
        return false
    }
    // 邮箱验证
    errorMsgObject.value.email = null
    if (!email.value.trim()) {
        errorMsgObject.value.email = '邮箱不能为空'
        return false
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.value.trim())) {
        errorMsgObject.value.email = '请输入有效的邮箱地址'
        return false
    }
    return true
}

const handleRegister = (async () => {
    errorMsgObject.value = { username: null, password: null, email: null }
    const isValid = validateParams()
    if (!isValid) {
        return
    }
    const params = {
        username: username.value.trim(),
        password: password.value.trim(),
        email: email.value.trim(),
        avatar: avatar.value
    }
    console.log('handle register params: ', params)
    loading.value = true
    try {
        const response = await register(params)
        if (response.code === 200) {
            console.log('response code: ', response)
            loading.value = false
            isSuccess.value = true
            setTimeout(() => {
                router.push('/login')
            }, 3000)
        } else if (response.code === 4000) {
            errorMsgObject.value = response.data
        } else {
            errorMsg.value = response.message
        }
    } catch (error) {
        errorMsg.value = error.message
    } finally {
        loading.value = false
    }
})


// 处理文件选择并转换为 base64
const handleAvatarChange = (event) => {
    const file = event.target.files[0]
    if (!file) return

    // 验证文件类型
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
        errorMsg.value = '只支持 JPG、PNG、GIF、WEBP 格式的图片'
        return
    }

    // 验证文件大小（限制 2MB）
    if (file.size > 2 * 1024 * 1024) {
        errorMsg.value = '图片大小不能超过 2MB'
        return
    }

    avatarFile.value = file
    isConverting.value = true
    errorMsg.value = null

    const reader = new FileReader()
    reader.onload = (e) => {
        avatar.value = e.target.result // base64 格式
        isConverting.value = false
    }
    reader.onerror = () => {
        errorMsg.value = '图片读取失败'
        isConverting.value = false
    }
    reader.readAsDataURL(file)
}
</script>
<template>
    <div class="register-container">
        <div class="register-card">
            <h1 class="register-title">用户注册</h1>

            <!-- 加载中状态 -->
            <div v-if="loading" class="loading-container">
                <LoadingSpinner>
                    <p>注册中...</p>
                </LoadingSpinner>
            </div>

            <!-- 注册成功状态 -->
            <div v-else-if="isSuccess" class="success-container">
                <div class="success-content">
                    <div class="success-icon">✓</div>
                    <h2>注册成功！</h2>
                    <p>即将跳转到登录页...</p>
                </div>
            </div>

            <!-- 注册表单 -->
            <form v-else @submit.prevent="handleRegister" class="register-form">
                <!-- 全局错误提示 -->
                <div v-if="errorMsg" class="server-error">
                    <span class="error-icon">⚠</span>
                    <span>{{ errorMsg }}</span>
                </div>

                <!-- 用户名输入框 -->
                <div class="form-group">
                    <label for="username" class="form-label">
                        用户名 <span class="required">*</span>
                    </label>
                    <input id="username" type="text" v-model="username" class="form-input"
                        :class="{ 'input-error': errorMsgObject.username }" placeholder="请输入用户名 (2-10 位)"
                        @input="clearFieldError('username')" autocomplete="username" />
                    <span v-if="errorMsgObject.username" class="error-message">
                        {{ errorMsgObject.username }}
                    </span>
                </div>

                <!-- 密码输入框 -->
                <div class="form-group">
                    <label for="password" class="form-label">
                        密码 <span class="required">*</span>
                    </label>
                    <input id="password" type="password" v-model="password" class="form-input"
                        :class="{ 'input-error': errorMsgObject.password }" placeholder="请输入密码 (至少 6 位)"
                        @input="clearFieldError('password')" autocomplete="new-password" />
                    <span v-if="errorMsgObject.password" class="error-message">
                        {{ errorMsgObject.password }}
                    </span>
                </div>

                <!-- 邮箱输入框 -->
                <div class="form-group">
                    <label for="email" class="form-label">
                        邮箱 <span class="required">*</span>
                    </label>
                    <input id="email" type="email" v-model="email" class="form-input"
                        :class="{ 'input-error': errorMsgObject.email }" placeholder="请输入邮箱地址"
                        @input="clearFieldError('email')" autocomplete="email" />
                    <span v-if="errorMsgObject.email" class="error-message">
                        {{ errorMsgObject.email }}
                    </span>
                </div>

                <!-- 头像上传 -->
                <div class="form-group">
                    <label class="form-label">
                        头像 <span class="optional">(可选)</span>
                    </label>
                    <div class="avatar-upload">
                        <div v-if="avatar" class="avatar-preview">
                            <img :src="avatar" alt="头像预览" class="preview-image" />
                            <button type="button" class="remove-avatar" @click="avatar = ''; avatarFile = null">
                                ×
                            </button>
                        </div>
                        <label v-else class="upload-btn">
                            <input type="file" accept="image/jpeg,image/png,image/gif,image/webp"
                                @change="handleAvatarChange" hidden />
                            <span v-if="isConverting">转换中...</span>
                            <span v-else>选择头像图片</span>
                        </label>
                    </div>
                    <span class="upload-hint">支持 JPG、PNG、GIF、WEBP 格式，最大 2MB</span>
                </div>

                <!-- 提交按钮 -->
                <button type="submit" class="submit-button" :disabled="loading">
                    立即注册
                </button>

                <!-- 已有账号 -->
                <div class="login-link">
                    已有账号？
                    <router-link to="/login" class="link">立即登录</router-link>
                </div>
            </form>
        </div>
    </div>
</template>
<style scoped>
.register-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-page);
    padding: 20px;
}

.register-card {
    background: var(--bg-card);
    border-radius: var(--radius-medium);
    box-shadow: var(--shadow-card);
    border: 1px solid var(--border-light);
    padding: 40px;
    width: 100%;
    max-width: 480px;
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

.register-title {
    text-align: center;
    color: var(--text-primary);
    font-size: 24px;
    margin-bottom: 32px;
    font-weight: 600;
}

.loading-container,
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

.success-content h2 {
    color: #52c41a;
    font-size: 20px;
    margin-bottom: 8px;
}

.success-content p {
    color: var(--text-secondary);
    font-size: 14px;
}

.server-error {
    background: #fff2f0;
    border: 1px solid #ffccc7;
    border-radius: var(--radius-small);
    padding: 10px 14px;
    color: #ff4d4f;
    font-size: 13px;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 8px;
}

.error-icon {
    font-size: 16px;
}

.register-form {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.form-label {
    font-size: 14px;
    font-weight: 500;
    color: var(--text-primary);
}

.required {
    color: #ff4d4f;
    margin-left: 4px;
}

.optional {
    color: var(--text-tertiary);
    font-weight: normal;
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
    box-shadow: 0 0 0 3px var(--zhihu-blue-light);
}

.form-input.input-error {
    border-color: #ff4d4f;
}

.form-input.input-error:focus {
    box-shadow: 0 0 0 3px rgba(255, 77, 79, 0.1);
}

.form-input::placeholder {
    color: var(--text-tertiary);
}

.error-message {
    color: #ff4d4f;
    font-size: 12px;
    padding-left: 4px;
}

.avatar-upload {
    display: flex;
    align-items: center;
    gap: 12px;
}

.avatar-preview {
    position: relative;
    width: 80px;
    height: 80px;
}

.preview-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: var(--radius-small);
    border: 1px solid var(--border-light);
}

.remove-avatar {
    position: absolute;
    top: -6px;
    right: -6px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #ff4d4f;
    color: white;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    transition: background 0.2s;
}

.remove-avatar:hover {
    background: #ff7875;
}

.upload-btn {
    display: inline-block;
    padding: 8px 16px;
    background: var(--bg-hover);
    border: 1px dashed var(--border-normal);
    border-radius: var(--radius-small);
    cursor: pointer;
    transition: all 0.2s;
    font-size: 13px;
    color: var(--text-secondary);
}

.upload-btn:hover {
    background: var(--bg-hover);
    border-color: var(--zhihu-blue);
    color: var(--zhihu-blue);
}

.upload-hint {
    font-size: 12px;
    color: var(--text-tertiary);
    padding-left: 4px;
}

.submit-button {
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

.submit-button:hover:not(:disabled) {
    background: var(--zhihu-blue-hover);
}

.submit-button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.login-link {
    text-align: center;
    font-size: 14px;
    color: var(--text-secondary);
    margin-top: 10px;
}

.link {
    color: var(--zhihu-blue);
    text-decoration: none;
    font-weight: 500;
    margin-left: 4px;
}

.link:hover {
    text-decoration: underline;
}
</style>