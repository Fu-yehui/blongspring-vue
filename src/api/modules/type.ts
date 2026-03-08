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
    keyword: string
    categoryId: number
    tagIds: number[]
    pageNum: number
    pageSize: number
    sortByDate: boolean
    sortByViews: boolean
    sortByLikes: boolean
    sortByComments: boolean
    sortByDesc: boolean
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
    status: number
    isTop: number
    createdTime: string
    updatedTime: string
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