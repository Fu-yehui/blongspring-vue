<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getArticleDetail, articleLike, articleCancelLiked,getDynamicData, articleIsLiked ,getArticleViewCount,toggleLike} from '@/api/modules/article'
import type { ArticleDetail } from '@/api/modules/type'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import CommentItem from '@/components/business/CommentItem.vue'
import { marked } from 'marked'
import { useUserInfoStore } from '@/stores/userinfo'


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
const handleLike = async () => {
  console.log('toggle like')
  if (!userinfo || !userinfo.isLoggedIn ||!userinfo.isTokenValid) {
    error.value = '请先登录'
    return
  }
  try {
    const params = {articleId: props.id,isLiked: isLiked.value}
    const response = await toggleLike(params)
      if (response.code === 200) {
        console.log('点赞操作成功', response)
        isLiked.value = response.data?.isLiked
        likeCount.value = response.data?.likeCount
      } else if(response.code === 3003 || response.code === 3004){
        console.log('点赞操作失败', response.message)
      }else if(response.code === 429){
          console.log('点赞操作失败', response.message)
          alert(response.message)
      }
       
  } catch (err) {
    console.log('操作失败', err)
    // error.value = '操作失败，请稍后重试'
  }
}
// const handleLike = async () => {
//   console.log('处理点赞操作')
//   if (!userinfo || !userinfo.isLoggedIn) {
//     error.value = '请先登录'
//     return
//   }
//   try {
//     let response = null
//     if (isLiked.value) {
//       response = await articleCancelLiked(props.id)
//       if (response.code === 200) {
//         console.log('取消点赞成功', response)
//         isLiked.value = false
//         likeCount.value = response.data !== null ? response.data : likeCount.value - 1
//       } else {
//         console.log('取消点赞失败', response.message)

//       }
//     } else {
//       response = await articleLike(props.id)
//       if (response.code === 200) {
//         console.log('点赞成功', response)
//         isLiked.value = true
//         likeCount.value = response.data !== null ? response.data : likeCount.value + 1
//       } else {
//         console.log('点赞失败', response.message)
//       }
//     }
//   } catch (err) {
//     console.log('操作失败', err)
//     // error.value = '操作失败，请稍后重试'
//   }
// }
const handleDynamicData = async () => {
  console.log('获取浏览量/点赞数/评论数')
  try {
    const response = await getDynamicData(props.id)
    if (response.code === 200) {
      console.log('DynamicData获取成功', response)
      viewCount.value = response.data.viewCount
      likeCount.value = response.data.likeCount
      commentCount.value = response.data.commentCount
    } else {
      console.log('DynamicData获取失败', response.message)

    }
  } catch (err) {
    console.log('操作失败', err)
    // error.value = '操作失败，请稍后重试'
  }
}
// const handleCancelLiked = async () => {
//   console.log('进行取消点赞')
//   if (!userinfo || !userinfo.isLoggedIn) {
//     error.value = '请先登录'
//     return
//   }

//   try {
//     const response = await articleCancelLiked(props.id)
//     if (response.code === 200) {
//       console.log('取消点赞成功')
//       isLiked.value = false
//     } else {
//       console.log('取消点赞失败', response.message)

//     }
//   } catch (err) {
//     console.log('取消点赞失败', err)
//     // error.value = '操作失败，请稍后重试'
//   }
// }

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
      // viewCount.value = response.data?.viewCount || 0
      // likeCount.value = response.data?.likeCount || 0
      // commentCount.value = response.data?.commentCount || 0

      if (userinfo.isTokenValid()) {
        console.log('已登录，检查是否已点赞')
        const response = await articleIsLiked(articleId)
        if (response.code === 200) {
          isLiked.value = response.data
          console.log('查询点赞状态成功:', response.data)
        } else {
          console.log('查询点赞状态失败:', response)
          isLiked.value = false
        }
      }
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
          <div class="content-body markdown-preview" v-html="renderedContent"></div>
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
          </div>
        </div>
      </aside>

      <!-- 评论区域 -->
      <section class="comments-section">
        <h2>💬 评论区</h2>
        <div class="comments-container">
          <CommentItem v-for="comment in 5" :key="comment" :comment="{
            id: comment,
            content: `这是第${comment}条评论内容示例`,
            username: `用户${comment}`,
            avatar: '',
            createdTime: new Date().toISOString()
          }" />
          <div v-if="5 === 0" class="no-comments">
            <p>暂无评论，快来抢沙发吧！</p>
          </div>
        </div>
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
          <button class="action-btn collect-btn">
            ⭐ 收藏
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
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background-color: #f8f9fa;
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
  color: #666;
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

