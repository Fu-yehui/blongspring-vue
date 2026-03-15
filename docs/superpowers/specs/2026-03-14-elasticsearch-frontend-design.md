# Elasticsearch 搜索功能前端设计文档

> 创建日期：2026-03-14
> 状态：待实施
> 关联后端文档：blogspring/docs/superpowers/specs/2026-03-14-elasticsearch-design.md

---

## 一、需求概述

### 1.1 功能需求

| 功能模块 | 描述 |
|---------|------|
| ES 全文搜索 | 调用后端 ES 搜索 API，支持标题+摘要+内容+作者搜索 |
| 搜索高亮 | 文章标题和摘要显示高亮关键词 |
| 搜索建议 | 输入时实时显示搜索建议下拉 |
| 搜索历史 | 显示用户最近搜索记录（登录用户） |
| 多条件筛选 | 分类、标签筛选 |
| 多种排序 | 相关性、时间、热度排序 |

### 1.2 与现有功能对比

| 功能 | 现有实现 | ES 版本 |
|------|---------|---------|
| 搜索 API | `/article/list` | `/search/articles` |
| 排序字段 | sortByDate/views/likes/comments + sortByDesc | sort=relevance/time/hot |
| 搜索建议 | 无 | `/search/suggestions` |
| 搜索历史 | 无 | `/search/history` |
| 结果高亮 | 无 | titleHighlight/summaryHighlight |

---

## 二、API 层设计

### 2.1 新增类型定义

**文件**: `src/api/modules/type.ts`

```typescript
// ========== ES 搜索相关类型 ==========

// ES 搜索请求参数
export interface EsSearchParams {
  keyword: string
  categoryId?: number | null
  tagIds?: number[]
  sort: 'relevance' | 'time' | 'hot'
  pageNum: number
  pageSize: number
}

// ES 搜索结果项
export interface EsArticleItem {
  id: number
  title: string
  titleHighlight: string      // 高亮标题，包含 <em> 标签
  summary: string
  summaryHighlight: string    // 高亮摘要，包含 <em> 标签
  categoryName: string
  tags: string[]
  coverImage: string
  username: string
  viewCount: number
  likeCount: number
  commentCount: number
  collectCount: number
  createdTime: string
}

// ES 搜索响应
export interface EsSearchResult {
  total: number
  list: EsArticleItem[]
}

// 搜索历史项
export interface SearchHistoryItem {
  keyword: string
  searchTime: string
}
```

### 2.2 新增搜索 API

**文件**: `src/api/modules/search.ts`

```typescript
import apiClient from "../index"
import type { ApiResponse, EsSearchParams, EsSearchResult, SearchHistoryItem, ListDto } from "./type"

// ES 文章搜索
export const searchArticles = async (params: EsSearchParams): Promise<ApiResponse<EsSearchResult>> => {
  const response = await apiClient.get('/search/articles', { params })
  return response
}

// 获取搜索建议
export const getSearchSuggestions = async (keyword: string): Promise<ApiResponse<string[]>> => {
  const response = await apiClient.get('/search/suggestions', { params: { keyword } })
  return response
}

// 获取搜索历史
export const getSearchHistory = async (): Promise<ApiResponse<ListDto<SearchHistoryItem>>> => {
  const response = await apiClient.get('/search/history')
  return response
}

// 清空搜索历史
export const clearSearchHistory = async (): Promise<ApiResponse<null>> => {
  const response = await apiClient.delete('/search/history')
  return response
}
```

### 2.3 constants.ts 新增 URL

**文件**: `src/utils/constants.ts`

```typescript
// 搜索相关 URL
static search_articles_url: string = '/search/articles'
static search_suggestions_url: string = '/search/suggestions'
static search_history_url: string = '/search/history'
```

---

## 三、组件设计

### 3.1 SearchSuggestion 组件

**文件**: `src/components/business/SearchSuggestion.vue`

**功能**：
- 输入防抖 300ms 后请求建议 API
- 显示搜索建议列表
- 显示搜索历史（登录用户）
- 支持键盘导航（上下选择、Enter 确认）
- 点击外部自动关闭

**Props**:
```typescript
interface Props {
  keyword: string           // 当前输入关键词
  visible: boolean          // 是否显示
  isLoggedIn: boolean       // 是否登录
}
```

**Emits**:
```typescript
interface Emits {
  'select': [keyword: string]     // 选择建议词
  'update:visible': [visible: boolean]
}
```

