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
    border-bottom: 1px solid var(--border-light);
}

.comment-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
}

.comment-title::before {
    content: '';
    display: inline-block;
    width: 3px;
    height: 18px;
    background: var(--zhihu-blue);
    border-radius: 2px;
}

.comment-count {
    color: var(--text-secondary);
    font-weight: 400;
    font-size: 14px;
}

.sort-options {
    display: flex;
    gap: 8px;
}

.sort-btn,
.refresh-btn {
    padding: 6px 14px;
    border: 1px solid var(--border-normal);
    background: var(--bg-card);
    border-radius: var(--radius-small);
    font-size: 13px;
    cursor: pointer;
    transition: all 0.2s ease;
    color: var(--text-secondary);
    font-weight: 500;
}

.sort-btn:hover,
.refresh-btn:hover {
    border-color: var(--zhihu-blue);
    color: var(--zhihu-blue);
    background: var(--zhihu-blue-light);
}

.sort-btn.active {
    background: var(--zhihu-blue);
    border-color: var(--zhihu-blue);
    color: #fff;
}

.sort-btn.active:hover {
    background: var(--zhihu-blue-hover);
    border-color: var(--zhihu-blue-hover);
}

.refresh-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

/* 发表评论表单 */
.comment-form {
    display: flex;
    gap: 16px;
    margin-bottom: 24px;
    padding: 16px;
    background: var(--bg-page);
    border-radius: var(--radius-medium);
    border: 1px solid var(--border-light);
}

.comment-form-avatar img {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
    border: 1px solid var(--border-light);
}

.comment-form-input {
    flex: 1;
}

.comment-form-input textarea {
    width: 100%;
    padding: 12px;
    border: 1px solid var(--border-normal);
    border-radius: var(--radius-small);
    font-size: 14px;
    resize: vertical;
    outline: none;
    transition: all 0.2s ease;
    font-family: inherit;
    background: var(--bg-card);
    line-height: 1.6;
    color: var(--text-primary);
}

.comment-form-input textarea:focus {
    border-color: var(--zhihu-blue);
    box-shadow: 0 0 0 2px var(--zhihu-blue-light);
}

.comment-form-input textarea::placeholder {
    color: var(--text-tertiary);
}

.comment-form-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 10px;
}

.char-count {
    font-size: 12px;
    color: var(--text-secondary);
}

.submit-btn {
    padding: 8px 24px;
    background: var(--zhihu-blue);
    border: none;
    border-radius: var(--radius-small);
    color: #fff;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
}

.submit-btn:hover:not(:disabled) {
    background: var(--zhihu-blue-hover);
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
    padding: 24px;
    background: var(--bg-page);
    border-radius: var(--radius-medium);
    border: 1px solid var(--border-light);
    margin-bottom: 24px;
    color: var(--text-secondary);
    font-size: 14px;
}

.login-tip button {
    background: var(--zhihu-blue);
    color: white;
    border: none;
    padding: 6px 16px;
    border-radius: var(--radius-small);
    cursor: pointer;
    font-size: 13px;
    transition: all 0.2s ease;
}

.login-tip button:hover {
    background: var(--zhihu-blue-hover);
}

/* 加载状态 */
.loading-container {
    display: flex;
    justify-content: center;
    padding: 48px;
}

/* 错误状态 */
.error-container {
    text-align: center;
    padding: 48px;
}

.error-text {
    color: #ff4d4f;
    margin-bottom: 16px;
    font-size: 14px;
}

.retry-btn {
    padding: 8px 24px;
    background: var(--bg-card);
    border: 1px solid var(--border-normal);
    border-radius: var(--radius-small);
    cursor: pointer;
    transition: all 0.2s ease;
    font-size: 14px;
    color: var(--text-primary);
}

.retry-btn:hover {
    border-color: var(--zhihu-blue);
    color: var(--zhihu-blue);
}

/* 空状态 */
.empty-state {
    text-align: center;
    padding: 60px 20px;
    background: var(--bg-page);
    border-radius: var(--radius-medium);
    border: 1px solid var(--border-light);
}

.empty-icon {
    font-size: 48px;
    margin-bottom: 16px;
    opacity: 0.6;
}

.empty-text {
    color: var(--text-secondary);
    font-size: 14px;
}

/* 评论列表 */
.comment-list {
    margin-top: 16px;
}
</style>