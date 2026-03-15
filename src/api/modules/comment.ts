import apiClient from "../index"
import type { ApiResponse, ListDto, Comment, CommentQueryParams, CommentCreateParams, CommentToggleLikeParams, CommentToggleLikeResponse } from "./type"
import constants from "../../utils/constants"

/**
 * 获取文章根评论列表
 */
export const getRootComments = (params: CommentQueryParams): Promise<ApiResponse<ListDto<Comment>>> => {
    return apiClient.get(constants.comment_list_url, { params })
}

/**
 * 获取子评论列表
 */
export const getCommentsByRootId = (params: CommentQueryParams): Promise<ApiResponse<ListDto<Comment>>> => {
    return apiClient.get(constants.comment_children_list_url, { params })
}

/**
 * 发表评论
 */
export const addComment = (params: CommentCreateParams): Promise<ApiResponse<Comment>> => {
    return apiClient.post(constants.comment_add_url, JSON.stringify(params))
}

/**
 * 评论点赞/取消点赞
 */
export const toggleCommentLike = (params: CommentToggleLikeParams): Promise<ApiResponse<CommentToggleLikeResponse>> => {
    return apiClient.post(constants.comment_toggle_like_url, JSON.stringify(params))
}