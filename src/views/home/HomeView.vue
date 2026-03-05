<script setup>
import ArticleList from './ArticleList.vue';
import CategoryNav from './CategoryNav.vue';
import TagCloud from './TagCloud.vue';
import Pagination from '@/components/common/Pagination.vue';
import { getPreviewArticleList } from '@/api/modules/article';
import { ref, watch, onMounted } from 'vue';
import LoadingSpinner from '@/components/common/LoadingSpinner.vue';
import HotArticleList from './HotArticleList.vue';

const searchText = ref('');
const sortByDate = ref(true);
const sortByViews = ref(false);
const sortByLikes = ref(false);
const sortByComments = ref(false);
const sortByDesc = ref(false);
const articlePreviewList = ref([]);
const loading = ref(false);
const total = ref(0);
const categoryId = ref(null);
const tagIds = ref([]);
const errorMsg = ref('');
const search = async () => {
    errorMsg.value = '';
    const params = {
        keyword: searchText.value.trim() === '' ? '' : searchText.value.trim(),
        pageNum: 1,
        pageSize: 10,
        categoryId: categoryId.value,
        tagIds: tagIds.value,
        sortByDate: sortByDate.value,
        sortByViews: sortByViews.value,
        sortByLikes: sortByLikes.value,
        sortByComments: sortByComments.value,
        sortByDesc: sortByDesc.value,
    }
    console.log("请求文章列表，参数：", params)
    loading.value = true;
    try {
        const response = await getPreviewArticleList(params);
        console.log("请求文章列表成功，结果：", response)
        if (response.code === 200) {
            console.log("获取文章列表成功：", response.data)
            articlePreviewList.value = response.data.list;
            total.value = response.data.total;
        } else {
            errorMsg.value = response.message;
            console.log(response.message)
        }
    } catch (error) {
        console.log("获取文章列表失败：", error)
    } finally {
        loading.value = false;
    }
}
onMounted(() => {
    search()
})

// 监听筛选条件变化，自动搜索
watch([categoryId, tagIds], () => {
    search();
});
</script>

<template>
    <div class="home-view">
        <!-- 页面标题 -->
        <div class="page-header">
            <h1 class="page-title">博客文章</h1>
            <p class="page-subtitle">探索精彩技术文章，分享编程经验</p>
        </div>

        <!-- 搜索和筛选区域 -->
        <div class="search-filter-section">
            <div class="search-box">
                <div class="search-input-wrapper">
                    <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.35-4.35" />
                    </svg>
                    <input type="text" v-model="searchText" placeholder="搜索文章标题、内容或作者..." class="search-input"
                        @keyup.enter="search" />
                    <button @click="search" class="search-btn" :disabled="loading">
                        <span v-if="!loading">搜索</span>
                        <span v-else>搜索中...</span>
                    </button>
                </div>

                <!-- 排序选项 -->
                <div class="sort-options">
                    <span class="sort-label">排序：</span>
                    <label class="sort-option">
                        <input type="radio" v-model="sortByDate" true-value="true" false-value="false" />
                        <span>时间</span>
                    </label>
                    <label class="sort-option">
                        <input type="radio" v-model="sortByViews" true-value="true" false-value="false" />
                        <span>浏览量</span>
                    </label>
                    <label class="sort-option">
                        <input type="radio" v-model="sortByLikes" true-value="true" false-value="false" />
                        <span>点赞数</span>
                    </label>
                    <label class="sort-option">
                        <input type="radio" v-model="sortByComments" :true-value="true" false-value="false" />
                        <span>评论数</span>
                    </label>
                    <label class="sort-option">
                        <input type="checkbox" v-model="sortByDesc" />
                        <span>倒序</span>
                    </label>
                </div>
            </div>
        </div>

        <!-- 主内容区域 -->
        <div class="main-content">
            <!-- 左侧边栏 -->
            <aside class="sidebar">
                <div class="sidebar-section">
                    <CategoryNav v-model="categoryId" />
                </div>
                <div class="sidebar-section">
                    <TagCloud v-model="tagIds" />
                </div>
                <div class="sidebar-section">
                    <HotArticleList />
                </div>
            </aside>

            <!-- 文章列表区域 -->
            <main class="content-area">
                <!-- 加载状态 -->
                <div v-if="loading" class="loading-wrapper">
                    <LoadingSpinner size="large" text="正在加载文章列表..." />
                </div>

                <!-- 错误状态 -->
                <div v-else-if="errorMsg" class="error-container">
                    <div class="error-content">
                        <h2>😢 加载失败</h2>
                        <p>{{ errorMsg }}</p>
                    </div>
                </div>

                <!-- 文章列表 -->
                <div v-else class="article-list-wrapper">
                    <div class="list-header">
                        <span class="result-count">共找到 {{ total }} 篇文章</span>
                    </div>
                    <ArticleList :articlePreviewList="articlePreviewList" />

                    <!-- 分页 -->
                    <div class="pagination-wrapper" v-if="total > 1">
                        <Pagination :total="total" :page-size="10" @page-change="search" />
                    </div>
                </div>
            </main>
        </div>
    </div>
