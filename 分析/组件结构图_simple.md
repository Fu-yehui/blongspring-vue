# 博客系统组件层级结构图（简化版）

```mermaid
graph TB
    App[App.vue<br/>根组件] --> Router[RouterView<br/>路由出口]
    
    Router --> Default[DefaultLayout<br/>默认布局]
    Router --> Admin[AdminLayout<br/>管理布局]
    
    %% 默认布局
    Default --> Header[Header<br/>顶部导航]
    Default --> Sidebar[Sidebar<br/>侧边栏]
    Default --> Main[MainContent<br/>主内容区]
    Default --> Footer[Footer<br/>底部信息]
    
    %% 管理布局
    Admin --> AdminHeader[AdminHeader<br/>管理头部]
    Admin --> AdminSidebar[AdminSidebar<br/>管理侧边栏]
    Admin --> AdminMain[AdminMain<br/>管理主区]
    
    %% 页面组件
    Main --> Home[HomeView<br/>首页]
    Main --> Article[ArticleView<br/>文章详情]
    Main --> Create[CreateArticle<br/>发布文章]
    Main --> Auth[AuthViews<br/>认证页面]
    Main --> Profile[UserProfile<br/>用户中心]
    
    %% 首页子组件
    Home --> List[ArticleList<br/>文章列表]
    Home --> Nav[CategoryNav<br/>分类导航]
    Home --> Tags[TagCloud<br/>标签云]
    
    %% 文章详情子组件
    Article --> Content[ArticleContent<br/>文章内容]
    Article --> Comments[CommentSection<br/>评论区域]
    
    %% 评论子组件
    Comments --> CommentList[CommentList<br/>评论列表]
    Comments --> CommentForm[CommentForm<br/>评论表单]
    
    %% 管理组件
    AdminMain --> Dashboard[AdminDashboard<br/>仪表盘]
    AdminMain --> UserManager[UserManagement<br/>用户管理]
    AdminMain --> ArticleManager[ArticleManagement<br/>文章管理]
    AdminMain --> CommentManager[CommentManagement<br/>评论管理]
    
    %% 复用组件
    style Create fill:#ffebee
    style UserManager fill:#ffebee
    style ArticleManager fill:#ffebee
    Create -.-> Editor[MarkdownEditor<br/>复用组件]
    UserManager -.-> Pagination[Pagination<br/>复用组件]
    ArticleManager -.-> Pagination
    
    classDef layout fill:#e3f2fd,stroke:#1976d2
    classDef page fill:#f3e5f5,stroke:#7b1fa2
    classDef component fill:#e8f5e8,stroke:#388e3c
    classDef reusable fill:#fff3e0,stroke:#f57c00
    
    class Default,Admin layout
    class Home,Article,Create,Auth,Profile page
    class List,Nav,Tags,Content,Comments component
    class Editor,Pagination reusable
```