<script setup lang="ts">
import ArticleList from './ArticleList.vue'
import CategoryNav from './CategoryNav.vue'
import TagCloud from './TagCloud.vue'
import Pagination from '@/components/common/Pagination.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import HotArticleList from './HotArticleList.vue'
import SearchSuggestion from '@/components/business/SearchSuggestion.vue'
import { searchArticles, getSearchSuggestions, getSearchHistory, clearSearchHistory } from '@/api/modules/search'
import { ref, watch, onMounted, computed } from 'vue'
import type { ArticlePreview, SearchHistoryItem } from '@/api/modules/type'
import { useUserInfoStore } from '@/stores/userinfo'
import { getPreviewArticleList } from '@/api/modules'

// 用户状态
const userStore = useUserInfoStore()
const isLoggedIn = computed(() => !!userStore.user)

// 防抖函数
function useDebounceFn<T extends (...args: any[]) => any>(fn: T, delay: number): T {
    let timer: ReturnType<typeof setTimeout> | null = null
    return ((...args: Parameters<T>) => {
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => fn(...args), delay)
    }) as T
}

// 搜索和筛选状态
const searchText = ref('')
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const errorMsg = ref('')

// 筛选条件
const categoryId = ref<number | null>(null)
const tagIds = ref<number[]>([])

// 排序状态 - ES 搜索排序
type SortField = 'relevance' | 'time' | 'hot'
const sortField = ref<SortField>('time')

// 文章列表
const articlePreviewList = ref<ArticlePreview[]>([])

// 搜索建议状态
const showSuggestion = ref(false)
const suggestions = ref<string[]>([])
const suggestionLoading = ref(false)
const searchHistory = ref<SearchHistoryItem[]>([])

// 排序选项配置
const sortOptions = computed(() => {
    const baseOptions = [
        { field: 'time' as SortField, label: '时间', icon: '📅' },
        { field: 'hot' as SortField, label: '热度', icon: '🔥' }
    ]

    // 有搜索词时，相关性排第一位
    if (searchText.value.trim()) {
        return [
            { field: 'relevance' as SortField, label: '相关性', icon: '🎯' },
            ...baseOptions
        ]
    }
    return baseOptions
})

// // 获取文章列表（ES 搜索）
// const fetchArticles = async () => {
//     errorMsg.value = ''
//     loading.value = true

//     try {
//         const params = {
//             keyword: searchText.value.trim(),
//             pageNum: pageNum.value,
//             pageSize: pageSize.value,
//             categoryId: categoryId.value,
//             tagIds: tagIds.value.length > 0 ? tagIds.value : undefined,
//             sort: sortField.value,
//         }

//         console.log('ES 搜索参数：', params)
//         const response = await searchArticles(params)

//         if (response.code === 200 && response.data) {
//             articlePreviewList.value = response.data.list
//             total.value = response.data.total
//         } else {
//             errorMsg.value = response.message
//             console.error('搜索失败：', response.message)
//         }
//     } catch (error) {
//         console.error('搜索异常：', error)
//         errorMsg.value = '搜索失败，请稍后重试'
//     } finally {
//         loading.value = false
//     }
// }
// 获取文章列表
const fetchArticles = async () => {
    errorMsg.value = ''
    loading.value = true

    try {
        const params = {
            keyword: searchText.value.trim(),
            pageNum: pageNum.value,
            pageSize: pageSize.value,
            categoryId: categoryId.value,
            tagIds: tagIds.value.length > 0 ? tagIds.value : undefined,
            sort: sortField.value,
        }
        console.log('搜索参数：', params)
        let response: any
        if(params.keyword === '' || params.keyword === null){
            response = await getPreviewArticleList(params)
        }else{
            response = await searchArticles(params)
        }
        if (response.code === 200 && response.data) {
            articlePreviewList.value = response.data.list
            total.value = response.data.total
        } else {
            errorMsg.value = response.message
            console.error('搜索失败：', response.message)
        }
    } catch (error) {
        console.error('搜索异常：', error)
        errorMsg.value = '搜索失败，请稍后重试'
    } finally {
        loading.value = false
    }
}

