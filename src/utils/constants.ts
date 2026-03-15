export default class constants {
    // 使用环境变量，开发/生产环境自动切换
    static BASE_URL: string = import.meta.env.VITE_BASE_URL || '/api'

    static timeout: number = 5000

    static contentType: string = "application/json"

    /**
     * 构建URL路径，替换路径参数
     * @param template URL模板，如 '/article/:articleId/like/status'
     * @param params 参数对象，如 { articleId: 123 }
     * @returns 替换后的URL，如 '/article/123/like/status'
     */
    static buildUrl(template: string, params: Record<string, string | number>): string {
        return Object.entries(params).reduce(
            (url, [key, value]) => url.replace(`:${key}`, String(value)),
            template
        )
    }

    static article_list_url: string = "/article/list/"

    static article_detail_url: string = '/article/detail/'

    static article_publish_url: string = '/article/publish/'

    static article_edit_url: string = '/article/edit/'

    static article_hot_url: string = '/article/hot'

    static article_like_url: string = '/article/like/'

    static article_cancel_like_url: string = '/article/cancelLike/'

    static article_isLiked_url: string = '/article/:articleId/like/status'

    static article_toggle_like_url: string = '/article/like/toggle'

     static article_isCollected_url: string = '/article/:articleId/collect/status'

    static article_toggle_collect_url: string = '/article/collect/toggle'

    static article_view_count_url: string = '/article/viewCount/'

    static article_dynamic_data_url: string = '/article/dynamicData/'

    static category_list_url: string = '/category/all/'

    static tag_list_url: string = '/tag/list/'
    static tag_add_url: string = '/tag/add/'
    static tag_delete_url: string = '/tag/delete/'
    static tag_update_url: string = '/tag/update/'

    static auth_login_url: string = '/auth/login'
    static auth_refresh_token_url:string = '/auth/refreshToken'
    static auth_register_url: string = '/user/register'
    static user_info_url: string = '/user/info/'
    static user_update_url: string = '/user/update/'
    static user_update_password_url: string = '/user/updatePassword/'

    static comment_list_url: string = '/comment/list/'

    static comment_add_url: string = '/comment/add/'

    static comment_children_list_url: string = '/comment/childrenList/'

    static comment_toggle_like_url: string = '/comment/like/toggle/'

    // ========== 搜索相关 URL ==========
    static search_articles_url: string = '/search/articles'
    static search_suggestions_url: string = '/search/suggestions'
    static search_history_url: string = '/search/history'
}