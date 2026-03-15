<script setup lang="ts">
import { computed } from 'vue'
import type { Comment } from '@/api/modules/type'

interface Props {
    comment: Comment
    isRootComment?: boolean
    showReplyButton?: boolean
}

const props = withDefaults(defineProps<Props>(), {
    isRootComment: false,
    showReplyButton: true
})

const emit = defineEmits<{
    reply: [comment: Comment]
    like: [comment: Comment]
}>()

// 计算点赞图标
const likeIcon = computed(() => props.comment.isLiked ? '❤️' : '👍')
const likeClass = computed(() => props.comment.isLiked ? 'liked' : '')

// 格式化时间
const formatTime = (timeString: string): string => {
    if (!timeString) return ''
    const date = new Date(timeString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()

    const minute = 60 * 1000
    const hour = 60 * minute
    const day = 24 * hour
    const month = 30 * day
    const year = 12 * month

    if (diff < minute) {
        return '刚刚'
    } else if (diff < hour) {
        return `${Math.floor(diff / minute)}分钟前`
    } else if (diff < day) {
        return `${Math.floor(diff / hour)}小时前`
    } else if (diff < month) {
        return `${Math.floor(diff / day)}天前`
    } else if (diff < year) {
        return `${Math.floor(diff / month)}个月前`
    } else {
        return `${Math.floor(diff / year)}年前`
    }
}

// 默认头像（SVG data URI）
const defaultAvatar = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"%3E%3Ccircle cx="50" cy="50" r="50" fill="%23e5e6eb"/%3E%3Ccircle cx="50" cy="35" r="18" fill="%23c4c7cc"/%3E%3Cellipse cx="50" cy="75" rx="28" ry="20" fill="%23c4c7cc"/%3E%3C/svg%3E'

// 头像加载失败处理
const handleAvatarError = (event: Event) => {
    const target = event.target as HTMLImageElement
    target.src = defaultAvatar
}

const handleLike = () => {
    emit('like', props.comment)
}

const handleReply = () => {
    emit('reply', props.comment)
}
</script>

<template>
    <div :class="['comment-item', { 'root-comment': isRootComment, 'child-comment': !isRootComment }]">
        <div class="comment-avatar">
            <img :src="comment.userAvatar || defaultAvatar"
                 :alt="comment.username"
                 @error="handleAvatarError" />
        </div>

        <div class="comment-content">
            <div class="comment-header">
                <span class="comment-username">{{ comment.username }}</span>
                <span v-if="comment.replyToUsername" class="comment-reply-to">
                    回复 <span class="reply-name">@{{ comment.replyToUsername }}</span>
                </span>
                <span class="comment-time">{{ formatTime(comment.createdTime) }}</span>
            </div>

            <div class="comment-text">
                {{ comment.content }}
            </div>

            <div class="comment-footer">
                <button :class="['comment-action-btn', 'like-btn', likeClass]" @click="handleLike">
                    <span class="icon">{{ likeIcon }}</span>
                    <span class="count">{{ comment.likeCount || 0 }}</span>
                </button>

                <button v-if="showReplyButton" class="comment-action-btn reply-btn" @click="handleReply">
                    <span class="icon">💬</span>
                    <span>回复</span>
                </button>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* ========== 基础样式 ========== */
.comment-item {
    display: flex;
    gap: 12px;
    transition: background-color 0.2s ease;
}

.comment-avatar {
    flex-shrink: 0;
}

.comment-avatar img {
    border-radius: 50%;
    object-fit: cover;
}

.comment-content {
    flex: 1;
    min-width: 0;
}

.comment-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
    flex-wrap: wrap;
}

.comment-username {
    font-weight: 600;
    color: var(--text-primary);
}

.comment-reply-to {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    color: var(--text-secondary);
    font-size: 13px;
}

.reply-name {
    color: var(--zhihu-blue);
}

.comment-time {
    color: var(--text-secondary);
    font-size: 12px;
    margin-left: auto;
}

.comment-text {
    color: var(--text-primary);
    line-height: 1.7;
    word-break: break-word;
}

.comment-footer {
    display: flex;
    gap: 12px;
    align-items: center;
    margin-top: 8px;
}

.comment-action-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px 8px;
    border-radius: var(--radius-small);
    font-size: 13px;
    color: var(--text-secondary);
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    gap: 4px;
}

.comment-action-btn:hover {
    background-color: var(--bg-page);
    color: var(--zhihu-blue);
}

.like-btn.liked {
    color: #ff4d4f;
}

.like-btn.liked:hover {
    background-color: #fff2f0;
}

/* ========== 根评论样式 ========== */
.root-comment {
    background-color: var(--bg-card);
    padding: 16px;
    border-radius: var(--radius-medium);
    margin-bottom: 12px;
    box-shadow: var(--shadow-card);
    border: 1px solid var(--border-light);
}

.root-comment:hover {
    box-shadow: var(--shadow-card-hover);
    border-color: var(--border-normal);
}

.root-comment .comment-avatar img {
    width: 40px;
    height: 40px;
    border: 1px solid var(--border-light);
}

.root-comment .comment-username {
    font-size: 15px;
}

.root-comment .comment-text {
    font-size: 15px;
    margin-bottom: 12px;
}

.root-comment .comment-footer {
    padding-top: 10px;
    border-top: 1px solid var(--border-light);
}

.root-comment .comment-action-btn .icon {
    font-size: 16px;
}

.root-comment .comment-action-btn .count {
    font-size: 14px;
}

/* ========== 子评论样式 ========== */
.child-comment {
    background-color: var(--bg-page);
    padding: 12px;
    border-radius: var(--radius-small);
    margin: 10px 0;
    margin-left: 48px;
    border-left: 2px solid var(--zhihu-blue);
}

.child-comment:hover {
    background-color: var(--bg-hover);
}

.child-comment .comment-avatar img {
    width: 32px;
    height: 32px;
    border: 1px solid var(--border-normal);
}

.child-comment .comment-header {
    gap: 6px;
    margin-bottom: 4px;
}

.child-comment .comment-username {
    font-size: 14px;
    color: var(--text-secondary);
}

.child-comment .comment-reply-to {
    font-size: 12px;
}

.child-comment .comment-time {
    font-size: 11px;
}

.child-comment .comment-text {
    font-size: 13px;
    color: var(--text-secondary);
    line-height: 1.6;
}

.child-comment .comment-footer {
    margin-top: 6px;
    gap: 8px;
}

.child-comment .comment-action-btn {
    font-size: 12px;
    padding: 2px 6px;
}

.child-comment .comment-action-btn .icon {
    font-size: 14px;
}

.child-comment .comment-action-btn .count {
    font-size: 12px;
}
</style>