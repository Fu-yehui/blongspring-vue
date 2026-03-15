export interface ApiResponse<T = any> {
    code: number
    message: string
    data?: T
}
export interface ListDto<T = any> {
    list: T[]
    total: number
}
export interface ArticleQueryParams {
    keyword?: string
    categoryId?: number | null
    tagIds?: number[]
    sort?: 'relevance' | 'time' | 'hot'
    pageNum?: number
    pageSize?: number
}
export interface ArticleHotParams {
    rank: string
    topN: number
}

export interface ArticleHotParams {
    rank: string
    topN: number
}

export interface ArticlePublishParams {
    title: string
    content: string
    summary: string
    coverImage: string
    userId: number
    categoryId: number
    tagIds: number[],
    status: number
}

export interface ArticleEditParams {
    id: number
    title: string
    content: string
    summary: string
    coverImage: string
    categoryId: number
    tagIds: number[]

}
export interface ArticlePreview {
    id: number
    title: string
    summary: string
    coverImage: string
    username: string
    tags: string[]
    category: string
    viewCount: number
    likeCount: number
    commentCount: number
    collectCount?: number
    status: number
    isTop: number
    createdTime: string
    updatedTime: string
    // 搜索高亮字段（仅搜索接口返回）
    titleHighlight?: string
    summaryHighlight?: string
}

export interface ArticleDetail {
    id: number
    title: string
    summary: string
    content: string
    coverImage: string
    userId: number
    username: string
    tags: string[]
    tagIds: number[]
    categoryId: number
    category: string
    viewCount: number
    likeCount: number
    commentCount: number
    status: number
    isTop: number
    createdTime: string
    updatedTime: string

}

export interface ToggleLikeParams {
    articleId: number
    isLiked: boolean
}
export interface ToggleLikeResponse {
    articleId: number
    isLiked: boolean
    likeCount: number
}
export interface ToggleCollectParams {
    articleId: number
    isCollected: boolean
}
export interface ToggleCollectResponse {
    articleId: number
    isCollected: boolean
    collectCount: number
}
export interface DynamicData {
    viewCount: number
    likeCount: number
    commentCount: number
}

export interface LoginParams {
  identifier: string
  password: string
}

export interface RegisterParams {
  username: string
  email: string
  password: string
  avatar: string
}

export interface User {
  id: number
  username: string
  email: string
  avatar: string
}
export interface TokenInfo {
    token: string
    expiration: number
}

// ========== 评论相关类型 ==========

export interface Comment {
    id: number
    content: string
    userId: number
    username: string
    userAvatar: string
    articleId: number
    parentId: number | null
    replyToUserId: number | null
    replyToUsername: string | null
    createdTime: string
    rootId: number
    likeCount: number
    isLiked: boolean
    replyCount: number
    childrens?: Comment[]
}

export interface CommentQueryParams {
    id: number
    pageNum: number
    pageSize: number
    sortByLikeCount?: boolean
    sortByCreatedTime?: boolean
    sortByAsc?: boolean
}

export interface CommentCreateParams {
    articleId: number
    content: string
    parentId?: number
    replyToUserId?: number
    userId?: number
    rootId?: number
}

export interface CommentToggleLikeParams {
    commentId: number
    isLiked?: boolean
}

export interface CommentToggleLikeResponse {
    commentId: number
    isLiked: boolean
    likeCount: number
}

// ========== ES 搜索相关类型 ==========

// ES 搜索请求参数
export interface EsSearchParams {
    keyword?: string
    categoryId?: number | null
    tagIds?: number[]
    sort?: 'relevance' | 'time' | 'hot'
    pageNum?: number
    pageSize?: number
}

// ES 搜索结果
export interface EsSearchResult {
    total: number
    list: ArticlePreview[]
}

// 搜索历史项
export interface SearchHistoryItem {
    keyword: string
    searchTime: string
}