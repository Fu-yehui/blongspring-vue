import apiClient from "../index"
import type { ApiResponse, EsSearchParams, EsSearchResult, SearchHistoryItem, ListDto } from "./type"

// ES 文章搜索
export const searchArticles = async (params: EsSearchParams): Promise<ApiResponse<EsSearchResult>> => {
    const response = await apiClient.get('/search/articles', { params })
    return response
}

// 获取搜索建议
export const getSearchSuggestions = async (keyword: string): Promise<ApiResponse<ListDto<string>>> => {
    const response = await apiClient.get('/search/suggestions', { params: { keyword } })
    return response
}

// 获取搜索历史（需登录）
export const getSearchHistory = async (): Promise<ApiResponse<ListDto<SearchHistoryItem>>> => {
    const response = await apiClient.get('/search/history')
    return response
}

// 清空搜索历史（需登录）
export const clearSearchHistory = async (): Promise<ApiResponse<null>> => {
    const response = await apiClient.delete('/search/history')
    return response
}