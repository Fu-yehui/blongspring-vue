<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getArticleDetail, articleLike, articleCancelLiked, toggleCollect, getDynamicData, articleIsLiked, getArticleViewCount, toggleLike, articleIsCollected } from '@/api/modules/article'
import type { ArticleDetail } from '@/api/modules/type'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { marked } from 'marked'
import { useUserInfoStore } from '@/stores/userinfo'
import CommentView from '../comment/CommentView.vue'


interface Props {
  id?: string
}

const props = defineProps<Props>()

const articleDetail = ref<ArticleDetail | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const route = useRoute()
const router = useRouter()
const isLiked = ref(false)
const userinfo = useUserInfoStore()
const viewCount = ref(0)
const commentCount = ref(0)
const likeCount = ref(0)
const collectCount = ref(0)
const isCollected = ref(false)
const handleLike = async () => {
  console.log('toggle like')
  if (!userinfo || !userinfo.isLoggedIn || !userinfo.isTokenValid()) {
    error.value = '请先登录'
    return
  }
  try {
    const params = { articleId: props.id }
    const response = await toggleLike(params)
    if (response.code === 200) {
      console.log('点赞操作成功', response)
      isLiked.value = response.data?.isLiked
      likeCount.value = response.data?.likeCount
    } else if (response.code === 3003 || response.code === 3004) {
      console.log('点赞操作失败', response.message)
      alert(response.message)
    } else if (response.code === 429) {
      console.log('点赞操作失败', response.message)
      alert(response.message)
    }
  } catch (err) {
    console.log('操作失败', err)
    // error.value = '操作失败，请稍后重试'
  }
}
const handleCollect = async () => {
  console.log('toggle collect')
  if (!userinfo || !userinfo.isLoggedIn || !userinfo.isTokenValid()) {
    error.value = '请先登录'
    return
  }
  try {
    const params = { articleId: props.id }
    const response = await toggleCollect(params)
    if (response.code === 200) {
      console.log('收藏操作成功', response)
      isCollected.value = response.data?.isCollected
      collectCount.value = response.data?.collectCount
    } else if (response.code === 3005 || response.code === 3006) {
      console.log('收藏操作失败', response.message)
      alert(response.message)
    } else if (response.code === 429) {
      console.log('收藏操作失败', response.message)
      alert(response.message)
    }
  } catch (err) {
    console.log('操作失败', err)
  }
}

const handleDynamicData = async () => {
  console.log('获取浏览量/点赞数/评论数')
  try {
    const response = await getDynamicData(props.id)
    if (response.code === 200) {
      console.log('DynamicData获取成功', response)
      viewCount.value = response.data.viewCount
      likeCount.value = response.data.likeCount
      commentCount.value = response.data.commentCount
      collectCount.value = response.data.collectCount
    } else {
      console.log('DynamicData获取失败', response.message)

    }
  } catch (err) {
    console.log('操作失败', err)
    // error.value = '操作失败，请稍后重试'
  }
}


const renderedContent = computed(() => {
  if (!formattedArticle.value?.content) return ''
  return marked(formattedArticle.value.content)
})
// 计算属性优化数据展示
const formattedArticle = computed(() => {
  if (!articleDetail.value) return null

  return {
    ...articleDetail.value,
    formattedCreateTime: new Date(articleDetail.value.createdTime).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    formattedUpdateTime: new Date(articleDetail.value.updatedTime).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
    statusText: articleDetail.value.status === 1 ? '已发布' : '草稿',
    isTopText: articleDetail.value.isTop === 1 ? '置顶' : '普通',
    tagList: articleDetail.value.tagNames || [],
    // viewCountFormatted: articleDetail.value.viewCount.toLocaleString(),
    // likeCountFormatted: articleDetail.value.likeCount.toLocaleString(),
    // commentCountFormatted: articleDetail.value.commentCount?.toLocaleString()
  }
})