.back-btn {
  background: #3498db;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  cursor: pointer;
  margin-top: 16px;
  transition: background-color 0.3s;
}

.back-btn:hover {
  background: #2980b9;
}

.article-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.article-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 32px;
}

.header-content {
  max-width: 800px;
  margin: 0 auto;
}

.article-title {
  font-size: 2.5rem;
  font-weight: bold;
  margin: 0 0 24px 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.article-meta {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 24px;
  align-items: start;
}

.meta-primary .author-info {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
  font-size: 0.95rem;
}

.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  background: rgba(255, 255, 255, 0.2);
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  backdrop-filter: blur(10px);
}

.meta-secondary {
  text-align: right;
}

.status-info {
  margin-bottom: 16px;
}

.status-badge {
  background: #e74c3c;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: bold;
}

.status-badge.published {
  background: #27ae60;
}

.top-badge {
  background: #f39c12;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: bold;
  margin-left: 8px;
}

.article-stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.9rem;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.cover-image-container {
  text-align: center;
  padding: 32px;
  background: #f8f9fa;
}

.cover-image {
  max-width: 100%;
  max-height: 400px;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.article-summary {
  padding: 32px;
  background: #fff8e1;
  border-left: 4px solid #ffc107;
}

.article-summary h2 {
  color: #ff9800;
  margin-top: 0;
}

.summary-content {
  font-size: 1.1rem;
  line-height: 1.6;
  color: #555;
  margin: 0;
}

.article-content {
  padding: 32px;
  border-bottom: 1px solid #eee;
}

.article-content h2 {
  color: #333;
  margin-top: 0;
  padding-bottom: 16px;
  border-bottom: 2px solid #667eea;
}

.content-body {
  font-size: 1.1rem;
  line-height: 1.8;
  color: #444;
}

.content-body :deep(p) {
  margin-bottom: 16px;
}

.content-body :deep(img) {
  max-width: 100%;
  border-radius: 8px;
  margin: 16px 0;
}

.article-sidebar {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  padding: 32px;
  background: #f8f9fa;
}

.info-card,
.stats-card {
  background: white;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.info-card h3,
.stats-card h3 {
  margin-top: 0;
  color: #333;
  padding-bottom: 16px;
  border-bottom: 1px solid #eee;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 8px 0;
}

.label {
  font-weight: 500;
  color: #666;
}

.value {
  color: #333;
}

.category-tag {
  background: #e3f2fd;
  padding: 4px 12px;
  border-radius: 16px;
  color: #1976d2;
  font-weight: 500;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-box {
  text-align: center;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.stat-number {
  font-size: 1.8rem;
  font-weight: bold;
  color: #667eea;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 0.9rem;
  color: #666;
}

.comments-section {
  padding: 32px;
  background: white;
  border-top: 1px solid #eee;
}

.comments-section h2 {
  color: #333;
  margin-top: 0;
}

.comments-container {
  margin-top: 24px;
}

.no-comments {
  text-align: center;
  padding: 48px;
  color: #999;
}

.article-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 32px;
  background: white;
  border-top: 1px solid #eee;
}

.action-buttons {
  display: flex;
  gap: 16px;
}

.action-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  gap: 8px;
  position: relative;
  overflow: hidden;
}

.action-btn::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
}

.action-btn:active::before {
  width: 200px;
  height: 200px;
}

.like-btn {
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(231, 76, 60, 0.3);
}

.like-btn:hover {
  background: linear-gradient(135deg, #c0392b 0%, #a93226 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(231, 76, 60, 0.4);
}

.like-btn.liked {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%);
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.4);
  animation: pulse 0.6s ease-in-out;
}

.like-btn.liked:hover {
  background: linear-gradient(135deg, #ee5a6f 0%, #dd4a5f 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 107, 107, 0.5);
}

@keyframes pulse {
  0% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.05);
  }

  100% {
    transform: scale(1);
  }
}

.like-icon {
  font-size: 1.2em;
  transition: transform 0.3s ease;
}

.like-btn:hover .like-icon {
  transform: scale(1.2) rotate(15deg);
}

.like-btn.liked .like-icon {
  animation: heartBeat 0.8s ease-in-out;
}

