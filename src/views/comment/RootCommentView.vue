<script setup lang="ts">
import { ref, nextTick, onMounted } from 'vue'
import CommentItem from '@/components/business/CommentItem.vue'
import Pagination from '@/components/common/Pagination.vue'
import { useUserInfoStore } from '@/stores/userinfo'
import { addComment, getCommentsByRootId, toggleCommentLike } from '@/api/modules/comment'
import type { Comment } from '@/api/modules/type'

interface Props {
    rootComment: Comment
}

const props = defineProps<Props>()
const emit = defineEmits<{
    refresh: []
}>()

const userinfo = useUserInfoStore()

// 默认头像
const defaultAvatar = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="50" fill="%23e5e6eb"/%3E%3Ccircle cx="50" cy="35" r="18" fill="%23c4c7cc"/%3E%3Cellipse cx="50" cy="75" rx="28" ry="20" fill="%23c4c7cc"/%3E%3C/svg%3E'

// 状态
const visibleChildren = ref(false)
const replyVisible = ref(false)
const replyContent = ref('')
const placeholder = ref('')
const parentId = ref<number | null>(null)
const replyToUserId = ref<number | null>(null)
const pageNum = ref(1)
const pageSize = ref(10)
const replyInputRef = ref<HTMLInputElement | null>(null)
const childrens = ref<Comment[]>(props.rootComment.childrens || [])
const replyCount = ref(props.rootComment.replyCount)
const buttonVisible = ref(false)

// 登录验证
const validateUserIsLogin = (): boolean => {
    if (!userinfo.isLoggedIn || !userinfo.isTokenValid()) {
        alert('请先登录')
        return false
    }
    return true
}

// 处理点赞
const handleLike = async (comment: Comment) => {
    if (!validateUserIsLogin()) return

    try {
        const response = await toggleCommentLike({
            commentId: comment.id,
            isLiked: comment.isLiked
        })
        if (response.code === 200 && response.data) {
            comment.isLiked = response.data.isLiked
            comment.likeCount = response.data.likeCount
        }
    } catch (error) {
        console.error('点赞失败:', error)
    }
}

// 处理回复
const handleReply = (comment: Comment) => {
    if (!validateUserIsLogin()) return

    replyVisible.value = true
    placeholder.value = `回复 ${comment.username}：`
    parentId.value = comment.id
    replyToUserId.value = comment.userId
    nextTick(() => {
        replyInputRef.value?.focus()
    })
}

// 提交回复
const submitReply = async () => {
    if (!replyContent.value.trim()) {
        alert('请输入回复内容')
        return
    }

    if (!userinfo.user?.id) {
        alert('请先登录')
        return
    }

    const params = {
        content: replyContent.value,
        parentId: parentId.value!,
        rootId: props.rootComment.id,
        articleId: props.rootComment.articleId,
        userId: userinfo.user.id,
        replyToUserId: replyToUserId.value!
    }

    try {
        const response = await addComment(params)
        if (response.code === 200) {
            replyVisible.value = false
            replyContent.value = ''
            visibleChildren.value = true
            fetchChildren()
            emit('refresh')
        } else {
            alert(response.message)
        }
    } catch (error) {
        console.error('添加评论失败:', error)
        alert('添加评论失败，请重试')
    }
}

// 取消回复
const cancelReply = () => {
    replyVisible.value = false
    replyContent.value = ''
}

// 获取子评论
const fetchChildren = async () => {
    const params = {
        id: props.rootComment.id,
        pageNum: pageNum.value,
        pageSize: pageSize.value
    }

    try {
        const response = await getCommentsByRootId(params)
        if (response.code === 200 && response.data) {
            childrens.value = response.data.list
            replyCount.value = response.data.total
        } else {
            alert(response.message)
        }
    } catch (error) {
        console.error('获取评论失败:', error)
    }
}

// 展开/收起
const toggleVisible = () => {
    visibleChildren.value = !visibleChildren.value
    if (visibleChildren.value && childrens.value.length === 0) {
        fetchChildren()
    }
}

// 分页变化
const handlePageChange = (page: number) => {
    pageNum.value = page
    fetchChildren()
}