**模板结构**:
```vue
<template>
  <div class="search-suggestion" v-if="visible">
    <!-- 搜索建议 -->
    <div class="suggestion-list" v-if="suggestions.length > 0">
      <div
        v-for="(item, index) in suggestions"
        :key="item"
        :class="['suggestion-item', { active: activeIndex === index }]"
        @click="selectItem(item)"
      >
        <svg class="search-icon"><!-- 搜索图标 --></svg>
        <span class="suggestion-text">{{ item }}</span>
      </div>
    </div>

    <!-- 搜索历史 -->
    <div class="history-section" v-if="isLoggedIn && history.length > 0">
      <div class="history-header">
        <span>搜索历史</span>
        <button @click="handleClearHistory">清空</button>
      </div>
      <div class="history-tags">
        <span
          v-for="h in history"
          :key="h.keyword"
          class="history-tag"
          @click="selectItem(h.keyword)"
        >
          {{ h.keyword }}
        </span>
      </div>
    </div>

    <!-- 无结果提示 -->
    <div class="no-result" v-if="suggestions.length === 0 && history.length === 0">
      输入关键词搜索文章
    </div>
  </div>
</template>
```

### 3.2 ArticlePreviewCard 修改

**文件**: `src/components/business/ArticlePreviewCard.vue`

**修改内容**：支持高亮文本显示

**Props 新增**:
```typescript
interface Props {
  article: ArticlePreview | EsArticleItem
  useHighlight?: boolean    // 是否使用高亮文本，默认 false
}
```

**模板修改**:
```vue
<template>
  <div class="article-card">
    <!-- 标题：优先使用高亮版本 -->
    <h3 class="article-title" v-if="useHighlight">
      <span v-html="article.titleHighlight || article.title"></span>
    </h3>
    <h3 class="article-title" v-else>
      {{ article.title }}
    </h3>

    <!-- 摘要：优先使用高亮版本 -->
    <p class="article-summary" v-if="useHighlight">
      <span v-html="article.summaryHighlight || article.summary"></span>
    </p>
    <p class="article-summary" v-else>
      {{ article.summary }}
    </p>

    <!-- 其他内容保持不变 -->
  </div>
</template>

<style scoped>
/* 高亮样式 */
.article-title :deep(em),
.article-summary :deep(em) {
  color: #f56c6c;
  font-style: normal;
  font-weight: 600;
}
</style>
```

---

## 四、HomeView.vue 修改

### 4.1 排序选项重构

**原有排序**：
- sortByDate / sortByViews / sortByLikes / sortByComments（布尔值）
- sortByDesc（布尔值）

**新排序**：
- sort: `'relevance' | 'time' | 'hot'`
- 后端默认按相关性排序

**排序按钮配置**:
```typescript
type SortField = 'relevance' | 'time' | 'hot'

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

// 默认排序
const sortField = ref<SortField>('time')
```

### 4.2 核心逻辑修改

```typescript
<script setup lang="ts">
import { searchArticles } from '@/api/modules/search'
import { getSearchSuggestions, getSearchHistory, clearSearchHistory } from '@/api/modules/search'
import type { EsArticleItem, SearchHistoryItem } from '@/api/modules/type'

// 搜索状态
const searchText = ref('')
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const errorMsg = ref('')

// 筛选条件
const categoryId = ref<number | null>(null)
const tagIds = ref<number[]>([])

// 排序状态
type SortField = 'relevance' | 'time' | 'hot'
const sortField = ref<SortField>('time')

// 文章列表
const articleList = ref<EsArticleItem[]>([])

// 搜索建议状态
const showSuggestion = ref(false)
const suggestions = ref<string[]>([])
const searchHistory = ref<SearchHistoryItem[]>([])

// 是否登录
const userStore = useUserStore()
const isLoggedIn = computed(() => !!userStore.user)

// 获取文章列表
const fetchArticles = async () => {
  errorMsg.value = ''
  loading.value = true

  try {
    const params: EsSearchParams = {
      keyword: searchText.value.trim(),
      categoryId: categoryId.value,
      tagIds: tagIds.value,
      sort: sortField.value,
      pageNum: pageNum.value,
      pageSize: pageSize.value,
    }

    const response = await searchArticles(params)

    if (response.code === 200 && response.data) {
      articleList.value = response.data.list
      total.value = response.data.total
    } else {
      errorMsg.value = response.message
    }
  } catch (error) {
    console.error('搜索失败：', error)
    errorMsg.value = '搜索失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 搜索（重置到第一页）
const handleSearch = () => {
  pageNum.value = 1
  fetchArticles()
  showSuggestion.value = false
}

// 排序变化
const handleSortChange = (field: SortField) => {
  sortField.value = field
  pageNum.value = 1
  fetchArticles()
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

// 输入变化 - 防抖获取搜索建议
const handleInputChange = useDebounceFn(async () => {
  const keyword = searchText.value.trim()
  if (keyword.length < 2) {
    suggestions.value = []
    return
  }

  try {
    const response = await getSearchSuggestions(keyword)
    if (response.code === 200 && response.data) {
      suggestions.value = response.data
    }
  } catch (error) {
    console.error('获取搜索建议失败：', error)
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

// 监听筛选条件变化
watch([categoryId, tagIds], () => {
  pageNum.value = 1
  fetchArticles()
})

// 初始化
onMounted(() => {
  fetchArticles()
  loadSearchHistory()
})
</script>
```

