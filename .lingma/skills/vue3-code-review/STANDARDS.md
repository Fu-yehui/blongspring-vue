# Vue3代码审查标准

## 核心审查维度

### 1. 组件设计质量
- **单一职责原则**：组件功能是否过于复杂
- **可复用性**：是否可以通过props/emits进行配置
- **命名规范**：组件、变量、函数命名是否清晰表达意图

### 2. TypeScript集成度
- **类型完整性**：是否为所有props、emits、函数参数定义了类型
- **类型推导**：是否充分利用TS的自动推导能力
- **泛型使用**：在合适场景下是否使用了泛型

### 3. 状态管理规范
- **Store设计**：Pinia store是否遵循单一数据源原则
- **状态更新**：是否通过mutations/actions修改状态
- **副作用处理**：异步操作是否正确处理loading/error状态

## 详细审查清单

### 组件结构
- [ ] 使用Composition API而非Options API
- [ ] 正确使用defineProps和defineEmits
- [ ] 组件逻辑按功能分组组织
- [ ] 模板中的表达式不过于复杂

### 类型安全
- [ ] 所有props都有明确的类型定义
- [ ] emits事件有完整的类型声明
- [ ] 函数返回值有明确类型
- [ ] 避免使用any类型

### 响应式系统
- [ ] 合理选择ref vs reactive
- [ ] computed属性用于派生状态
- [ ] watch用于副作用处理
- [ ] 正确处理响应式对象的解构

### 性能优化
- [ ] 使用key属性优化列表渲染
- [ ] 合理使用v-show vs v-if
- [ ] 避免在模板中使用复杂表达式
- [ ] 正确使用keep-alive缓存组件

## 代码示例对比

### 好的示例
```typescript
// 清晰的类型定义
interface UserCardProps {
  user: {
    id: number
    name: string
    email: string
  }
  editable?: boolean
}

const props = defineProps<UserCardProps>()
const emit = defineEmits<{
  (e: 'update:user', user: UserCardProps['user']): void
}>()

// 合理的状态管理
const isEditing = ref(false)
const localUser = ref({ ...props.user })

// 计算属性优化
const displayName = computed(() => {
  return localUser.value.name || '未知用户'
})
```

### 需要改进的示例
```typescript
// ❌ 缺少类型定义
const props = defineProps(['user', 'editable'])

// ❌ 过长的setup函数
setup() {
  // 50+行的逻辑混杂在一起
}

// ❌ 在模板中使用复杂逻辑
<span>{{ user.firstName + ' ' + user.lastName || '匿名用户' }}</span>
```