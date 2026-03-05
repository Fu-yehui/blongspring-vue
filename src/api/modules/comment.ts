import api from '../index'
import type { ApiResponse } from "./type"

interface Comment {
  id: number
  content: string
  userId: number
  username: string
  avatar: string
  articleId: number
  parentId: number | null
  replyToId: number | null
  replyToUsername: string | null
  createdTime: string
  updatedTime: string
}

interface CommentCreateParams {
  articleId: number
  content: string
  parentId?: number
  replyToId?: number
}

/**
 * 获取文章评论列表
 * @param articleId 文章ID
 * @returns 评论列表
 */
export const getArticleComments = (articleId: number): Promise<ApiResponse<Comment[]>> => {
  return api.get(`/comments/article/${articleId}`)
}

/**
 * 发表评论
 * @param data 评论数据
 * @returns 评论结果
 */
export const createComment = (data: CommentCreateParams): Promise<ApiResponse<Comment>> => {
  return api.post('/comments', data)
}

/**
 * 删除评论
 * @param id 评论ID
 * @returns 删除结果
 */
export const deleteComment = (id: number): Promise<ApiResponse<any>> => {
  return api.delete(`/comments/${id}`)
}