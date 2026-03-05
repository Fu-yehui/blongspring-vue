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
    background: #ffffff;
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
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
    gap: 16px;
}

.spinner {
    width: 40px;
    height: 40px;
    border: 4px solid #e8f4ff;
    border-top-color: #409eff;
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

.loading-spinner p {
    color: #909399;
    font-size: 14px;
}

.error-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    color: #f56c6c;
}

.error-icon {
    width: 48px;
    height: 48px;
    opacity: 0.6;
}

.error-content p {
    font-size: 14px;
    margin: 0;
}

.content-wrapper {
    display: flex;
    flex-direction: column;
    gap: 24px;
}

.header-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 16px;
    border-bottom: 2px solid #f0f2f5;
}

.title-wrapper {
    display: flex;
    align-items: center;
    gap: 10px;
}

.title-icon {
    font-size: 24px;
}

.title-text {
    font-size: 20px;
    font-weight: 700;
    color: #2c3e50;
    margin: 0;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.filter-tabs {
    display: flex;
    gap: 8px;
    background: #f5f7fa;
    padding: 4px;
    border-radius: 8px;
}

.tab-btn {
    padding: 8px 20px;
    border: none;
    background: transparent;
    color: #606266;
    font-size: 14px;
    font-weight: 500;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.3s ease;
}

.tab-btn:hover {
    background: rgba(64, 158, 255, 0.1);
    color: #409eff;
}

.tab-btn.active {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #ffffff;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.article-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.list-item {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    animation: slideIn 0.4s ease-out;
}

@keyframes slideIn {
    from {
        opacity: 0;
        transform: translateY(-10px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.rank-badge {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 700;
    flex-shrink: 0;
    margin-top: 16px;
    transition: all 0.3s ease;
}

.rank-badge.top-1 {
    background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
    color: #8b6914;
    box-shadow: 0 4px 12px rgba(255, 215, 0, 0.4);
}

.rank-badge.top-2 {
    background: linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%);
    color: #5a5a5a;
    box-shadow: 0 4px 12px rgba(192, 192, 192, 0.4);
}

.rank-badge.top-3 {
    background: linear-gradient(135deg, #cd7f32 0%, #e8a87c 100%);
    color: #6b441e;
    box-shadow: 0 4px 12px rgba(205, 127, 50, 0.4);
}

.rank-badge:not(.top-1):not(.top-2):not(.top-3) {
    background: #f0f2f5;
    color: #909399;
}

.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 20px;
    gap: 16px;
    color: #c0c4cc;
}

.empty-icon {
    width: 64px;
    height: 64px;
    opacity: 0.4;
}

.empty-state p {
    font-size: 16px;
    margin: 0;
}
</style>