// 搜索（重置到第一页）
const handleSearch = () => {
    pageNum.value = 1
    // 有搜索词时默认按相关性排序
    if (searchText.value.trim() && sortField.value === 'time') {
        sortField.value = 'relevance'
    }
    fetchArticles()
    showSuggestion.value = false
}

// 分页变化
const handlePageChange = (page: number) => {
    pageNum.value = page
    fetchArticles()
}

// 每页条数变化
const handleSizeChange = (size: number) => {
    pageSize.value = size
    pageNum.value = 1
    fetchArticles()
}

// 排序字段变化
const handleSortFieldChange = (field: SortField) => {
    sortField.value = field
    pageNum.value = 1
    fetchArticles()
}

// 清除筛选条件
const clearFilters = () => {
    searchText.value = ''
    categoryId.value = null
    tagIds.value = []
    sortField.value = 'time'
    pageNum.value = 1
    fetchArticles()
}

// 输入变化 - 防抖获取搜索建议
const handleInputChange = useDebounceFn(async () => {
    const keyword = searchText.value.trim()
    if (keyword.length < 2) {
        suggestions.value = []
        return
    }

    suggestionLoading.value = true
    try {
        const response = await getSearchSuggestions(keyword)
        if (response.code === 200 && response.data) {
            suggestions.value = response.data.list
        }
    } catch (error) {
        console.error('获取搜索建议失败：', error)
    } finally {
        suggestionLoading.value = false
    }
}, 300)

// 选择搜索建议
const selectSuggestion = (keyword: string) => {
    searchText.value = keyword
    handleSearch()
}

// 加载搜索历史
const loadSearchHistory = async () => {
    if (!isLoggedIn.value) return

    try {
        const response = await getSearchHistory()
        if (response.code === 200 && response.data) {
            searchHistory.value = response.data.list
        }
    } catch (error) {
        console.error('获取搜索历史失败：', error)
    }
}

// 清空搜索历史
const handleClearHistory = async () => {
    try {
        const response = await clearSearchHistory()
        if (response.code === 200) {
            searchHistory.value = []
        }
    } catch (error) {
        console.error('清空搜索历史失败：', error)
    }
}

// 计算是否有筛选条件
const hasFilters = computed(() => {
    return searchText.value.trim() !== '' ||
        categoryId.value !== null ||
        tagIds.value.length > 0 ||
        sortField.value !== 'time'
})

// 监听筛选条件变化，自动搜索
watch([categoryId, tagIds], () => {
    pageNum.value = 1
    fetchArticles()
})

// 监听搜索框聚焦
const handleInputFocus = () => {
    showSuggestion.value = true
    loadSearchHistory()
}

