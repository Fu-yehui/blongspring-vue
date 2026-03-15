<script setup>
const props = defineProps({
    title: String,
    viewCount: Number,
    likeCount: Number,
    commentCount: Number,
    id: Number
})
</script>

<template>
    <div class="article-hot-card">
        <div class="card-content">
            <h3 class="card-title">{{ title }}</h3>
            <div class="card-stats">
                <div class="stat-item">
                    <svg class="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                    <span class="stat-text">{{ viewCount || 0 }}</span>
                </div>
                <div class="stat-item">
                    <svg class="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                    <span class="stat-text">{{ likeCount || 0 }}</span>
                </div>
                <div class="stat-item">
                    <svg class="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                    </svg>
                    <span class="stat-text">{{ commentCount || 0 }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.article-hot-card {
    width: 100%;
    padding: 12px;
    background: var(--bg-card);
    border-radius: var(--radius-small);
    border: 1px solid var(--border-light);
    transition: all 0.2s ease;
    cursor: pointer;
}

.article-hot-card:hover {
    transform: translateX(4px);
    border-color: var(--zhihu-blue);
    background: var(--zhihu-blue-light);
}

.card-content {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.card-title {
    font-size: 14px;
    font-weight: 500;
    color: var(--text-primary);
    line-height: 1.5;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    transition: color 0.2s ease;
}

.article-hot-card:hover .card-title {
    color: var(--zhihu-blue);
}

.card-stats {
    display: flex;
    gap: 12px;
    align-items: center;
}

.stat-item {
    display: flex;
    align-items: center;
    gap: 4px;
    color: var(--text-tertiary);
    font-size: 12px;
    transition: color 0.2s ease;
}

.article-hot-card:hover .stat-item {
    color: var(--text-secondary);
}

.stat-icon {
    width: 14px;
    height: 14px;
    opacity: 0.6;
}

.stat-text {
    font-weight: 500;
}
</style>