onMounted(async () => {
  const articleId = props.id || route.params.id

  if (!articleId) {
    error.value = '文章ID不能为空'
    loading.value = false
    return
  }

  try {
    console.log('进入article detail页面, articleId:', articleId)
    const response = await getArticleDetail(Number(articleId))

    if (response.code === 200) {
      console.log('获取文章详情成功', response.data)
      articleDetail.value = response.data
      error.value = null

      hanldeLikeStatus()
      hanldeCollectStatus()
      handleDynamicData()

    } else {
      console.error('获取文章详情失败', response.message)
      error.value = response.message
      setTimeout(() => {
        router.go(-1)
      }, 5000)

    }
  } catch (err) {
    console.error('获取文章详情异常', err)
    error.value = '网络请求失败，请稍后重试'
    setTimeout(() => {
      router.go(-1)
    }, 5000)
  } finally {
    loading.value = false
  }
})

const hanldeLikeStatus = async () => { 
   if (userinfo.isTokenValid()) {
        console.log('已登录，检查是否已点赞')
        const response = await articleIsLiked(props.id)
        if (response.code === 200) {
          isLiked.value = response.data
          console.log('查询点赞状态成功:', response.data)
        } else {
          console.log('查询点赞状态失败:', response)
          isLiked.value = false
        }
      }
}
const hanldeCollectStatus = async () => { 
   if (userinfo.isTokenValid()) {
        console.log('已登录，检查是否已收藏')
        const response = await articleIsCollected(props.id)
        if (response.code === 200) {
          isCollected.value = response.data
          console.log('查询收藏状态成功:', response.data)
        } else {
          console.log('查询收藏状态失败:', response)
          isLiked.value = false
        }
      }
}
</script>