### 4.3 模板修改

```vue
<template>
  <div class="home-view">
    <!-- 搜索区域 -->
    <div class="search-box">
      <div class="search-input-wrapper">
        <input
          v-model="searchText"
          @keyup.enter="handleSearch"
          @input="handleInputChange"
          @focus="showSuggestion = true"
          placeholder="搜索文章标题、内容或作者..."
          class="search-input"
        />
        <button @click="handleSearch" class="search-btn">搜索</button>

        <!-- 搜索建议下拉 -->
        <SearchSuggestion
          :keyword="searchText"
          :visible="showSuggestion"
          :is-logged-in="isLoggedIn"
          :suggestions="suggestions"
          :history="searchHistory"
          @select="selectSuggestion"
          @clear-history="handleClearHistory"
          @click-outside="showSuggestion = false"
        />
      </div>

      <!-- 排序选项 -->
      <div class="sort-options">
        <span class="sort-label">排序：</span>
        <button
          v-for="item in sortOptions"
          :key="item.field"
          :class="['sort-btn', { active: sortField === item.field }]"
          @click="handleSortChange(item.field)"
        >
          {{ item.icon }} {{ item.label }}
        </button>
      </div>
    </div>

    <!-- 文章列表 -->
    <div class="article-list">
      <ArticlePreviewCard
        v-for="article in articleList"
        :key="article.id"
        :article="article"
        :use-highlight="!!searchText.trim()"
      />
    </div>

    <!-- 分页 -->
    <Pagination
      :total="total"
      :page-num="pageNum"
      :page-size="pageSize"
      @page-change="handlePageChange"
      @size-change="handleSizeChange"
    />
  </div>
</template>
```

---

## 五、文件变更清单

| 文件 | 操作 | 说明 |
|------|------|------|
| `src/api/modules/type.ts` | 修改 | 新增 ES 搜索相关类型 |
| `src/api/modules/search.ts` | 新增 | ES 搜索 API 封装 |
| `src/utils/constants.ts` | 修改 | 新增搜索相关 URL |
| `src/views/home/HomeView.vue` | 修改 | 集成 ES 搜索、搜索建议、搜索历史 |
| `src/components/business/SearchSuggestion.vue` | 新增 | 搜索建议下拉组件 |
| `src/components/business/ArticlePreviewCard.vue` | 修改 | 支持高亮文本显示 |

---

## 六、注意事项

### 6.1 高亮文本安全

使用 `v-html` 渲染高亮文本时，确保后端只返回 `<em>` 标签，防止 XSS 攻击。前端可通过 CSS 限制样式：

```css
.article-title :deep(*),
.article-summary :deep(*) {
  /* 只允许 em 标签样式 */
}
.article-title :deep(em),
.article-summary :deep(em) {
  color: #f56c6c;
  font-style: normal;
}
```

### 6.2 搜索建议防抖

搜索建议接口调用需要防抖处理，避免频繁请求：
- 使用 `useDebounceFn` 或自定义防抖
- 最小输入长度 2 字符
- 防抖时间 300ms

### 6.3 空关键词处理

后端要求 `keyword` 必填，前端需要处理：
- 空关键词时，可传递空字符串或提示用户输入
- 建议空关键词时走原有文章列表接口（保留现有功能）

### 6.4 未登录用户

搜索历史功能仅登录用户可用：
- 未登录用户不显示搜索历史
- 搜索建议功能对所有用户开放

---

## 七、实施计划

| 阶段 | 任务 | 预计时间 |
|------|------|---------|
| 1 | 新增类型定义和 API 封装 | 0.5 天 |
| 2 | 创建 SearchSuggestion 组件 | 0.5 天 |
| 3 | 修改 ArticlePreviewCard 支持高亮 | 0.5 天 |
| 4 | 修改 HomeView 集成 ES 搜索 | 1 天 |
| 5 | 测试验证 | 0.5 天 |

**总计**：3 天

---

## 八、验证清单

- [ ] ES 搜索 API 调用正常
- [ ] 搜索建议实时显示
- [ ] 搜索历史显示（登录用户）
- [ ] 清空搜索历史功能
- [ ] 高亮文本正确渲染
- [ ] 排序功能正常（相关性/时间/热度）
- [ ] 分页功能正常
- [ ] 分类/标签筛选正常
- [ ] 未登录用户体验正常