@keyframes heartBeat {

  0%,
  100% {
    transform: scale(1);
  }

  25% {
    transform: scale(1.3);
  }

  50% {
    transform: scale(0.9);
  }

  75% {
    transform: scale(1.1);
  }
}

.like-text {
  font-size: 0.95rem;
  font-weight: 600;
}

.like-count {
  background: rgba(255, 255, 255, 0.25);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 600;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.like-btn:hover .like-count {
  background: rgba(255, 255, 255, 0.35);
  transform: scale(1.05);
}

.share-btn {
  background: #3498db;
  color: white;
}

.share-btn:hover {
  background: #2980b9;
  transform: translateY(-2px);
}

.collect-btn {
  background: #f39c12;
  color: white;
}

.collect-btn:hover {
  background: #d35400;
  transform: translateY(-2px);
}

.nav-btn {
  background: #95a5a6;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.nav-btn:hover {
  background: #7f8c8d;
}

@media (max-width: 768px) {
  .article-detail-page {
    padding: 12px;
  }

  .article-title {
    font-size: 1.8rem;
  }

  .article-meta {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .meta-secondary {
    text-align: left;
  }

  .article-sidebar {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    flex-wrap: wrap;
  }

  .article-footer {
    flex-direction: column;
    gap: 16px;
  }
}

.content-body {
  font-size: 1.1rem;
  line-height: 1.8;
  color: #444;
  max-width: 100%;
  overflow-wrap: break-word;
}

.markdown-preview :deep(h1),
.markdown-preview :deep(h2),
.markdown-preview :deep(h3),
.markdown-preview :deep(h4),
.markdown-preview :deep(h5),
.markdown-preview :deep(h6) {
  margin-top: 24px;
  margin-bottom: 16px;
  font-weight: 600;
  line-height: 1.25;
  color: #333;
}

.markdown-preview :deep(h1) {
  font-size: 2em;
  border-bottom: 1px solid #eaecef;
  padding-bottom: 0.3em;
}

.markdown-preview :deep(h2) {
  font-size: 1.5em;
  border-bottom: 1px solid #eaecef;
  padding-bottom: 0.3em;
}

.markdown-preview :deep(h3) {
  font-size: 1.25em;
}

.markdown-preview :deep(p) {
  margin-bottom: 16px;
  text-align: justify;
}

.markdown-preview :deep(code) {
  padding: 0.2em 0.4em;
  margin: 0;
  font-size: 85%;
  background-color: rgba(27, 31, 35, 0.05);
  border-radius: 3px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
}

.markdown-preview :deep(pre) {
  padding: 16px;
  overflow: auto;
  font-size: 85%;
  line-height: 1.45;
  background-color: #f6f8fa;
  border-radius: 3px;
  border: 1px solid #e1e1e1;
}

.markdown-preview :deep(pre code) {
  display: inline;
  max-width: auto;
  padding: 0;
  margin: 0;
  overflow: visible;
  line-height: inherit;
  word-wrap: normal;
  background-color: transparent;
  border: 0;
}

.markdown-preview :deep(blockquote) {
  padding: 0 1em;
  color: #6a737d;
  border-left: 0.25em solid #dfe2e5;
  margin: 0 0 16px 0;
}

.markdown-preview :deep(ul),
.markdown-preview :deep(ol) {
  padding-left: 2em;
  margin-top: 0;
  margin-bottom: 16px;
}

.markdown-preview :deep(a) {
  color: #409eff;
  text-decoration: none;
}

.markdown-preview :deep(a):hover {
  text-decoration: underline;
}

.markdown-preview :deep(img) {
  max-width: 100%;
  border-radius: 8px;
  margin: 16px 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.markdown-preview :deep(table) {
  border-spacing: 0;
  border-collapse: collapse;
  margin-top: 0;
  margin-bottom: 16px;
  width: 100%;
  overflow-x: auto;
  display: block;
}

.markdown-preview :deep(table th),
.markdown-preview :deep(table td) {
  padding: 6px 13px;
  border: 1px solid #dfe2e5;
}

.markdown-preview :deep(table tr) {
  background-color: #fff;
}

.markdown-preview :deep(table tr:nth-child(2n)) {
  background-color: #f6f8fa;
}

.markdown-preview :deep(hr) {
  height: 0.25em;
  padding: 0;
  margin: 24px 0;
  background-color: #e1e1e1;
  border: 0;
}
</style>