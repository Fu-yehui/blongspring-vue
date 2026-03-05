# 需求分析使用示例

## 示例1：电商后台管理系统

**需求文档**：
"开发一个电商后台管理系统，需要包含商品管理、订单管理、用户管理三个主要功能模块。每个模块都需要有列表展示、详情查看、新增编辑功能。系统需要统一的登录认证和权限控制。"

### 分析结果

#### 1. 组件层级结构图
```mermaid
graph TD
    A[App.vue] --> B[MainLayout]
    B --> C[Header]
    B --> D[Sidebar]
    B --> E[MainContent]
    
    E --> F[ProductModule]
    E --> G[OrderModule]
    E --> H[UserModule]
    
    F --> F1[ProductListPage]
    F --> F2[ProductDetailPage]
    F --> F3[ProductEditPage]
    
    G --> G1[OrderListPage]
    G --> G2[OrderDetailPage]
    G --> G3[OrderEditPage]
    
    H --> H1[UserListPage]
    H --> H2[UserDetailPage]
    H --> H3[UserEditPage]
    
    A --> I[AuthLayout]
    I --> J[LoginPage]
```

#### 2. 组件信息表

| 组件名 | 类型 | 职责描述 | 文件路径 | 依赖关系 |
|--------|------|----------|----------|----------|
| App.vue | 根组件 | 应用入口，路由控制 | src/App.vue | Vue Router |
| MainLayout | 布局组件 | 主页面布局框架 | src/layouts/MainLayout.vue | Header, Sidebar |
| Header | 布局组件 | 顶部导航栏 | src/components/common/Header.vue | AuthService |
| Sidebar | 布局组件 | 侧边菜单栏 | src/components/common/Sidebar.vue | Router |
| ProductListPage | 视图组件 | 商品列表展示页面 | src/views/product/ProductListPage.vue | ProductService |
| ProductDetailPage | 视图组件 | 商品详情查看页面 | src/views/product/ProductDetailPage.vue | ProductService |
| ProductEditPage | 视图组件 | 商品编辑页面 | src/views/product/ProductEditPage.vue | ProductService |
| ProductTable | 内容组件 | 商品表格展示 | src/components/business/product/ProductTable.vue | - |
| ProductForm | 内容组件 | 商品表单组件 | src/components/business/product/ProductForm.vue | - |

#### 3. 完整项目结构
```
src/
├── App.vue
├── main.ts
├── router/
│   └── index.ts
├── views/
│   ├── product/
│   │   ├── ProductListPage.vue
│   │   ├── ProductDetailPage.vue
│   │   └── ProductEditPage.vue
│   ├── order/
│   │   ├── OrderListPage.vue
│   │   ├── OrderDetailPage.vue
│   │   └── OrderEditPage.vue
│   └── user/
│       ├── UserListPage.vue
│       ├── UserDetailPage.vue
│       └── UserEditPage.vue
├── layouts/
│   └── MainLayout.vue
├── components/
│   ├── common/
│   │   ├── Header.vue
│   │   ├── Sidebar.vue
│   │   ├── Button.vue
│   │   └── Modal.vue
│   └── business/
│       ├── product/
│       │   ├── ProductTable.vue
│       │   └── ProductForm.vue
│       ├── order/
│       │   ├── OrderTable.vue
│       │   └── OrderForm.vue
│       └── user/
│           ├── UserTable.vue
│           └── UserForm.vue
├── services/
│   ├── authService.ts
│   ├── productService.ts
│   ├── orderService.ts
│   └── userService.ts
├── stores/
│   ├── authStore.ts
│   ├── productStore.ts
│   ├── orderStore.ts
│   └── userStore.ts
├── utils/
│   ├── apiClient.ts
│   ├── validators.ts
│   └── helpers.ts
└── types/
    ├── product.ts
    ├── order.ts
    └── user.ts
```

## 示例2：博客系统

**需求文档**：
"开发一个个人博客系统，包含文章发布、分类管理、标签管理、评论功能。需要支持Markdown编辑器，文章预览功能，以及响应式设计适配移动端。"

