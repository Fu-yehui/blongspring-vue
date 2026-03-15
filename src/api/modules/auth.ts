
import apiClient from "../index"
import type { ApiResponse } from "./type"
import constants from "../../utils/constants"
import type { LoginParams, User,RegisterParams,TokenInfo } from "./type"
/**
 * 用户登录
 * @param data 登录数据
 * @returns 登录结果和token
 */
export const login = async (data: LoginParams): Promise<ApiResponse<{ token: string; user: User,expiration: number }>> => {
  return apiClient.post(constants.auth_login_url, data)
}

/**
 * 用户注册
 * @param data 注册数据
 * @returns 注册结果
 */
export const register = async (data: RegisterParams): Promise<ApiResponse<User>> => {
  return apiClient.post(constants.auth_register_url, JSON.stringify(data))
}

/**
 * 获取用户信息
 * @returns 用户信息
 */
export const getUserInfo = (): Promise<ApiResponse<User>> => {
  return apiClient.get('/auth/userinfo')
}

/**
 * 刷新token
 * @param data 登录数据
 * @returns 登录结果和token
 */
export const refreshToken = async (): Promise<ApiResponse<TokenInfo>> => {
  return apiClient.get(constants.auth_refresh_token_url)
}