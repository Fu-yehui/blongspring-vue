# API请求文件存放建议
```javaScript
src/
├── api/                    # API请求层（需要创建）
│   ├── index.ts           # axios实例配置和拦截器
│   ├── modules/           # 按功能模块划分
│   │   ├── auth.ts       # 认证相关API
│   │   ├── article.ts    # 文章相关API
│   │   ├── comment.ts    # 评论相关API
│   │   ├── category.ts   # 分类标签API
│   │   └── admin.ts      # 管理后台API
│   └── modules/index.ts  # 统一导出
```
## API封装应该包括的函数：
### 认证模块 (auth.ts)：
- login() - 用户登录
- register() - 用户注册
- getUserInfo() - 获取用户信息
- updateUserInfo() - 更新用户信息
- logout() - 退出登录
- refreshToken() - 刷新token

### 文章模块 (article.ts)：

- getArticles() - 获取文章列表
- getArticle() - 获取文章详情
- createArticle() - 创建文章
- updateArticle() - 更新文章
- deleteArticle() - 删除文章
- searchArticles() - 搜索文章
- likeArticle() - 点赞文章

### 评论模块 (comment.ts)：

- getComments() - 获取评论列表
- createComment() - 发表评论
- deleteComment() - 删除评论
- likeComment() - 点赞评论

-----------------------

# 工具函数存放建议
```javascript
src/
├── utils/                 # 工具函数目录（需要创建）
│   ├── constants.ts      # 常量定义
│   ├── helpers.ts        # 通用工具函数
│   ├── validators.ts     # 表单验证函数
│   └── formatters.ts     # 数据格式化函数
├── composables/          # 组合式函数（可选）
│   ├── useAuth.ts       # 认证相关逻辑
│   ├── useApi.ts        # API调用封装
│   └── useUtils.ts      # 工具函数组合
```
## constants.ts：

- 路由常量
- 用户角色常量
- 文章状态常量
- 存储键名常量

## helpers.ts：

- formatDate() - 日期格式化
- truncateText() - 文本截断
- debounce() - 防抖函数
- throttle() - 节流函数

## validators.ts：

- validateEmail() - 邮箱验证
- validatePassword() - 密码强度验证
- validateUsername() - 用户名验证
---------------------------

这样的结构能够：

职责分离：API层专门处理HTTP请求

类型安全：充分利用TypeScript的类型系统

易于维护：按功能模块组织代码

便于测试：每个模块可以独立测试

代码复用：避免重复的API调用代码