<template>
  <div class="article-detail-page">
    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <LoadingSpinner />
      <p>正在加载文章内容...</p>
    </div>

    <!-- 错误状态 -->
    <div v-else-if="error" class="error-container">
      <div class="error-content">
        <h2>😢 加载失败</h2>
        <p>{{ error }}</p>
        <button @click="router.go(-1)" class="back-btn">点击返回上一页，或者等待5s自动跳转...</button>
      </div>
    </div>

    <!-- 文章内容 -->
    <div v-else-if="formattedArticle" class="article-container">
      <!-- 文章头部 -->
      <header class="article-header">
        <div class="header-content">
          <h1 class="article-title">{{ formattedArticle.title }}</h1>

          <div class="article-meta">
            <div class="meta-primary">
              <div class="author-info">
                <span class="author-name">👤 {{ formattedArticle.username }}</span>
                <span class="publish-time">🕒 发布于 {{ formattedArticle.formattedCreateTime }}</span>
                <span v-if="formattedArticle.updatedTime !== formattedArticle.createdTime" class="update-time">
                  🔄 更新于 {{ formattedArticle.formattedUpdateTime }}
                </span>
              </div>

              <div class="article-tags">
                <span v-for="tag in formattedArticle.tagList" :key="tag" class="tag">
                  {{ tag }}
                </span>
              </div>
            </div>

            <div class="meta-secondary">
              <div class="status-info">
                <span class="status-badge" :class="{ 'published': formattedArticle.status === 1 }">
                  {{ formattedArticle.statusText }}
                </span>
                <span v-if="formattedArticle.isTop === 1" class="top-badge">🔝 置顶</span>
              </div>

              <div class="article-stats">
                <span class="stat-item">
                  👁️ {{ viewCount }} 浏览
                </span>
                <span class="stat-item">
                  👍 {{ likeCount }} 点赞
                </span>
                <span class="stat-item">
                  💬 {{ commentCount }} 评论
                </span>
                <span class="stat-item">
                  ⭐ {{ collectCount }} 收藏
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <!-- 封面图片 -->
      <div v-if="formattedArticle.coverImage" class="cover-image-container">
        <img :src="formattedArticle.coverImage" :alt="formattedArticle.title" class="cover-image"
          @error="($event.target as HTMLImageElement).style.display = 'none'" />
      </div>

      <!-- 文章摘要 -->
      <section v-if="formattedArticle.summary" class="article-summary">
        <h2>📝 文章摘要</h2>
        <p class="summary-content">{{ formattedArticle.summary }}</p>
      </section>

      <!-- 文章正文 -->
      <article class="article-content">
        <h2>📄 正文内容</h2>
        <div class="content-body">
          <div class="content-body markdown-preview" v-html="formattedArticle.contentHtml"></div>
        </div>
      </article>

      <!-- 文章信息卡片 -->
      <aside class="article-sidebar">
        <div class="info-card">
          <h3>📊 文章信息</h3>
          <div class="info-item">
            <span class="label">分类:</span>
            <span class="value category-tag">{{ formattedArticle.category }}</span>
          </div>
          <div class="info-item">
            <span class="label">状态:</span>
            <span class="value">{{ formattedArticle.statusText }}</span>
          </div>
          <div class="info-item">
            <span class="label">置顶:</span>
            <span class="value">{{ formattedArticle.isTopText }}</span>
          </div>
          <div class="info-item">
            <span class="label">创建时间:</span>
            <span class="value">{{ formattedArticle.formattedCreateTime }}</span>
          </div>
          <div v-if="formattedArticle.updatedTime !== formattedArticle.createdTime" class="info-item">
            <span class="label">更新时间:</span>
            <span class="value">{{ formattedArticle.formattedUpdateTime }}</span>
          </div>
        </div>

        <div class="stats-card">
          <h3>📈 数据统计</h3>
          <div class="stats-grid">
            <div class="stat-box">
              <div class="stat-number">{{ viewCount }}</div>
              <div class="stat-label">浏览量</div>
            </div>
            <div class="stat-box">
              <div class="stat-number">{{ likeCount }}</div>
              <div class="stat-label">点赞数</div>
            </div>
            <div class="stat-box">
              <div class="stat-number">{{ commentCount }}</div>
              <div class="stat-label">评论数</div>
            </div>
            <div class="stat-box">
              <div class="stat-number">{{ collectCount }}</div>
              <div class="stat-label">收藏数</div>
            </div>
          </div>
        </div>
      </aside>

      <!-- 评论区域 -->
      <section class="comments-section">
        <CommentView :articleId="props.id" />
      </section>

      <!-- 底部操作栏 -->
      <footer class="article-footer">
        <div class="action-buttons">
          <button :class="['action-btn', 'like-btn', { liked: isLiked }]" @click="handleLike">
            <span class="like-icon">{{ isLiked ? '❤️' : '👍' }}</span>
            <span class="like-text">{{ isLiked ? '已点赞' : '点赞' }}</span>
            <span class="like-count">({{ likeCount }})</span>
          </button>
          <button class="action-btn share-btn">
            share 分享
          </button>
          <button :class="['action-btn', 'collect-btn', { liked: isCollected }]" @click="handleCollect">
            <span class="collect-icon">{{ isCollected ? '⭐' : '🔖' }}</span>
            <span class="collect-text">{{ isCollected ? '已收藏' : '收藏' }}</span>
            <span class="collect-count">({{ collectCount }})</span>
          </button>
        </div>

        <div class="navigation-buttons">
          <button @click="router.go(-1)" class="nav-btn">
            ← 返回
          </button>
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.article-detail-page {
  max-width: 1080px;
  margin: 0 auto;
  padding: 24px 20px;
  min-height: 100vh;
}

.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  text-align: center;
}

.loading-container p {
  margin-top: 16px;
  color: var(--text-secondary);
}

.error-content {
  background: var(--bg-card);
  padding: 40px;
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-card);
  border: 1px solid var(--border-light);
  text-align: center;
}

.error-content h2 {
  color: var(--text-primary);
  margin-bottom: 12px;
}

.error-content p {
  color: var(--text-secondary);
  margin-bottom: 20px;
}

.back-btn {
  background: var(--zhihu-blue);
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: var(--radius-small);
  cursor: pointer;
  transition: background-color 0.2s;
}

.back-btn:hover {
  background: var(--zhihu-blue-hover);
}

.article-container {
  background: var(--bg-card);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-card);
  border: 1px solid var(--border-light);
  overflow: hidden;
}

.article-header {
  padding: 32px;
  border-bottom: 1px solid var(--border-light);
}

.header-content {
  max-width: 800px;
  margin: 0 auto;
}