onMounted(() => {
    if (props.rootComment.replyCount > 0) {
        buttonVisible.value = true
    }
})

</script>

<template>
    <div class="root-comment-view">
        <!-- 根评论 -->
        <CommentItem
            :comment="props.rootComment"
            :is-root-comment="true"
            @reply="handleReply"
            @like="handleLike"
        />

        <!-- 展开/收起按钮 -->
        <div v-if="buttonVisible" class="toggle-button">
            <span class="reply-count">共 {{ replyCount }} 条回复</span>
            <button class="toggle-btn" @click="toggleVisible">
                {{ visibleChildren ? '收起' : '展开' }}
            </button>
        </div>

        <!-- 子评论列表 -->
        <div v-show="visibleChildren" class="children-comments">
            <div v-for="item in childrens" :key="item.id">
                <CommentItem
                    :comment="item"
                    :is-root-comment="false"
                    @reply="handleReply"
                    @like="handleLike"
                />
            </div>

            <!-- 分页 -->
            <Pagination
                v-if="replyCount > pageSize"
                :total="replyCount"
                :page-num="pageNum"
                :page-size="pageSize"
                @page-change="handlePageChange"
            />
        </div>

        <!-- 回复输入框 -->
        <div v-if="replyVisible" class="reply-input">
            <div class="reply-avatar">
                <img :src="userinfo.user?.avatar || defaultAvatar" alt="avatar" />
            </div>
            <div class="reply-form">
                <input
                    type="text"
                    :placeholder="placeholder"
                    v-model="replyContent"
                    ref="replyInputRef"
                    @keyup.enter="submitReply"
                    class="reply-text-input"
                />
                <div class="reply-actions">
                    <button class="cancel-btn" @click="cancelReply">取消</button>
                    <button class="submit-btn" @click="submitReply">回复</button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.root-comment-view {
    margin-bottom: 20px;
}

/* 展开/收起按钮 */
.toggle-button {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 12px;
    margin-left: 56px;
    padding: 8px 0;
}

.reply-count {
    color: var(--text-tertiary);
    font-size: 13px;
}

.toggle-btn {
    background: var(--bg-page);
    border: none;
    color: var(--zhihu-blue);
    cursor: pointer;
    font-size: 13px;
    padding: 6px 12px;
    border-radius: var(--radius-small);
    transition: all 0.2s ease;
}

.toggle-btn:hover {
    background: var(--zhihu-blue-light);
}

/* 子评论区域 */
.children-comments {
    margin-left: 56px;
    margin-top: 12px;
    padding: 12px 16px;
    background: var(--bg-page);
    border-radius: var(--radius-medium);
    border-left: 2px solid var(--zhihu-blue);
}

/* 回复输入框 */
.reply-input {
    display: flex;
    gap: 12px;
    margin-top: 16px;
    margin-left: 56px;
    padding: 16px;
    background-color: var(--bg-page);
    border-radius: var(--radius-medium);
    border: 1px solid var(--border-light);
}

.reply-avatar img {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--border-light);
}

.reply-form {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.reply-text-input {
    width: 100%;
    padding: 10px 14px;
    border: 1px solid var(--border-normal);
    border-radius: var(--radius-small);
    font-size: 14px;
    outline: none;
    transition: all 0.2s ease;
    background: var(--bg-card);
}

.reply-text-input:focus {
    border-color: var(--zhihu-blue);
    box-shadow: 0 0 0 2px var(--zhihu-blue-light);
}

.reply-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}

.cancel-btn,
.submit-btn {
    padding: 8px 20px;
    border-radius: var(--radius-small);
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
}

.cancel-btn {
    background: var(--bg-card);
    border: 1px solid var(--border-normal);
    color: var(--text-secondary);
}

.cancel-btn:hover {
    border-color: var(--zhihu-blue);
    color: var(--zhihu-blue);
}

.submit-btn {
    background: var(--zhihu-blue);
    border: 1px solid var(--zhihu-blue);
    color: #fff;
}

.submit-btn:hover {
    background: var(--zhihu-blue-hover);
    border-color: var(--zhihu-blue-hover);
    transform: translateY(-1px);
}

.submit-btn:active {
    transform: translateY(0);
}
</style>