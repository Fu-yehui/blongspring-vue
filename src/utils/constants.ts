export default class constants {
    static BASE_URL: string = "http://localhost:8080/api"

    static timeout: number = 5000

    static contentType: string = "application/json"

    static article_list_url: string = "/article/list/"

    static article_detail_url: string = '/article/detail/'

    static article_publish_url: string = '/article/publish/'

    static article_edit_url: string = '/article/edit/'

    static article_hot_url: string = '/article/hot'

    static article_like_url: string = '/article/like/'

    static article_cancel_like_url: string = '/article/cancelLike/'

    static article_isLiked_url: string = '/article/isLiked/'

    static article_toggle_like_url: string = '/article/toggleLike'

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

    static comment_create_url: string = '/comment/create/'

    static comment_delete_url: string = '/comment/delete/'






}