.article-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-primary);
  margin: 0 0 20px 0;
  line-height: 1.3;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
}

.meta-primary .author-info {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag {
  background: var(--zhihu-blue-light);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.8rem;
  color: var(--zhihu-blue);
  font-weight: 500;
}

.meta-secondary {
  display: flex;
  gap: 16px;
  align-items: center;
}

.status-info {
  display: flex;
  gap: 8px;
  align-items: center;
}

.status-badge {
  background: #ff4d4f;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.75rem;
  color: white;
  font-weight: 500;
}

.status-badge.published {
  background: #52c41a;
}

.top-badge {
  background: #fa8c16;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.75rem;
  color: white;
  font-weight: 500;
}

.article-stats {
  display: flex;
  gap: 12px;
  font-size: 0.85rem;
  color: var(--text-tertiary);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.cover-image-container {
  text-align: center;
  padding: 24px;
  background: var(--bg-page);
}

.cover-image {
  max-width: 100%;
  max-height: 400px;
  border-radius: var(--radius-medium);
}

.article-summary {
    padding: 24px 32px;
    background: var(--bg-page);
    border-left: 4px solid var(--zhihu-blue);
}

.article-summary h2 {
    color: var(--zhihu-blue);
    margin-top: 0;
    font-size: 1.1rem;
}

.summary-content {
  font-size: 1rem;
  line-height: 1.7;
  color: var(--text-secondary);
  margin: 0;
}

.article-content {
  padding: 32px;
  border-bottom: 1px solid var(--border-light);
}

.article-content h2 {
  color: var(--text-primary);
  margin-top: 0;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-light);
  font-size: 1.3rem;
}

.content-body {
  font-size: 1rem;
  line-height: 1.8;
  color: var(--text-primary);
  max-width: 720px;
  margin: 0 auto;
}

.content-body :deep(p) {
  margin-bottom: 16px;
}

.content-body :deep(img) {
  max-width: 100%;
  border-radius: var(--radius-medium);
  margin: 16px 0;
}

.article-sidebar {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  padding: 24px;
  background: var(--bg-page);
  border-bottom: 1px solid var(--border-light);
}

.info-card,
.stats-card {
  background: var(--bg-card);
  padding: 20px;
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-card);
  border: 1px solid var(--border-light);
}

.info-card h3,
.stats-card h3 {
  margin-top: 0;
  color: var(--text-primary);
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-light);
  font-size: 1rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  padding: 6px 0;
}

.label {
  font-weight: 500;
  color: var(--text-tertiary);
  font-size: 0.85rem;
}

.value {
  color: var(--text-primary);
  font-size: 0.9rem;
}

.category-tag {
  background: var(--zhihu-blue-light);
  padding: 4px 10px;
  border-radius: 12px;
  color: var(--zhihu-blue);
  font-weight: 500;
  font-size: 0.85rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.stat-box {
  text-align: center;
  padding: 12px;
  background: var(--bg-hover);
  border-radius: var(--radius-small);
}

.stat-number {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--zhihu-blue);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 0.8rem;
  color: var(--text-tertiary);
}

.comments-section {
  padding: 24px;
  background: var(--bg-card);
  border-top: 1px solid var(--border-light);
}

.comments-section h2 {
  color: var(--text-primary);
  margin-top: 0;
  font-size: 1.1rem;
}

.comments-container {
  margin-top: 20px;
}

.no-comments {
  text-align: center;
  padding: 48px;
  color: var(--text-tertiary);
}

.article-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  background: var(--bg-card);
  border-top: 1px solid var(--border-light);
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.action-btn {
  padding: 10px 20px;
  border: 1px solid var(--border-normal);
  border-radius: var(--radius-small);
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--bg-card);
  font-size: 0.9rem;
}

.action-btn:hover {
  border-color: var(--zhihu-blue);
  color: var(--zhihu-blue);
}

.like-btn {
  background: var(--bg-card);
  color: var(--text-primary);
}

.like-btn:hover {
  border-color: #ff4d4f;
  color: #ff4d4f;
}

.like-btn.liked {
  background: #fff1f0;
  border-color: #ff4d4f;
  color: #ff4d4f;
}

