<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Pagination from '@/components/common/Pagination.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import RootCommentView from './RootCommentView.vue'
import { getRootComments, addComment } from '@/api/modules/comment'
import { useUserInfoStore } from '@/stores/userinfo'
import type { Comment } from '@/api/modules/type'
import { useRouter } from 'vue-router'

interface Props {
    articleId: string | number
}

const props = defineProps<Props>()

const userinfo = useUserInfoStore()

const router = useRouter()

// 默认头像
const defaultAvatar = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="50" fill="%23e5e6eb"/%3E%3Ccircle cx="50" cy="35" r="18" fill="%23c4c7cc"/%3E%3Cellipse cx="50" cy="75" rx="28" ry="20" fill="%23c4c7cc"/%3E%3C/svg%3E'

// 状态
const loading = ref(false)
const error = ref('')
const rootComments = ref<Comment[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)

// 排序
const sortByLikeCount = ref(true)
const sortByCreatedTime = ref(false)

// 发表评论
const commentContent = ref('')
const submitting = ref(false)

// 获取评论列表
const fetchComments = async () => {
    loading.value = true
    error.value = ''

    try {
        const params = {
            id: Number(props.articleId),
            pageNum: pageNum.value,
            pageSize: pageSize.value,
            sortByLikeCount: sortByLikeCount.value,
            sortByCreatedTime: sortByCreatedTime.value
        }

        const response = await getRootComments(params)
        if (response.code === 200 && response.data) {
            rootComments.value = response.data.list
            total.value = response.data.total
        } else {
            error.value = response.message
        }
    } catch (e: any) {
        error.value = e.message || '获取评论失败'
        console.error('获取评论列表失败:', e)
    } finally {
        loading.value = false
    }
}

// 发表评论
const submitComment = async () => {
    if (!commentContent.value.trim()) {
        alert('请输入评论内容')
        return
    }

    if (!userinfo.user?.id) {
        alert('请先登录')
        return
    }

    submitting.value = true

    try {
        const params = {
            articleId: Number(props.articleId),
            content: commentContent.value.trim(),
            userId: userinfo.user.id
        }

        const response = await addComment(params)
        if (response.code === 200) {
            commentContent.value = ''
            pageNum.value = 1
            fetchComments()
        } else {
            alert(response.message)
        }
    } catch (e: any) {
        console.error('发表评论失败:', e)
        alert('发表评论失败，请重试')
    } finally {
        submitting.value = false
    }
}

// 切换排序
const toggleSortByLike = () => {
    sortByLikeCount.value = true
    sortByCreatedTime.value = false
    pageNum.value = 1
    fetchComments()
}

const toggleSortByTime = () => {
    sortByLikeCount.value = false
    sortByCreatedTime.value = true
    pageNum.value = 1
    fetchComments()
}

// 分页变化
const handlePageChange = (page: number) => {
    pageNum.value = page
    fetchComments()
}

// 刷新评论
const refreshComments = () => {
    fetchComments()
}

onMounted(() => {
    fetchComments()
})
const login = (()=> {
    router.push('/login')
})
</script>

<template>
    <div class="comment-view">
        <!-- 评论头部 -->
        <div class="comment-header">
            <h3 class="comment-title">
                评论 <span class="comment-count">({{ total }})</span>
            </h3>

            <!-- 排序选项 -->
            <div class="sort-options">
                <button
                    :class="['sort-btn', { active: sortByLikeCount }]"
                    @click="toggleSortByLike"
                >
                    按热度
                </button>
                <button
                    :class="['sort-btn', { active: sortByCreatedTime }]"
                    @click="toggleSortByTime"
                >
                    按时间
                </button>
                <button class="refresh-btn" @click="refreshComments" :disabled="loading">
                    刷新
                </button>
            </div>
        </div>

        <!-- 发表评论区域 -->
        <div class="comment-form" v-if="userinfo.isLoggedIn && userinfo.isTokenValid()">
            <div class="comment-form-avatar">
                <img :src="userinfo.user?.avatar || defaultAvatar" alt="avatar" />
            </div>
            <div class="comment-form-input">
                <textarea
                    v-model="commentContent"
                    placeholder="写下你的评论..."
                    rows="3"
                    :disabled="submitting"
                ></textarea>
                <div class="comment-form-actions">
                    <span class="char-count">{{ commentContent.length }} / 500</span>
                    <button
                        class="submit-btn"
                        @click="submitComment"
                        :disabled="submitting || !commentContent.trim()"
                    >
                        {{ submitting ? '发表中...' : '发表评论' }}
                    </button>
                </div>
            </div>
        </div>

        <!-- 未登录提示 -->
        <div class="login-tip" v-else>
            <p><button @click="login">登录</button>后才能发表评论</p>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="loading-container">
            <LoadingSpinner />
        </div>

        <!-- 错误状态 -->
        <div v-else-if="error" class="error-container">
            <p class="error-text">{{ error }}</p>
            <button class="retry-btn" @click="fetchComments">重试</button>
        </div>

        <!-- 空状态 -->
        <div v-else-if="rootComments.length === 0" class="empty-state">
            <div class="empty-icon">💬</div>
            <p class="empty-text">暂无评论，快来抢沙发吧！</p>
        </div>

        <!-- 评论列表 -->
        <div v-else class="comment-list">
            <RootCommentView
                v-for="item in rootComments"
                :key="item.id"
                :root-comment="item"
                @refresh="fetchComments"
            />

            <!-- 分页 -->
            <Pagination
                v-if="total > pageSize"
                :total="total"
                :page-num="pageNum"
                :page-size="pageSize"
                @page-change="handlePageChange"
            />
        </div>
    </div>
