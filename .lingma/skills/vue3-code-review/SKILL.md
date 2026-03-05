---
name: vue3-code-review
description: 审查Vue3组件、TypeScript代码质量和最佳实践。适用于使用Vue3、Pinia、TypeScript、Vite的技术栈项目。当用户请求代码审查、PR审查或需要改进Vue组件时使用。
---

# Vue3代码审查技能

## 技能概述

此技能专门用于审查基于Vue3技术栈的代码，重点关注：
- Vue3 Composition API使用规范
- TypeScript类型安全性
- Pinia状态管理最佳实践
- 组件设计和可维护性
- 性能优化建议

## 审查流程

### 1. 组件结构审查
检查Vue组件的基本结构是否符合最佳实践：

```
审查要点：
- 组件命名是否遵循PascalCase规范
- Composition API逻辑是否清晰组织
- 模板、脚本、样式是否合理分离
- props和emits是否正确定义
```

### 2. TypeScript类型安全审查
确保类型系统的正确使用：

```typescript
// 好的做法示例
interface Props {
  title: string
  count?: number
}

const props = defineProps<Props>()

// 避免的做法
const props = defineProps({
  title: String, // 应该使用类型而非构造函数
  count: Number
})
```

### 3. Pinia Store审查
检查状态管理的最佳实践：

```typescript
// 推荐的Store结构
export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  
  const increment = () => {
    count.value++
  }
  
  return { count, increment }
})
```

### 4. 响应式API使用审查
确保正确使用Vue3响应式系统：

```
审查要点：
- ref和reactive的适当使用场景
- computed属性的缓存优势
- watch和watchEffect的合理选择
- 避免不必要的响应式转换
```

## 常见问题识别

### 性能相关问题
- 过度渲染的组件
- 不必要的计算属性重新计算
- 大列表未使用虚拟滚动
- 事件监听器未正确清理

### 代码质量问题
- 过长的setup函数
- 缺乏适当的错误处理
- 未使用的导入或变量
- 不一致的代码风格

## 反馈格式

提供结构化的审查反馈：

**严重问题（Critical）**：必须修复的问题
- 具体描述问题
- 提供修复建议
- 示例代码

**改进建议（Improvement）**：推荐优化的地方
- 解释为什么需要改进
- 提供更好的实现方式

**最佳实践（Best Practice）**：值得推广的做法
- 肯定好的实现
- 解释其优势

## 参考资源

- [Vue3官方文档](https://vuejs.org/)
- [TypeScript手册](https://www.typescriptlang.org/docs/)
- [Pinia文档](https://pinia.vuejs.org/)
- [Vue Style Guide](https://vuejs.org/style-guide/)