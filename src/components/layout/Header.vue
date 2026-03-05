<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserInfoStore } from '@/stores/userinfo'
import { storeToRefs } from 'pinia'

const route = useRoute()
const router = useRouter()

// 移动端菜单状态
const isMobileMenuOpen = ref(false)
// 用户下拉菜单状态
const isUserDropdownOpen = ref(false)
// 下拉菜单 DOM 引用
const userDropdownRef = ref<HTMLElement | null>(null)

// 模拟用户登录状态（实际项目中应该从store获取）
const userInfoStore = useUserInfoStore()
// const isLoggedIn = ref(userInfoStore.isLoggedIn)
// const currentUser = userInfoStore.user
const { isLoggedIn, user: currentUser } = storeToRefs(userInfoStore)

// 导航项配置
const navItems = computed(() => {
    const baseItems = [
        { name: '首页', path: '/', icon: 'home' },
        { name: '发布文章', path: '/article/publish', icon: 'edit' }
    ]

    // 根据登录状态添加不同的导航项
    if (!userInfoStore.isLoggedIn) {
        return [
            ...baseItems,
            { name: '登录', path: '/login', icon: 'login' },
            { name: '注册', path: '/register', icon: 'register' }
        ]
    } else {
        return baseItems
    }
})

// 切换移动端菜单
const toggleMobileMenu = () => {
    isMobileMenuOpen.value = !isMobileMenuOpen.value
}

// 处理导航点击
const handleNavClick = (item: any) => {
    if (item.action === 'logout') {
        // 处理登出逻辑
        // userInfoStore.user = null
        // userInfoStore.isLoggedIn = false

        // localStorage.removeItem('token')

        //  console.log('用户已登出',userInfoStore)
        userInfoStore.logout()
        console.log('用户已登出',userInfoStore)
        router.push('/')
    } else if (item.path !== '#') {
        router.push(item.path)
    }
    // 关闭移动端菜单
    isMobileMenuOpen.value = false
}

// 检查当前路由是否激活
const isActive = (path: string) => {
    return route.path === path
}

// 切换用户下拉菜单
const toggleUserDropdown = () => {
    isUserDropdownOpen.value = !isUserDropdownOpen.value
}

// 关闭用户下拉菜单
const closeUserDropdown = () => {
    isUserDropdownOpen.value = false
    console.log('关闭用户下拉菜单,', isUserDropdownOpen.value)
}

// 跳转到用户个人中心
const goToUserProfile = () => {
    // router.push(`/user/${currentUser.value.id}`)
    console.log('跳转到用户个人中心: ', currentUser.value)
    // closeUserDropdown()
    isUserDropdownOpen.value = false
    router.push('/user/' + currentUser.value.id)
}
// 处理全局点击事件
const handleClickOutside = (event: MouseEvent) => {
    // 如果下拉菜单已打开，且点击的不是头像区域和下拉菜单本身
    if (isUserDropdownOpen.value && userDropdownRef.value) {
        const target = event.target as Node
        if (!userDropdownRef.value.contains(target)) {
            closeUserDropdown()
        }
    }
}

