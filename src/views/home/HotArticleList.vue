<script setup>
import { useRouter } from 'vue-router';
import { getHotArticleList } from '@/api/modules/article';
import { ref, onMounted, watch } from 'vue';
import ArticleHotCard from '@/components/business/ArticleHotCard.vue';


const router = useRouter();
const articleHotList = ref([])
const rank = ref('day')
const error = ref('')
const loading = ref(false)

const getList = async () => {
    try {
        loading.value = true
        const params = {
            rank: rank.value,
            topN: 10
        }
        const response = await getHotArticleList(params)
        if (response.code === 200) {
            console.log('获取热门文章列表成功', response)
            articleHotList.value = response.data.list || []
        } else {
            error.value = response.message
            console.error('获取热门文章列表失败:', response.message)
        }
    } catch (error) {
        console.error('获取热门文章列表失败:', error)
        error.value = '加载失败，请稍后重试'
    } finally {
        loading.value = false
    }
}
onMounted(async () => {
    console.log('HotArticleList mounted');
    getList()

})
watch(() => rank.value, async () => {
    getList()
})
const detail = (id) => {
    router.push({
        path: '/article/' + id,
        params: { articleId: id }
    })
}
</script>

<template>
    <div class="hot-article-container">
        <div v-if="loading" class="loading-state">
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>加载中...</p>
            </div>
        </div>
        
        <div v-if="error && !loading" class="error-state">
            <div class="error-content">
                <svg class="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <p>{{ error }}</p>
            </div>
        </div>
        
        <div v-if="!error && !loading" class="content-wrapper">
            <div class="header-section">
                <div class="title-wrapper">
                    <span class="title-icon">🔥</span>
                    <h2 class="title-text">热门文章</h2>
                </div>
                <div class="filter-tabs">
                    <button 
                        :class="['tab-btn', { active: rank === 'day' }]"
                        @click="rank = 'day'"
                    >
                        今日
                    </button>
                    <button 
                        :class="['tab-btn', { active: rank === 'week' }]"
                        @click="rank = 'week'"
                    >
                        本周
                    </button>
                    <button 
                        :class="['tab-btn', { active: rank === 'month' }]"
                        @click="rank = 'month'"
                    >
                        本月
                    </button>
                </div>
            </div>
            
            <div class="article-list">
                <div 
                    v-for="(item, index) in articleHotList" 
                    :key="item.id" 
                    class="list-item"
                    @click="detail(item.id)"
                >
                    <div class="rank-badge" :class="'top-' + (index + 1)">
                        {{ index + 1 }}
                    </div>
                    <article-hot-card 
                        :id="item.id" 
                        :title="item.title" 
                        :viewCount="item.viewCount"
                        :likeCount="item.likeCount" 
                        :commentCount="item.commentCount"
                    ></article-hot-card>
                </div>
                
                <div v-if="articleHotList.length === 0" class="empty-state">
                    <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                        <line x1="16" y1="13" x2="8" y2="13"></line>
                        <line x1="16" y1="17" x2="8" y2="17"></line>
                    </svg>
                    <p>暂无热门文章</p>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.hot-article-container {
    background: var(--bg-card);
    border-radius: var(--radius-medium);
    padding: 20px;
    box-shadow: var(--shadow-card);
    border: 1px solid var(--border-light);
    min-height: 400px;
}

.loading-state,
.error-state {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 300px;
}

.loading-spinner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
}

.spinner {
    width: 32px;
    height: 32px;
    border: 3px solid var(--border-light);
    border-top-color: var(--zhihu-blue);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

.loading-spinner p {
    color: var(--text-tertiary);
    font-size: 13px;
}

.error-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    color: #ff4d4f;
}

.error-icon {
    width: 40px;
    height: 40px;
    opacity: 0.5;
}

.error-content p {
    font-size: 13px;
    margin: 0;
}

.content-wrapper {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.header-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--border-light);
}

.title-wrapper {
    display: flex;
    align-items: center;
    gap: 8px;
}

.title-icon {
    font-size: 20px;
}

.title-text {
    font-size: 1rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
}

.filter-tabs {
    display: flex;
    gap: 6px;
    background: var(--bg-hover);
    padding: 3px;
    border-radius: var(--radius-small);
}

.tab-btn {
    padding: 6px 16px;
    border: none;
    background: transparent;
    color: var(--text-secondary);
    font-size: 13px;
    font-weight: 500;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s ease;
}

.tab-btn:hover {
    background: var(--bg-card);
    color: var(--text-primary);
}

.tab-btn.active {
    background: var(--bg-card);
    color: var(--zhihu-blue);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.article-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.list-item {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
    from {
        opacity: 0;
        transform: translateY(-8px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.rank-badge {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 600;
    flex-shrink: 0;
    margin-top: 12px;
    transition: all 0.2s ease;
}

.rank-badge.top-1 {
    background: #ffd700;
    color: #8b6914;
}

.rank-badge.top-2 {
    background: #c0c0c0;
    color: #5a5a5a;
}

.rank-badge.top-3 {
    background: #cd7f32;
    color: #6b441e;
}

.rank-badge:not(.top-1):not(.top-2):not(.top-3) {
    background: var(--bg-hover);
    color: var(--text-tertiary);
}

.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 48px 20px;
    gap: 12px;
    color: var(--text-tertiary);
}

.empty-icon {
    width: 56px;
    height: 56px;
    opacity: 0.3;
}

.empty-state p {
    font-size: 14px;
    margin: 0;
}
</style>