import DefaultLayout from '@/layouts/DefaultLayout.vue'
import ArticleDetail from '@/views/article/ArticleDetail.vue'
import ArticleEdit from '@/views/article/ArticleEdit.vue'
import ArticlePublish from '@/views/article/ArticlePublish.vue'
import HomeView from '@/views/home/HomeView.vue'
import Login from '@/views/auth/Login.vue'
import NotFound from '@/views/auth/NotFound.vue'
import NotAuthorized from '@/views/auth/NotAuthorized.vue'
import Register from '@/views/auth/Register.vue'
import UserProfile from '@/views/user/UserProfile.vue'
import UserProfileEdit from '@/views/user/UserProfileEdit.vue'
import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '@/layouts/AdminLayout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [{
    path: '/',
    component: DefaultLayout,
    children: [
      {
        path: '/',
        name: 'home',
        component: HomeView,
        alias: '/home'
      },
      {
        path: '/article/:id',
        name: 'article-detail',
        component: ArticleDetail,
        props: true
      },
      {
        path: '/article/publish',
        name: 'article-publish',
        component: ArticlePublish,
        meta: {
          requiresAuth: true
        }
      },
      {
        path: '/article/:id/edit',
        name: 'article-edit',
        component: ArticleEdit,
        props: true,
        meta: {
          requiresAuth: true
        }
      },
      {
        path: '/user/:id',
        name: 'user-profile',
        component: UserProfile,
        meta: {
          requiresAuth: true
        }
      },
      {
        path: '/user/:id/edit',
        name: 'user-profile-edit',
        component: UserProfileEdit,
        meta: {
          requiresAuth: true
        }
      }
    ]
  },
  {
    path: '/login',
    name: 'login',
    component: Login
  },
  {
    path: '/register',
    name: 'register',
    component: Register
  },
  {
    path: '/404',
    name: 'not-found',
    component: NotFound
  }, {
    path: '/not-authorized',
    name: 'not-authorized',
    component: NotAuthorized
  },
  {
    path: '/admin',
    name: 'admin',
    component: AdminLayout,
    meta: {
      requiresAuth: true,
      role: 'admin'
    }
  }
  ],
})

router.beforeEach(async (to, from, next) => {
  const token = localStorage.getItem('token')
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)

  if (requiresAuth && token) {
    // 检查token是否过期
    const { useUserInfoStore } = await import('@/stores/userinfo')
    const userinfo = useUserInfoStore()
    console.log('router.beforeEach:检查token是否过期')
    if (!userinfo.isTokenValid()) {
      next({ name: 'login', query: { redirect: to.fullPath } })
    } else {
      next()
    }
  } if (requiresAuth && !token) {
    // 需要登录但未登录，跳转到登录页

    next({ name: 'login', query: { redirect: to.fullPath } })
  } else if (to.name === 'login' && token) {
    // 已登录却访问登录页，重定向到首页
    next({ name: 'home' })
  } else {
    next()
  }
})
router.beforeEach((to, from, next) => {
  const userRole = localStorage.getItem('userRole')
  const requiredRole = to.meta.role

  if (requiredRole && userRole !== requiredRole) {
    next({ name: 'not-authorized' }) // 无权限页面
  } else {
    next()
  }
})

export default router
