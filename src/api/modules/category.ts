import apiClient from '../index'
import type { ApiResponse } from "./type"

import constants from "../../utils/constants"


interface Category {
  id: number
  name: string
  description: string
  createTime: string
}

/**
 * 获取分类列表
 * @returns 分类列表
 */
export const getCategoryList = async (): Promise<ApiResponse<Category[]>> => {
  try{
        return  await apiClient.get(constants.category_list_url)
  }catch(error){
      console.log('获取分类列表失败: ', error)
      throw error
  }
}

/**
 * 获取分类详情
 * @param id 分类ID
 * @returns 分类详情
 */
export const getCategoryDetail = (id: number): Promise<ApiResponse<Category>> => {
  return apiClient.get(`/categories/${id}`)
}