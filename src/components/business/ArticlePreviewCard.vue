<script setup lang="ts">
import { computed } from 'vue'
import type { ArticlePreview } from '@/api/modules/type'

interface Props {
    articlePreviewItem: ArticlePreview
    useHighlight?: boolean
}

const props = withDefaults(defineProps<Props>(), {
    useHighlight: false
})

// 计算属性优化数据展示
const displayData = computed(() => ({
    // 标题：优先使用高亮版本
    title: props.useHighlight && props.articlePreviewItem.titleHighlight
        ? props.articlePreviewItem.titleHighlight
        : props.articlePreviewItem.title,
    // 摘要：优先使用高亮版本
    summary: props.useHighlight && props.articlePreviewItem.summaryHighlight
        ? props.articlePreviewItem.summaryHighlight
        : props.articlePreviewItem.summary,
    coverImage: props.articlePreviewItem.coverImage,
    author: props.articlePreviewItem.username,
    tags: props.articlePreviewItem.tags,
    category: props.articlePreviewItem.category,
    stats: {
        views: props.articlePreviewItem.viewCount,
        likes: props.articlePreviewItem.likeCount,
        comments: props.articlePreviewItem.commentCount,
        collects: props.articlePreviewItem.collectCount || 0
    },
    status: props.articlePreviewItem.status === 0 ? '已发布' : '草稿',
    isTop: props.articlePreviewItem.isTop === 1 ? '置顶' : '普通',
    createTime: new Date(props.articlePreviewItem.createdTime).toLocaleDateString()
}))

// 是否使用 HTML 渲染（高亮内容包含 <em> 标签）
const useHtmlTitle = computed(() =>
    props.useHighlight && !!props.articlePreviewItem.titleHighlight
)
const useHtmlSummary = computed(() =>
    props.useHighlight && !!props.articlePreviewItem.summaryHighlight
)
</script>

<template>
    <div class="article-preview-card">
        <div class="card-header">
            <h3 class="title">
                <span v-if="useHtmlTitle" v-html="displayData.title"></span>
                <span v-else>{{ displayData.title }}</span>
            </h3>
            <span class="status-badge" :class="{ 'top': displayData.isTop === '置顶' }">
                {{ displayData.status }} {{ displayData.isTop }}
            </span>
        </div>

        <div class="card-content">
            <p class="summary">
                <span v-if="useHtmlSummary" v-html="displayData.summary"></span>
                <span v-else>{{ displayData.summary }}</span>
            </p>

            <div class="meta-info">
                <div class="author-info">
                    <span>作者: {{ displayData.author }}</span>
                    <span>分类: {{ displayData.category }}</span>
                </div>

                <div class="tags" v-if="displayData.tags && displayData.tags.length > 0">
                    <span class="tag" v-for="tag in displayData.tags" :key="typeof tag === 'string' ? tag : tag.name">
                        {{ typeof tag === 'string' ? tag : tag.name }}
                    </span>
                </div>

                <div class="stats">
                    <span class="stat-item">👁️ {{ displayData.stats.views }}</span>
                    <span class="stat-item">👍 {{ displayData.stats.likes }}</span>
                    <span class="stat-item">💬 {{ displayData.stats.comments }}</span>
                    <span class="stat-item">⭐ {{ displayData.stats.collects }}</span>
                </div>
            </div>

            <div class="card-footer">
                <small>发布时间: {{ displayData.createTime }}</small>
            </div>
        </div>
    </div>
</template>

<style scoped>
.article-preview-card {
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 16px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    transition: box-shadow 0.3s ease;
}

.article-preview-card:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}

.title {
    margin: 0;
    font-size: 1.2em;
    color: #333;
}

.status-badge {
    background: #f0f0f0;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 0.8em;
}

.status-badge.top {
    background: #ffeb3b;
    font-weight: bold;
}

.summary {
    color: #666;
    line-height: 1.6;
    margin-bottom: 12px;
}

.meta-info {
    margin-bottom: 12px;
}

.author-info {
    display: flex;
    gap: 16px;
    margin-bottom: 8px;
    font-size: 0.9em;
    color: #888;
}

.tags {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
}

.tag {
    background: #e3f2fd;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 0.8em;
    color: #1976d2;
}

.stats {
    display: flex;
    gap: 16px;
}

.stat-item {
    font-size: 0.9em;
    color: #666;
}

.card-footer {
    border-top: 1px solid #eee;
    padding-top: 8px;
    margin-top: 12px;
}

.card-footer small {
    color: #999;
}

/* 高亮样式 */
.title :deep(em),
.summary :deep(em) {
    color: #f56c6c;
    font-style: normal;
    font-weight: 600;
    background-color: #fef0f0;
    padding: 0 2px;
    border-radius: 2px;
}
</style>