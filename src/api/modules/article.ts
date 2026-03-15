import apiClient from "../index"
import type { ApiResponse, ArticleQueryParams, ArticlePreview,DynamicData,ToggleCollectResponse,ToggleCollectParams,ToggleLikeParams,ToggleLikeResponse, ArticleDetail, ArticlePublishParams, ListDto,ArticleHotParams, ArticleEditParams } from "./type"
import type { AxiosResponse } from "axios"
import constants from "../../utils/constants"

// 获取文章预览列表
export const getPreviewArticleList = async (params: ArticleQueryParams): Promise<ApiResponse<ListDto<ArticlePreview>>> => {
    try {
        // 由于响应拦截器已经返回了 response.data，这里直接返回结果
        const response = await apiClient.get(constants.article_list_url, {params})
        return response
    } catch (error) {
        console.log('请求文章列表失败: ', error)
        throw error
    }
}

// 获取文章详情
export const getArticleDetail = async (params: number): Promise<ApiResponse<ArticleDetail>> => {
    const response = await apiClient.get(constants.article_detail_url + params)
    // 由于响应拦截器已经处理了响应，直接返回
    return response
}

// 发布文章
export const publishArticle = async (params: ArticlePublishParams): Promise<ApiResponse<null>> => {
    const response = await apiClient.post(constants.article_publish_url, JSON.stringify(params))
    // 由于响应拦截器已经处理了响应，直接返回
    return response
}

// 修改文章
export const editArticle = async (params: ArticleEditParams): Promise<ApiResponse<null>> => {
    const response = await apiClient.post(constants.article_edit_url, JSON.stringify(params))
    // 由于响应拦截器已经处理了响应，直接返回
    return response
}

export const getHotArticleList = async (params: ArticleHotParams): Promise<ApiResponse<ListDto<ArticlePreview>>> => {
    const response = await apiClient.get(constants.article_hot_url, {params:  params})
    return response
}
export const articleLike = async (params: string): Promise<ApiResponse<number>> => {
    const response = await apiClient.get(constants.article_like_url+params)
    return response
}
export const articleCancelLiked = async (params: string):Promise<ApiResponse<number>> => {
    const response = await apiClient.delete(constants.article_cancel_like_url+params)
    return response
}
export const articleIsLiked = async (articleId: string | number): Promise<ApiResponse<boolean>> => {
    const url = constants.buildUrl(constants.article_isLiked_url, { articleId })
    const response = await apiClient.get(url)
    return response
}
export const toggleLike = async (params: ToggleLikeParams): Promise<ApiResponse<ToggleLikeResponse>> => {
    const response = await apiClient.post(constants.article_toggle_like_url,JSON.stringify(params))
    return response
}

export const articleIsCollected = async (articleId: string | number): Promise<ApiResponse<boolean>> => {
    const url = constants.buildUrl(constants.article_isCollected_url, { articleId })
    const response = await apiClient.get(url)
    return response
}
export const toggleCollect = async (params: ToggleCollectParams): Promise<ApiResponse<ToggleCollectResponse>> => {
    const response = await apiClient.post(constants.article_toggle_collect_url,JSON.stringify(params))
    return response
}


export const getArticleViewCount = async (params: string): Promise<ApiResponse<number>> => {
    const response = await apiClient.get(constants.article_view_count_url+params)
    return response
}
export const getDynamicData = async (params: string): Promise<ApiResponse<DynamicData>> => {
    const response = await apiClient.get(constants.article_dynamic_data_url+params)
    return response
}