</template>

<style scoped>
.comment-view {
    padding: 24px 0;
}

/* 评论头部 */
.comment-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 2px solid #f2f3f5;
}

.comment-title {
    font-size: 20px;
    font-weight: 600;
    color: #1d2129;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
}

.comment-title::before {
    content: '';
    display: inline-block;
    width: 4px;
    height: 20px;
    background: #1890ff;
    border-radius: 2px;
}

.comment-count {
    color: #86909c;
    font-weight: 400;
    font-size: 14px;
}

.sort-options {
    display: flex;
    gap: 10px;
}

.sort-btn,
.refresh-btn {
    padding: 8px 18px;
    border: 1px solid #e5e6eb;
    background: #fff;
    border-radius: 6px;
    font-size: 13px;
    cursor: pointer;
    transition: all 0.2s;
    color: #4e5969;
    font-weight: 500;
}

.sort-btn:hover,
.refresh-btn:hover {
    border-color: #1890ff;
    color: #1890ff;
    background: #e6f7ff;
}

.sort-btn.active {
    background: #1890ff;
    border-color: #1890ff;
    color: #fff;
}

.sort-btn.active:hover {
    background: #40a9ff;
    border-color: #40a9ff;
}

.refresh-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

/* 发表评论表单 */
.comment-form {
    display: flex;
    gap: 16px;
    margin-bottom: 28px;
    padding: 20px;
    background: #f7f8fa;
    border-radius: 12px;
    border: 1px solid #e5e6eb;
}

.comment-form-avatar img {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid #e5e6eb;
}

.comment-form-input {
    flex: 1;
}

.comment-form-input textarea {
    width: 100%;
    padding: 14px 16px;
    border: 1px solid #d4d6da;
    border-radius: 10px;
    font-size: 14px;
    resize: vertical;
    outline: none;
    transition: all 0.3s;
    font-family: inherit;
    background: #fff;
    line-height: 1.6;
}

.comment-form-input textarea:focus {
    border-color: #1890ff;
    box-shadow: 0 0 0 3px rgba(24, 144, 255, 0.1);
}

.comment-form-input textarea::placeholder {
    color: #86909c;
}

.comment-form-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 14px;
}

.char-count {
    font-size: 12px;
    color: #86909c;
}

.submit-btn {
    padding: 10px 28px;
    background: #1890ff;
    border: none;
    border-radius: 8px;
    color: #fff;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
}

.submit-btn:hover:not(:disabled) {
    background: #40a9ff;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(24, 144, 255, 0.3);
}

.submit-btn:active:not(:disabled) {
    transform: translateY(0);
}

.submit-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

/* 登录提示 */
.login-tip {
    text-align: center;
    padding: 32px;
    background: linear-gradient(135deg, #f7f8fa 0%, #f2f3f5 100%);
    border-radius: 12px;
    margin-bottom: 28px;
    color: #4e5969;
    font-size: 15px;
}

/* 加载状态 */
.loading-container {
    display: flex;
    justify-content: center;
    padding: 60px;
}

/* 错误状态 */
.error-container {
    text-align: center;
    padding: 60px;
}

.error-text {
    color: #f53f3f;
    margin-bottom: 20px;
    font-size: 15px;
}

.retry-btn {
    padding: 10px 28px;
    background: #fff;
    border: 1px solid #d4d6da;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;
    font-size: 14px;
    color: #4e5969;
}

.retry-btn:hover {
    border-color: #1890ff;
    color: #1890ff;
}

/* 空状态 */
.empty-state {
    text-align: center;
    padding: 80px 20px;
    background: linear-gradient(135deg, #f7f8fa 0%, #f2f3f5 100%);
    border-radius: 12px;
}

.empty-icon {
    font-size: 56px;
    margin-bottom: 20px;
    opacity: 0.8;
}

.empty-text {
    color: #86909c;
    font-size: 15px;
}

/* 评论列表 */
.comment-list {
    margin-top: 20px;
}
</style>