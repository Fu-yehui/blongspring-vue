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
    padding: 16px;
    background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
    border-radius: 12px;
    border-left: 4px solid transparent;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.article-hot-card:hover {
    transform: translateX(8px);
    border-left-color: #409eff;
    box-shadow: 0 8px 24px rgba(64, 158, 255, 0.15);
    background: linear-gradient(135deg, #f0f7ff 0%, #e8f4ff 100%);
}

.card-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.card-title {
    font-size: 15px;
    font-weight: 600;
    color: #2c3e50;
    line-height: 1.6;
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    transition: color 0.3s ease;
}

.article-hot-card:hover .card-title {
    color: #409eff;
}

.card-stats {
    display: flex;
    gap: 16px;
    align-items: center;
}

.stat-item {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #909399;
    font-size: 13px;
    transition: color 0.3s ease;
}

.article-hot-card:hover .stat-item {
    color: #606266;
}

.stat-icon {
    width: 16px;
    height: 16px;
    opacity: 0.7;
}

.stat-text {
    font-weight: 500;
}
</style>