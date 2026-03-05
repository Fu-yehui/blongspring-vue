# Vue3代码审查示例

## 示例1：基础组件审查

**原始代码：**
```vue
<template>
  <div>
    <h1>{{ title }}</h1>
    <button @click="handleClick">{{ buttonText }}</button>
  </div>
</template>

<script setup>
const props = defineProps(['title', 'buttonText'])
const emit = defineEmits(['click'])

const handleClick = () => {
  emit('click')
}
</script>
```

**审查反馈：**

**严重问题：**
- ❌ props缺少类型定义，应使用TypeScript接口
- ❌ emits事件名称不明确，应该更具体

**改进建议：**
```vue
<template>
  <div class="card">
    <h1 class="card-title">{{ title }}</h1>
    <button 
      class="card-button"
      @click="handleButtonClick"
    >
      {{ buttonText }}
    </button>
  </div>
</template>

<script setup lang="ts">
interface CardProps {
  title: string
  buttonText: string
}

const props = defineProps<CardProps>()
const emit = defineEmits<{
  (e: 'button-click'): void
}>()

const handleButtonClick = () => {
  emit('button-click')
}
</script>

<style scoped>
.card {
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}
</style>
```

## 示例2：Pinia Store审查

**原始代码：**
```typescript
import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  state: () => ({
    user: null,
    loading: false
  }),
  
  actions: {
    async fetchUser(id) {
      this.loading = true
      try {
        const response = await fetch(`/api/users/${id}`)
        this.user = await response.json()
      } finally {
        this.loading = false
      }
    }
  }
})
```

**审查反馈：**

**改进建议：**
```typescript
import { defineStore } from 'pinia'
import type { Ref } from 'vue'

interface User {
  id: number
  name: string
  email: string
}

interface UserState {
  user: User | null
  loading: boolean
  error: string | null
}

export const useUserStore = defineStore('user', () => {
  const user: Ref<User | null> = ref(null)
  const loading: Ref<boolean> = ref(false)
  const error: Ref<string | null> = ref(null)
  
  const fetchUser = async (id: number) => {
    loading.value = true
    error.value = null
    
    try {
      const response = await fetch(`/api/users/${id}`)
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }
      user.value = await response.json()
    } catch (err) {
      error.value = err instanceof Error ? err.message : '未知错误'
      console.error('获取用户失败:', err)
    } finally {
      loading.value = false
    }
  }
  
  const clearUser = () => {
    user.value = null
    error.value = null
  }
  
  return {
    user,
    loading,
    error,
    fetchUser,
    clearUser
  }
})
```

## 示例3：复杂组件优化

**原始代码：**
```vue
<template>
  <div>
    <div v-for="item in items" :key="item.id">
      <span>{{ item.name }}</span>
      <span>{{ item.price * item.quantity }}</span>
      <button @click="removeItem(item.id)">删除</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const items = ref([
  { id: 1, name: '商品1', price: 100, quantity: 2 },
  { id: 2, name: '商品2', price: 50, quantity: 3 }
])

const total = computed(() => {
  return items.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const removeItem = (id) => {
  const index = items.value.findIndex(item => item.id === id)
  if (index > -1) {
    items.value.splice(index, 1)
  }
}
</script>
```

**审查反馈：**

**性能优化建议：**
```vue
<template>
  <div class="shopping-cart">
    <CartItem 
      v-for="item in items" 
      :key="item.id"
      :item="item"
      @remove="handleRemoveItem"
    />
    
    <div class="cart-summary">
      <strong>总计: ¥{{ formattedTotal }}</strong>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import CartItem from './CartItem.vue'

interface CartItem {
  id: number
  name: string
  price: number
  quantity: number
}

const items = ref<CartItem[]>([
  { id: 1, name: '商品1', price: 100, quantity: 2 },
  { id: 2, name: '商品2', price: 50, quantity: 3 }
])

// 使用计算属性缓存结果
const total = computed(() => {
  return items.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

// 格式化显示金额
const formattedTotal = computed(() => {
  return total.value.toLocaleString('zh-CN', {
    style: 'currency',
    currency: 'CNY'
  })
})

const handleRemoveItem = (id: number) => {
  const index = items.value.findIndex(item => item.id === id)
  if (index > -1) {
    items.value.splice(index, 1)
  }
}
</script>
```