.like-icon {
  font-size: 1.1em;
  transition: transform 0.2s ease;
}

.like-btn:hover .like-icon {
  transform: scale(1.1);
}

.like-btn.liked .like-icon {
  animation: heartBeat 0.6s ease-in-out;
}

@keyframes heartBeat {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

.like-text {
  font-size: 0.9rem;
  font-weight: 500;
}

.like-count {
  background: var(--bg-hover);
  padding: 3px 8px;
  border-radius: 10px;
  font-size: 0.8rem;
  font-weight: 600;
}

.share-btn {
  background: var(--bg-card);
  color: var(--text-primary);
}

.collect-btn {
  background: var(--bg-card);
  color: var(--text-primary);
}

.collect-btn:hover {
  border-color: #fa8c16;
  color: #fa8c16;
}

.collect-btn.liked {
  background: #fff7e6;
  border-color: #fa8c16;
  color: #fa8c16;
}

.nav-btn {
  background: var(--bg-hover);
  color: var(--text-secondary);
  border: 1px solid var(--border-light);
  padding: 10px 20px;
  border-radius: var(--radius-small);
  cursor: pointer;
  transition: all 0.2s ease;
}

.nav-btn:hover {
  background: var(--border-light);
}

@media (max-width: 768px) {
  .article-detail-page {
    padding: 12px;
  }

  .article-title {
    font-size: 1.5rem;
  }

  .article-meta {
    flex-direction: column;
    gap: 12px;
  }

  .meta-secondary {
    width: 100%;
  }

  .article-sidebar {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .action-buttons {
    flex-wrap: wrap;
  }

  .article-footer {
    flex-direction: column;
    gap: 12px;
  }

  .action-btn {
    width: 100%;
    justify-content: center;
  }
}

/* Markdown 内容样式 */
.content-body :deep(h1),
.content-body :deep(h2),
.content-body :deep(h3),
.content-body :deep(h4),
.content-body :deep(h5),
.content-body :deep(h6) {
  margin-top: 24px;
  margin-bottom: 16px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--text-primary);
}

.content-body :deep(h1) { font-size: 1.75em; border-bottom: 1px solid var(--border-light); padding-bottom: 0.3em; }
.content-body :deep(h2) { font-size: 1.5em; border-bottom: 1px solid var(--border-light); padding-bottom: 0.3em; }
.content-body :deep(h3) { font-size: 1.25em; }

.content-body :deep(code) {
  padding: 0.2em 0.4em;
  margin: 0;
  font-size: 0.85em;
  background-color: var(--bg-hover);
  border-radius: var(--radius-small);
  font-family: 'Consolas', 'Monaco', monospace;
}

.content-body :deep(pre) {
  padding: 16px;
  overflow: auto;
  font-size: 0.85em;
  line-height: 1.45;
  background-color: var(--bg-hover);
  border-radius: var(--radius-small);
  border: 1px solid var(--border-light);
}

.content-body :deep(pre code) {
  display: inline;
  padding: 0;
  background-color: transparent;
  border: 0;
}

.content-body :deep(blockquote) {
  padding: 0 1em;
  color: var(--text-secondary);
  border-left: 4px solid var(--border-light);
  margin: 16px 0;
}

.content-body :deep(ul),
.content-body :deep(ol) {
  padding-left: 2em;
  margin: 16px 0;
}

.content-body :deep(a) {
  color: var(--zhihu-blue);
  text-decoration: none;
}

.content-body :deep(a):hover {
  text-decoration: underline;
}

.content-body :deep(table) {
  border-spacing: 0;
  border-collapse: collapse;
  margin: 16px 0;
  width: 100%;
  display: block;
  overflow-x: auto;
}

.content-body :deep(table th),
.content-body :deep(table td) {
  padding: 10px 14px;
  border: 1px solid var(--border-light);
}

.content-body :deep(table tr:nth-child(even)) {
  background-color: var(--bg-hover);
}

.content-body :deep(hr) {
  height: 1px;
  padding: 0;
  margin: 24px 0;
  background-color: var(--border-light);
  border: 0;
}
</style>