### 分析结果

#### 1. 组件层级结构图
```mermaid
graph TD
    A[BlogApp] --> B[BlogLayout]
    B --> C[BlogHeader]
    B --> D[BlogSidebar]
    B --> E[BlogMain]
    
    E --> F[ArticleModule]
    E --> G[CategoryModule]
    E --> H[TagModule]
    E --> I[CommentModule]
    
    F --> F1[ArticleList]
    F --> F2[ArticleDetail]
    F --> F3[ArticleEditor]
    F --> F4[ArticlePreview]
    
    G --> G1[CategoryList]
    G --> G2[CategoryManage]
    
    H --> H1[TagCloud]
    H --> H2[TagManage]
    
    I --> I1[CommentList]
    I --> I2[CommentForm]
```

#### 2. 组件信息表

| 组件名 | 类型 | 职责描述 | 文件路径 | 特殊说明 |
|--------|------|----------|----------|----------|
| BlogApp | 根组件 | 博客应用主入口 | src/App.vue | 包含路由配置 |
| BlogLayout | 布局组件 | 博客整体布局 | src/layouts/BlogLayout.vue | 响应式设计 |
| ArticleEditor | 内容组件 | Markdown文章编辑器 | src/components/business/article/ArticleEditor.vue | 集成第三方编辑器 |
| ArticlePreview | 内容组件 | 文章实时预览 | src/components/business/article/ArticlePreview.vue | 支持Markdown渲染 |
| TagCloud | 内容组件 | 标签云展示 | src/components/business/tag/TagCloud.vue | 响应式标签布局 |
| CommentSection | 内容组件 | 评论区域容器 | src/components/business/comment/CommentSection.vue | 支持嵌套评论 |

#### 3. 移动端适配考虑
```
特殊组件目录：
src/
├── components/
│   ├── mobile/           # 移动端专用组件
│   │   ├── MobileMenu.vue
│   │   ├── SwipeableList.vue
│   │   └── BottomNav.vue
│   └── responsive/       # 响应式组件
│       ├── ResponsiveGrid.vue
│       └── MediaQuery.vue
```

## 示例3：任务管理系统

**需求文档**：
"开发一个团队任务管理系统，支持看板视图、列表视图切换，任务拖拽排序，多人协作，通知提醒功能。需要实现实时同步和离线缓存。"

### 分析结果

#### 1. 组件层级结构图
```mermaid
graph TD
    A[TaskManager] --> B[WorkspaceLayout]
    B --> C[TopBar]
    B --> D[SidePanel]
    B --> E[MainView]
    
    E --> F[KanbanView]
    E --> G[ListView]
    
    F --> F1[BoardColumn]
    F1 --> F2[TaskCard]
    
    G --> G1[TaskListItem]
    
    D --> H[ProjectSelector]
    D --> I[MemberList]
    
    A --> J[NotificationSystem]
    J --> K[ToastMessage]
    J --> L[PushNotification]
```

#### 2. 实时功能组件规划

| 组件名 | 类型 | 特殊功能 | 技术实现 |
|--------|------|----------|----------|
| TaskCard | 内容组件 | 拖拽排序 | 使用SortableJS |
| RealTimeSync | 服务组件 | WebSocket连接 | Socket.IO集成 |
| OfflineCache | 工具组件 | 本地数据缓存 | IndexedDB |
| NotificationHub | 服务组件 | 消息推送 | Server-Sent Events |

#### 3. 状态管理设计
```
状态管理模式：
src/stores/
├── taskStore.ts          # 任务核心状态
├── boardStore.ts         # 看板布局状态
├── userStore.ts          # 用户和权限状态
├── notificationStore.ts  # 通知消息状态
└── offlineStore.ts       # 离线数据状态
```

这些示例展示了技能如何根据不同类型的需求生成相应的架构方案，涵盖了从简单的CRUD应用到复杂的实时协作系统的各种场景。