// 挂载和卸载事件监听
onMounted(() => {
    document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
    <header class="header">
        <div class="container">
            <!-- Logo 区域 -->
            <div class="logo">
                <router-link to="/" class="logo-link">
                    <span class="logo-text">BlogSpring</span>
                </router-link>
            </div>

            <!-- 桌面端导航 -->
            <nav class="desktop-nav">
                <ul class="nav-list">
                    <li v-for="item in navItems" :key="item.path" class="nav-item">
                        <a v-if="item.path === '#'" href="javascript:void(0)" class="nav-link"
                            @click="handleNavClick(item)">
                            {{ item.name }}
                        </a>
                        <router-link v-else :to="item.path" class="nav-link" :class="{ active: isActive(item.path) }"
                            @click="handleNavClick(item)">
                            {{ item.name }}
                        </router-link>
                    </li>

                    <!-- 已登录用户头像和下拉菜单 -->
                    <li v-if="isLoggedIn" class="nav-item user-menu-item">
                        <div ref="userDropdownRef" class="user-avatar-wrapper" @click="toggleUserDropdown">
                            <img v-if="currentUser.avatar" :src="currentUser.avatar" :alt="currentUser.username"
                                class="user-avatar" />
                            <div v-else class="user-avatar-placeholder">
                                {{ currentUser.username.charAt(0).toUpperCase() }}
                            </div>

                            <!-- 用户信息下拉菜单 -->
                            <div v-show="isUserDropdownOpen" class="user-dropdown">
                                <div class="dropdown-arrow"></div>

                                <!-- 用户基本信息区域 -->
                                <div class="dropdown-header">
                                    <img v-if="currentUser.avatar" :src="currentUser.avatar" :alt="currentUser.username"
                                        class="dropdown-avatar" />
                                    <div v-else class="dropdown-avatar-placeholder">
                                        {{ currentUser.username.charAt(0).toUpperCase() }}
                                    </div>
                                    <div class="dropdown-user-info">
                                        <h4 class="dropdown-username">{{ currentUser.username }}</h4>
                                        <p class="dropdown-email">{{ currentUser.email }}</p>
                                    </div>
                                </div>

                                <!-- 分隔线 -->
                                <div class="dropdown-divider"></div>

                                <!-- 详细信息区域 -->
                                <div class="dropdown-details">
                                    <div class="detail-item">
                                        <span class="detail-label">角色:</span>
                                        <span class="detail-value">
                                            <span :class="['role-badge', currentUser.role]">
                                                {{ currentUser.role === 'ROLE_ADMIN' ? '管理员' : '普通用户' }}
                                            </span>
                                        </span>
                                    </div>
                                    <div class="detail-item">
                                        <span class="detail-label">注册时间:</span>
                                        <span class="detail-value">{{ currentUser.createdTime }}</span>
                                    </div>
                                </div>

                                <!-- 分隔线 -->
                                <div class="dropdown-divider"></div>

                                <!-- 操作按钮区域 -->
                                <div class="dropdown-actions">
                                    <button class="action-btn profile-btn" @click="goToUserProfile">
                                        <span class="btn-icon">👤</span>
                                        个人中心
                                    </button>
                                    <button class="action-btn logout-btn" @click="handleNavClick({ action: 'logout' })">
                                        <span class="btn-icon">🚪</span>
                                        退出登录
                                    </button>
                                </div>
                            </div>
                        </div>
                    </li>
                </ul>
            </nav>

            <!-- 移动端菜单按钮 -->
            <button class="mobile-menu-btn" @click="toggleMobileMenu" :aria-expanded="isMobileMenuOpen">
                <span class="hamburger-line"></span>
                <span class="hamburger-line"></span>
                <span class="hamburger-line"></span>
            </button>

            <!-- 移动端导航 -->
            <nav class="mobile-nav" :class="{ open: isMobileMenuOpen }">
                <ul class="mobile-nav-list">
                    <!-- 移动端已登录用户信息 -->
                    <li v-if="isLoggedIn" class="mobile-user-info">
                        <div class="mobile-user-avatar">
                            <img v-if="currentUser.avatar" :src="currentUser.avatar" :alt="currentUser.username" />
                            <div v-else class="mobile-avatar-placeholder">
                                {{ currentUser.username.charAt(0).toUpperCase() }}
                            </div>
                        </div>
                        <div class="mobile-user-details">
                            <h4>{{ currentUser.username }}</h4>
                            <p>{{ currentUser.email }}</p>
                        </div>
                    </li>

                    <li v-for="item in navItems" :key="item.path" class="mobile-nav-item">
                        <a v-if="item.path === '#'" href="javascript:void(0)" class="mobile-nav-link"
                            @click="handleNavClick(item)">
                            {{ item.name }}
                        </a>
                        <router-link v-else :to="item.path" class="mobile-nav-link"
                            :class="{ active: isActive(item.path) }" @click="handleNavClick(item)">
                            {{ item.name }}
                        </router-link>
                    </li>

                    <!-- 移动端个人中心按钮 -->
                    <li v-if="isLoggedIn" class="mobile-nav-item">
                        <router-link :to="`/user/${currentUser.id}`" class="mobile-nav-link" @click="closeUserDropdown">
                            👤 个人中心
                        </router-link>
                    </li>
                </ul>
            </nav>
        </div>
    </header>
</template>


<style scoped>
.header {
    background-color: #ffffff;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    position: sticky;
    top: 0;
    z-index: 1000;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 60px;
}

/* Logo 样式 */
.logo-link {
    text-decoration: none;
}

.logo-text {
    font-size: 1.5rem;
    font-weight: bold;
    color: #409eff;
    transition: color 0.3s ease;
}

.logo-text:hover {
    color: #66b1ff;
}

/* 桌面端导航 */
.desktop-nav {
    display: none;
}

.nav-list {
    display: flex;
    list-style: none;
    gap: 30px;
    align-items: center;
}

.nav-item {
    position: relative;
}

.nav-link {
    text-decoration: none;
    color: #333;
    font-weight: 500;
    padding: 8px 12px;
    border-radius: 4px;
    transition: all 0.3s ease;
    display: block;
}

.nav-link:hover,
.nav-link.active {
    background-color: #409eff;
    color: white;
}

/* 用户菜单样式 */
.user-menu-item {
    position: relative;
    margin-left: 20px;
}

.user-avatar-wrapper {
    position: relative;
    cursor: pointer;
    display: flex;
    align-items: center;
}

.user-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid #e1e1e1;
    transition: border-color 0.3s ease;
}

.user-avatar:hover {
    border-color: #409eff;
}

.user-avatar-placeholder {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    font-weight: 600;
    border: 2px solid #e1e1e1;
    transition: border-color 0.3s ease;
}

.user-avatar-placeholder:hover {
    border-color: #409eff;
}

/* 用户下拉菜单 */
.user-dropdown {
    position: absolute;
    top: calc(100% + 15px);
    right: 0;
    width: 320px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
    z-index: 1000;
    animation: dropdownSlide 0.2s ease-out;
    overflow: hidden;
}

@keyframes dropdownSlide {
    from {
        opacity: 0;
        transform: translateY(-10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.dropdown-arrow {
    position: absolute;
    top: -8px;
    right: 20px;
    width: 0;
    height: 0;
    border-left: 8px solid transparent;
    border-right: 8px solid transparent;
    border-bottom: 8px solid white;
}

.dropdown-header {
    display: flex;
    align-items: center;
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
}

.dropdown-avatar {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid rgba(255, 255, 255, 0.5);
}

.dropdown-avatar-placeholder {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.3);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    font-weight: 600;
    border: 3px solid rgba(255, 255, 255, 0.5);
}

.dropdown-user-info {
    margin-left: 15px;
}

.dropdown-username {
    font-size: 16px;
    font-weight: 600;
    margin: 0 0 5px 0;
}

.dropdown-email {
    font-size: 13px;
    opacity: 0.9;
    margin: 0;
}

.dropdown-divider {
    height: 1px;
    background: #e1e1e1;
    margin: 0;
}

.dropdown-details {
    padding: 15px 20px;
    background: #f8f9fa;
}

.detail-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
}

.detail-item:last-child {
    margin-bottom: 0;
}

.detail-label {
    font-size: 13px;
    color: #666;
    font-weight: 500;
}

.detail-value {
    font-size: 13px;
    color: #333;
}

.role-badge {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 500;
}

.role-badge.admin {
    background: #ffe6e6;
    color: #ff4d4f;
}

.role-badge.user {
    background: #e6f7ff;
    color: #1890ff;
}

.dropdown-actions {
    padding: 15px 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.action-btn {
    display: flex;
    align-items: center;
    padding: 10px 15px;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.3s ease;
    text-decoration: none;
}

.btn-icon {
    margin-right: 10px;
    font-size: 16px;
}

.profile-btn {
    background: #f5f5f5;
    color: #333;
}

.profile-btn:hover {
    background: #e6e6e6;
}

.logout-btn {
    background: #fff2f0;
    color: #ff4d4f;
}

.logout-btn:hover {
    background: #ffccc7;
}

/* 移动端菜单按钮 */
.mobile-menu-btn {
    display: flex;
    flex-direction: column;
    background: none;
    border: none;
    cursor: pointer;
    padding: 5px;
    width: 30px;
    height: 30px;
    justify-content: space-around;
}

.hamburger-line {
    display: block;
    width: 100%;
    height: 2px;
    background-color: #333;
    transition: all 0.3s ease;
    border-radius: 2px;
}

.mobile-menu-btn[aria-expanded="true"] .hamburger-line:nth-child(1) {
    transform: rotate(45deg) translate(5px, 5px);
}

.mobile-menu-btn[aria-expanded="true"] .hamburger-line:nth-child(2) {
    opacity: 0;
}

.mobile-menu-btn[aria-expanded="true"] .hamburger-line:nth-child(3) {
    transform: rotate(-45deg) translate(7px, -6px);
}

/* 移动端导航 */
.mobile-nav {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background-color: white;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    transform: translateY(-100%);
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
}

.mobile-nav.open {
    transform: translateY(0);
    opacity: 1;
    visibility: visible;
}

.mobile-nav-list {
    list-style: none;
    padding: 20px 0;
    margin: 0;
}

.mobile-nav-item {
    border-bottom: 1px solid #eee;
}

.mobile-nav-item:last-child {
    border-bottom: none;
}

.mobile-nav-link {
    display: block;
    padding: 15px 20px;
    text-decoration: none;
    color: #333;
    font-weight: 500;
    transition: background-color 0.3s ease;
}

.mobile-nav-link:hover,
.mobile-nav-link.active {
    background-color: #f5f5f5;
    color: #409eff;
}

/* 移动端用户信息 */
.mobile-user-info {
    display: flex;
    align-items: center;
    padding: 15px 20px;
    background: #f8f9fa;
    border-bottom: 1px solid #e1e1e1;
}

.mobile-user-avatar {
    width: 45px;
    height: 45px;
    border-radius: 50%;
    overflow: hidden;
    margin-right: 15px;
}

.mobile-user-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.mobile-avatar-placeholder {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    font-weight: 600;
}

.mobile-user-details h4 {
    margin: 0 0 5px 0;
    font-size: 15px;
    color: #333;
}

.mobile-user-details p {
    margin: 0;
    font-size: 13px;
    color: #666;
}

/* 响应式设计 */
@media (min-width: 768px) {
    .mobile-menu-btn {
        display: none;
    }

    .mobile-nav {
        display: none;
    }

    .desktop-nav {
        display: block;
    }

    .container {
        padding: 0 30px;
    }
}

@media (min-width: 1024px) {
    .nav-list {
        gap: 40px;
    }

    .container {
        padding: 0 40px;
    }
}
</style>