// 初始化
onMounted(() => {
    fetchArticles()
})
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
                <!-- 搜索输入 -->
                <div class="search-input-wrapper">
                    <div class="search-input-container">
                        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="11" cy="11" r="8" />
                            <path d="m21 21-4.35-4.35" />
                        </svg>
                        <input
                            type="text"
                            v-model="searchText"
                            placeholder="搜索文章标题、内容或作者..."
                            class="search-input"
                            @keyup.enter="handleSearch"
                            @input="handleInputChange"
                            @focus="handleInputFocus"
                        />
                        <button @click="handleSearch" class="search-btn" :disabled="loading">
                            <span v-if="!loading">搜索</span>
                            <span v-else>...</span>
                        </button>
                        <!-- 搜索建议下拉 -->
                        <SearchSuggestion
                            :visible="showSuggestion"
                            :suggestions="suggestions"
                            :history="searchHistory"
                            :is-logged-in="isLoggedIn"
                            :loading="suggestionLoading"
                            @select="selectSuggestion"
                            @clear-history="handleClearHistory"
                            @update:visible="showSuggestion = $event"
                        />
                    </div>
                    <button
                        v-if="hasFilters"
                        @click="clearFilters"
                        class="clear-btn"
                        title="清除筛选"
                    >
                        重置
                    </button>
                </div>

                <!-- 排序选项 -->
                <div class="sort-options">
                    <span class="sort-label">排序：</span>
                    <div class="sort-buttons">
                        <button
                            v-for="item in sortOptions"
                            :key="item.field"
                            :class="['sort-btn', { active: sortField === item.field }]"
                            @click="handleSortFieldChange(item.field)"
                        >
                            <span class="sort-icon">{{ item.icon }}</span>
                            <span>{{ item.label }}</span>
                        </button>
                    </div>
                </div>

                <!-- 筛选标签显示 -->
                <div v-if="hasFilters" class="active-filters">
                    <span class="filter-label">当前筛选：</span>
                    <span v-if="searchText.trim()" class="filter-tag">
                        关键词: "{{ searchText.trim() }}"
                        <button @click="searchText = ''; handleSearch()" class="remove-tag">×</button>
                    </span>
                    <span v-if="categoryId" class="filter-tag">
                        分类ID: {{ categoryId }}
                        <button @click="categoryId = null" class="remove-tag">×</button>
                    </span>
                    <span v-if="tagIds.length > 0" class="filter-tag">
                        标签ID: {{ tagIds.join(', ') }}
                        <button @click="tagIds = []" class="remove-tag">×</button>
                    </span>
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
                    <LoadingSpinner size="large" text="正在搜索文章..." />
                </div>

                <!-- 错误状态 -->
                <div v-else-if="errorMsg" class="error-container">
                    <div class="error-content">
                        <div class="error-icon">😢</div>
                        <h3>搜索失败</h3>
                        <p>{{ errorMsg }}</p>
                        <button @click="fetchArticles" class="retry-btn">重试</button>
                    </div>
                </div>

                <!-- 空状态 -->
                <div v-else-if="articlePreviewList.length === 0" class="empty-state">
                    <div class="empty-icon">📝</div>
                    <h3>暂无文章</h3>
                    <p>没有找到符合条件的文章，试试其他筛选条件？</p>
                    <button v-if="hasFilters" @click="clearFilters" class="clear-filter-btn">
                        清除筛选条件
                    </button>
                </div>

                <!-- 文章列表 -->
                <div v-else class="article-list-wrapper">
                    <div class="list-header">
                        <span class="result-count">
                            共找到 <strong>{{ total }}</strong> 篇文章
                        </span>
                        <span class="current-page">第 {{ pageNum }} 页</span>
                    </div>

                    <ArticleList
                        :articlePreviewList="articlePreviewList"
                        :useHighlight="!!searchText.trim()"
                    />

                    <!-- 分页 -->
                    <div class="pagination-wrapper" v-if="total > pageSize">
                        <Pagination
                            :total="total"
                            :page-num="pageNum"
                            :page-size="pageSize"
                            @page-change="handlePageChange"
                            @size-change="handleSizeChange"
                        />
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

.search-input-container {
    flex: 1;
    position: relative;
    display: flex;
    align-items: center;
    background: #fff;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    transition: all 0.3s ease;
    overflow: visible;
}

.search-input-container:focus-within {
    border-color: #409eff;
    box-shadow: 0 0 0 3px rgba(64, 158, 255, 0.1);
}

.search-icon {
    width: 20px;
    height: 20px;
    color: #909399;
    flex-shrink: 0;
    margin-left: 14px;
}

.search-input {
    flex: 1;
    padding: 12px 0;
    border: none;
    font-size: 1rem;
    outline: none;
    background: transparent;
}

.search-input::placeholder {
    color: #c0c4cc;
}

.search-btn {
    padding: 8px 20px;
    margin: 4px;
    background-color: #409eff;
    color: white;
    border: none;
    border-radius: 6px;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    white-space: nowrap;
    flex-shrink: 0;
}

.search-btn:hover:not(:disabled) {
    background-color: #66b1ff;
}

