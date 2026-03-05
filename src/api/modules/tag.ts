import apiClient from '../index'
import type { ApiResponse } from "./type"

import constants from "../../utils/constants"
interface Tag {
  id: number
  name: string
}

/**
 * 获取标签列表
 * @returns 标签列表
 */
export const getTagList = async (): Promise<ApiResponse<Tag[]>> => {
  return apiClient.get(constants.tag_list_url)
}


export const updateTag = (tag: Tag): Promise<ApiResponse<null>> => {
  return apiClient.post(constants.tag_add_url, JSON.stringify(tag))
}
export const deleteTag = (id: number): Promise<ApiResponse<null>> => {
  return apiClient.get(constants.tag_delete_url + id)
}
export const addTag = (tag: Tag): Promise<ApiResponse<null>> => {
  return apiClient.post(constants.tag_add_url, JSON.stringify(tag))
}