</template>

<style scoped>
.home-view {
    max-width: 1400px;
    margin: 0 auto;
    padding: 30px 20px;
}

/* 页面标题 */
.page-header {
    text-align: center;
    margin-bottom: 40px;
    padding: 30px 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px;
    color: white;
}

.page-title {
    font-size: 2.5rem;
    font-weight: 700;
    margin: 0 0 10px 0;
    letter-spacing: 1px;
}

.page-subtitle {
    font-size: 1.1rem;
    opacity: 0.9;
    margin: 0;
}

/* 搜索筛选区域 */
.search-filter-section {
    margin-bottom: 30px;
}

.search-box {
    background-color: #ffffff;
    padding: 25px;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.search-input-wrapper {
    display: flex;
    gap: 12px;
    align-items: center;
    margin-bottom: 20px;
}

.search-icon {
    width: 20px;
    height: 20px;
    color: #909399;
    flex-shrink: 0;
}

.search-input {
    flex: 1;
    padding: 12px 16px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 1rem;
    transition: all 0.3s ease;
    outline: none;
}

.search-input:focus {
    border-color: #409eff;
    box-shadow: 0 0 0 3px rgba(64, 158, 255, 0.1);
}

.search-input::placeholder {
    color: #c0c4cc;
}

.search-btn {
    padding: 12px 30px;
    background-color: #409eff;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    white-space: nowrap;
}

.search-btn:hover:not(:disabled) {
    background-color: #66b1ff;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.search-btn:disabled {
    background-color: #a0cfff;
    cursor: not-allowed;
}

/* 排序选项 */
.sort-options {
    display: flex;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
    padding-top: 15px;
    border-top: 1px solid #f0f0f0;
}

.sort-label {
    font-weight: 600;
    color: #606266;
    font-size: 0.95rem;
}

.sort-option {
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    user-select: none;
    font-size: 0.9rem;
    color: #606266;
    transition: color 0.3s ease;
}

.sort-option:hover {
    color: #409eff;
}

.sort-option input[type="radio"],
.sort-option input[type="checkbox"] {
    cursor: pointer;
    accent-color: #409eff;
}

/* 主内容区域布局 */
.main-content {
    display: grid;
    grid-template-columns: 320px 1fr;
    gap: 30px;
    margin-top: 30px;
}

/* 侧边栏 */
.sidebar {
    display: flex;
    flex-direction: column;
    gap: 25px;
}

.sidebar-section {
    background-color: transparent;
}

/* 内容区域 */
.content-area {
    background-color: #ffffff;
    border-radius: 12px;
    padding: 30px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    min-height: 600px;
}

/* 加载状态 */
.loading-wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
}
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  text-align: center;
}
.error-content {
  background: white;
  padding: 32px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.error-content h2 {
  color: #e74c3c;
  margin-bottom: 16px;
}


/* 列表头部 */
.list-header {
    margin-bottom: 25px;
    padding-bottom: 15px;
    border-bottom: 2px solid #f0f0f0;
}

.result-count {
    font-size: 0.95rem;
    color: #909399;
    font-weight: 500;
}

/* 分页 */
.pagination-wrapper {
    margin-top: 40px;
    display: flex;
    justify-content: center;
}

/* 响应式设计 */
@media (max-width: 1024px) {
    .main-content {
        grid-template-columns: 1fr;
    }

    .sidebar {
        flex-direction: row;
        flex-wrap: wrap;
    }

    .sidebar-section {
        flex: 1;
        min-width: 280px;
    }
}

@media (max-width: 768px) {
    .home-view {
        padding: 20px 15px;
    }

    .page-header {
        padding: 25px 15px;
        margin-bottom: 30px;
    }

    .page-title {
        font-size: 2rem;
    }

    .page-subtitle {
        font-size: 1rem;
    }

    .search-box {
        padding: 20px;
    }

    .search-input-wrapper {
        flex-direction: column;
        gap: 10px;
    }

    .search-input {
        width: 100%;
    }

    .search-btn {
        width: 100%;
    }

    .sort-options {
        justify-content: center;
    }

    .content-area {
        padding: 20px;
    }

    .sidebar {
        flex-direction: column;
    }

    .sidebar-section {
        min-width: 100%;
    }
}

/* 动画效果 */
@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.home-view {
    animation: fadeInUp 0.5s ease-out;
}

.page-header {
    animation: fadeInUp 0.6s ease-out;
}

.search-box {
    animation: fadeInUp 0.7s ease-out;
}

.main-content {
    animation: fadeInUp 0.8s ease-out;
}
</style>