.search-btn:disabled {
    background-color: #a0cfff;
    cursor: not-allowed;
}

.clear-btn {
    padding: 12px 20px;
    background-color: #f56c6c;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    white-space: nowrap;
    flex-shrink: 0;
}

.clear-btn:hover {
    background-color: #f78989;
}

/* 排序选项 */
.sort-options {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
    padding-top: 15px;
    border-top: 1px solid #f0f0f0;
}

.sort-label {
    font-weight: 600;
    color: #606266;
    font-size: 0.95rem;
}

.sort-buttons {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
}

.sort-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    background-color: #f5f7fa;
    border: 1px solid #e4e7ed;
    border-radius: 6px;
    font-size: 0.9rem;
    color: #606266;
    cursor: pointer;
    transition: all 0.3s ease;
}

.sort-btn:hover {
    border-color: #409eff;
    color: #409eff;
}

.sort-btn.active {
    background-color: #409eff;
    border-color: #409eff;
    color: white;
}

.sort-btn.active:hover {
    background-color: #66b1ff;
    border-color: #66b1ff;
}

.sort-icon {
    font-size: 1rem;
}

/* 筛选标签显示 */
.active-filters {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    padding-top: 15px;
    border-top: 1px solid #f0f0f0;
    margin-top: 15px;
}

.filter-label {
    font-size: 0.9rem;
    color: #909399;
}

.filter-tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    background-color: #ecf5ff;
    border: 1px solid #b3d8ff;
    border-radius: 20px;
    font-size: 0.85rem;
    color: #409eff;
}

.remove-tag {
    width: 16px;
    height: 16px;
    padding: 0;
    background: none;
    border: none;
    color: #909399;
    cursor: pointer;
    font-size: 1.1rem;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
}

.remove-tag:hover {
    color: #f56c6c;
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

/* 错误状态 */
.error-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 400px;
    text-align: center;
}

.error-content {
    padding: 40px;
}

.error-icon {
    font-size: 4rem;
    margin-bottom: 20px;
}

.error-content h3 {
    color: #303133;
    margin: 0 0 12px 0;
    font-size: 1.5rem;
}

.error-content p {
    color: #909399;
    margin: 0 0 24px 0;
}

.retry-btn {
    padding: 10px 28px;
    background-color: #409eff;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.3s ease;
}

.retry-btn:hover {
    background-color: #66b1ff;
    transform: translateY(-2px);
}

/* 空状态 */
.empty-state {
    text-align: center;
    padding: 80px 20px;
}

.empty-icon {
    font-size: 5rem;
    margin-bottom: 20px;
    opacity: 0.8;
}

.empty-state h3 {
    color: #303133;
    margin: 0 0 12px 0;
    font-size: 1.5rem;
}

.empty-state p {
    color: #909399;
    margin: 0 0 24px 0;
}

.clear-filter-btn {
    padding: 10px 28px;
    background-color: #f5f7fa;
    color: #606266;
    border: 1px solid #e4e7ed;
    border-radius: 8px;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.3s ease;
}

.clear-filter-btn:hover {
    border-color: #409eff;
    color: #409eff;
}

/* 列表头部 */
.list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 25px;
    padding-bottom: 15px;
    border-bottom: 2px solid #f0f0f0;
}

.result-count {
    font-size: 0.95rem;
    color: #909399;
}

.result-count strong {
    color: #409eff;
    font-size: 1.1rem;
}

.current-page {
    font-size: 0.9rem;
    color: #c0c4cc;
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

    .search-icon {
        display: none;
    }

    .search-input-container {
        padding-left: 12px;
    }

    .search-btn {
        padding: 10px 16px;
    }

    .clear-btn {
        width: 100%;
    }

    .sort-options {
        flex-direction: column;
        align-items: flex-start;
    }

    .sort-buttons {
        width: 100%;
        justify-content: flex-start;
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

    .list-header {
        flex-direction: column;
        gap: 8px;
        align-items: flex-start;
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