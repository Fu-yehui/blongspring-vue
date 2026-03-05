# 需求分析标准规范

## 组件识别规则

### 功能模块识别
- **页面级别**：独立的路由页面
- **功能区块**：完成特定业务功能的组件群
- **交互元素**：用户可操作的UI元素
- **数据展示**：纯展示性质的内容组件

### 职责边界判定
1. **单一职责原则**：一个组件只负责一个核心功能
2. **复用性考量**：可被多处使用的功能应独立成组件
3. **数据流清晰**：组件间数据传递路径应简单明确
4. **生命周期匹配**：相关功能应在相同生命周期内

## 分类标准详解

### 视图组件 (Views)
**特征**：
- 对应具体路由路径
- 包含完整的页面功能
- 通常是页面的入口组件

**命名规范**：
- 格式：`[功能][Page]` 如：UserListPage, OrderDetailPage
- 文件位置：`src/views/`

### 布局组件 (Layouts)
**特征**：
- 提供页面整体结构
- 包含导航、侧边栏等公共区域
- 可被多个页面共享使用

**命名规范**：
- 格式：`[布局类型]Layout` 如：MainLayout, AuthLayout
- 文件位置：`src/layouts/`

### 内容组件 (Components)
**特征**：
- 实现具体的业务逻辑
- 可在不同页面间复用
- 专注于特定功能领域

**子分类**：
- **业务组件**：`src/components/business/`
- **通用组件**：`src/components/common/`

**命名规范**：
- 业务组件：`[业务][功能]` 如：UserTable, OrderForm
- 通用组件：`[功能]Component` 如：DataTable, ModalDialog

### 工具组件 (Utilities)
**特征**：
- 基础UI控件
- 高度可复用
- 不包含业务逻辑

**命名规范**：
- 格式：`[功能]` 如：Button, Input, Select
- 文件位置：`src/components/common/`

### 服务组件 (Services)
**特征**：
- 封装API请求
- 数据处理和转换
- 统一错误处理

**命名规范**：
- 格式：`[实体]Service` 如：UserService, OrderService
- 文件位置：`src/services/`

## 结构生成规则

### 目录结构标准
```
src/
├── views/                    # 页面视图
│   ├── user/
│   │   ├── UserListPage.vue
│   │   └── UserProfilePage.vue
│   └── order/
│       ├── OrderListPage.vue
│       └── OrderDetailPage.vue
├── layouts/                  # 页面布局
│   ├── MainLayout.vue
│   └── AuthLayout.vue
├── components/               # 业务组件
│   ├── business/            # 业务专用
│   │   ├── user/
│   │   └── order/
│   └── common/              # 通用组件
│       ├── ui/             # UI组件
│       └── form/           # 表单组件
├── services/                # API服务
│   ├── userService.ts
│   └── orderService.ts
├── stores/                  # 状态管理
│   ├── userStore.ts
│   └── orderStore.ts
├── utils/                   # 工具函数
│   ├── helpers.ts
│   └── validators.ts
└── types/                   # TypeScript类型
    ├── user.ts
    └── order.ts
```

### 文件命名规范
- **组件文件**：PascalCase + .vue扩展名
- **服务文件**：camelCase + Service + .ts扩展名
- **类型文件**：camelCase + .ts扩展名
- **工具文件**：camelCase + .ts扩展名

## 关系映射规则

### 组件依赖关系
```
Views → Layouts → Components → Utilities
     ↘ Services ↗
```

### 数据流向
```
Services → Stores → Components → Views
```

## 质量检查清单

### 架构合理性
- [ ] 组件职责划分清晰
- [ ] 不存在循环依赖
- [ ] 复用性得到充分考虑
- [ ] 扩展性预留合理

### 命名规范性
- [ ] 符合PascalCase命名约定
- [ ] 名称能准确反映组件功能
- [ ] 目录结构与组件功能匹配

### 结构完整性
- [ ] 必要的目录均已创建
- [ ] 文件路径符合约定
- [ ] 组件间引用关系清晰