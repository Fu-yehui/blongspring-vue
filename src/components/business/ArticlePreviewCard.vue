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
    border: 1px solid var(--border-light);
    border-radius: var(--radius-medium);
    padding: 20px;
    margin-bottom: 16px;
    background: var(--bg-card);
    transition: all 0.2s ease;
}

.article-preview-card:hover {
    box-shadow: var(--shadow-hover);
    border-color: var(--border-normal);
    cursor: pointer;
}

.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}

.title {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.4;
}

.status-badge {
    background: var(--bg-hover);
    padding: 4px 10px;
    border-radius: var(--radius-small);
    font-size: 0.75rem;
    color: var(--text-tertiary);
    flex-shrink: 0;
    margin-left: 8px;
}

.status-badge.top {
    background: #fff7e6;
    color: #fa8c16;
    font-weight: 600;
}

.summary {
    color: var(--text-secondary);
    line-height: 1.7;
    margin-bottom: 16px;
    font-size: 0.95rem;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.meta-info {
    margin-bottom: 12px;
}

.author-info {
    display: flex;
    gap: 16px;
    margin-bottom: 10px;
    font-size: 0.85rem;
    color: var(--text-tertiary);
}

.tags {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 12px;
}

.tag {
    background: var(--zhihu-blue-light);
    padding: 3px 10px;
    border-radius: 12px;
    font-size: 0.75rem;
    color: var(--zhihu-blue);
    font-weight: 500;
}

.stats {
    display: flex;
    gap: 16px;
    align-items: center;
}

.stat-item {
    font-size: 0.85rem;
    color: var(--text-tertiary);
    display: flex;
    align-items: center;
    gap: 4px;
}

.card-footer {
    border-top: 1px solid var(--border-light);
    padding-top: 12px;
    margin-top: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.card-footer small {
    color: var(--text-tertiary);
    font-size: 0.8rem;
}

/* 高亮样式 */
.title :deep(em),
.summary :deep(em) {
    color: #f5222d;
    font-style: normal;
    font-weight: 600;
    background-color: #fff1f0;
    padding: 1px 4px;
    border-radius: 2px;
}
</style>