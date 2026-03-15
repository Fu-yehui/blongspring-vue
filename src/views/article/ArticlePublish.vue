<script setup>
import CategoryNav from '../home/CategoryNav.vue';
import TagCloud from '../home/TagCloud.vue';
import MarkdownEditor from '@/components/common/MarkdownEditor.vue';
import LoadingSpinner from '@/components/common/LoadingSpinner.vue';
import { ref, watch } from 'vue';
import { onBeforeRouteLeave } from 'vue-router';
import { publishArticle } from '@/api/modules';
import { useRouter } from 'vue-router';
import { useUserInfoStore } from '@/stores/userinfo';

const categoryId = ref(null);
const tagIds = ref([]);
const hasUnsavedChanges = ref(false);
const title = ref('');
const content = ref('');
const summary = ref('');
const coverImage = ref('');
const loading = ref(false);
const errorMsg = ref('');
const isSuccess = ref(false); // ✅ 添加缺失的变量
const router = useRouter();
const userInfoStore = useUserInfoStore();
const errorMsgObject = ref({
  title: '',
  summary: '',
  content: '',
  coverImage: '',
  category: '',
  tag: ''
})

// 组件内守卫
onBeforeRouteLeave((to, from, next) => {
  if (hasUnsavedChanges.value) {
    const answer = window.confirm('您有未保存的更改，确定要离开吗？')
    next(answer)
  } else {
    next()
  }
})

// 监听内容变化，设置 unsavedChanges
watch([title, content, summary, categoryId, tagIds], () => {
  hasUnsavedChanges.value = true;
  
}, { deep: true });

const validateParams = () => {
  errorMsgObject.value = {
    title: '',
    summary: '',
    content: '',
    coverImage: '',
    category: '',
    tag: ''
  }
  
  let isValid = true;
  
  // 验证标题
  if (!title.value.trim()) {
    errorMsgObject.value.title = '标题不能为空'
    isValid = false
  } else if (title.value.length < 5 || title.value.length > 50) {
    errorMsgObject.value.title = '标题长度在 5 到 50 之间'
    isValid = false
  }
  
  // 验证摘要
  // if (!summary.value.trim()) {
  //   errorMsgObject.value.summary = '摘要不能为空'
  //   isValid = false
  // } else if (summary.value.length < 10 || summary.value.length > 200) {
  //   errorMsgObject.value.summary = '摘要长度在 10 到 200 之间'
  //   isValid = false
  // }
  
  // 验证分类
  if (categoryId.value === undefined || categoryId.value === null) {
    errorMsgObject.value.category = '请选择分类'
    isValid = false
  }
  
  // 验证内容
  if (!content.value.trim()) {
    errorMsgObject.value.content = '文章内容不能为空'
    isValid = false
  }
  
  return isValid;
}

const clearFieldError = (field) => {
  errorMsgObject.value[field] = null
}

watch(() => categoryId.value, (newValue) => {
  errorMsgObject.value.category = ''
})
watch(() => content.value, (newValue) => {
  errorMsgObject.value.content = ''
})

const handlePublish = async () => {
  loading.value = true
  errorMsg.value = ''
  
  const isValid = validateParams()
  if (!isValid) {
    loading.value = false
    return
  }
  
  const params = {
    title: title.value,
    contentMd: content.value,
    summary: summary.value,
    coverImage: coverImage.value,
    categoryId: categoryId.value,
    tagIds: tagIds.value,
    userId: userInfoStore.user.id,
    status: 1
  }
  console.log('publish article params: ', params)
  
  try {
    const response = await publishArticle(params)
    if (response.code === 200) {
      isSuccess.value = true
      hasUnsavedChanges.value = false
      setTimeout(() => {
        router.push('/')
      }, 3000)
    } else {
      errorMsg.value = response.message
    }
  } catch (error) {
    errorMsg.value = error.message || '发布失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

const handleSave = async () => {
  loading.value = true
  errorMsg.value = ''
  
  const isValid = validateParams()
  if (!isValid) {
    loading.value = false
    return
  }
  
  const params = {
    title: title.value,
    contentMd: content.value,
    summary: summary.value,
    coverImage: coverImage.value,
    categoryId: categoryId.value,
    tagIds: tagIds.value,
    userId: userInfoStore.user.id,
    status: 0
  }
  console.log('save article params: ', params)
  
  try {
    const response = await publishArticle(params)
    if (response.code === 200) {
      isSuccess.value = true
      hasUnsavedChanges.value = false
      setTimeout(() => {
        router.push('/')
      }, 3000)
    } else {
      errorMsg.value = response.message
    }
  } catch (error) {
    errorMsg.value = error.message || '保存失败，请稍后重试'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="publish-container">
    <!-- 加载中状态 -->
    <div v-if="loading" class="loading-container">
      <LoadingSpinner>
        <p>文章提交中...</p>
      </LoadingSpinner>
    </div>

    <!-- 成功状态 -->
    <div v-else-if="isSuccess" class="success-container">
      <div class="success-content">
        <div class="success-icon">✓</div>
        <h2>文章提交成功！</h2>
        <p>即将跳转到首页...</p>
      </div>
    </div>

    <form v-else class="publish-form" @submit.prevent>
      <!-- 全局错误提示 -->
      <div v-if="errorMsg" class="global-error">
        <span class="error-icon">⚠</span>
        <span>{{ errorMsg }}</span>
      </div>

      <!-- 标题 -->
      <div class="form-group">
        <label for="title" class="form-label">
          标题 <span class="required">*</span>
        </label>
        <input 
          id="title" 
          type="text" 
          v-model="title" 
          class="form-input"
          :class="{ 'input-error': errorMsgObject.title }" 
          placeholder="请输入文章标题（5-50 字）" 
          @input="clearFieldError('title')"
          autocomplete="off" 
        />
        <span v-if="errorMsgObject.title" class="error-message">
          {{ errorMsgObject.title }}
        </span>
      </div>

      <!-- 摘要 -->
      <div class="form-group">
        <label for="summary" class="form-label">
          摘要 <span class="required">*</span>
        </label>
        <textarea 
          id="summary" 
          v-model="summary" 
          class="form-input form-textarea"
          :class="{ 'input-error': errorMsgObject.summary }" 
          placeholder="请输入文章摘要（10-200 字）"
          @input="clearFieldError('summary')"
          rows="3"
        ></textarea>
        <span v-if="errorMsgObject.summary" class="error-message">
          {{ errorMsgObject.summary }}
        </span>
      </div>

      <!-- 分类 -->
      <div class="form-group">
        <label class="form-label">
          分类 <span class="required">*</span>
        </label>
        <CategoryNav v-model="categoryId" />
        <span v-if="errorMsgObject.category" class="error-message">
          {{ errorMsgObject.category }}
        </span>
      </div>

      <!-- 标签 -->
      <div class="form-group">
        <label class="form-label">
          标签
        </label>
        <TagCloud v-model="tagIds" />
        <span v-if="errorMsgObject.tag" class="error-message">
          {{ errorMsgObject.tag }}
        </span>
      </div>

      <!-- 内容编辑器 -->
      <div class="form-group">
        <label class="form-label">
          正文 <span class="required">*</span>
        </label>
        <MarkdownEditor v-model="content" />
        <span v-if="errorMsgObject.content" class="error-message">
          {{ errorMsgObject.content }}
        </span>
      </div>

      <!-- 提交按钮 -->
      <div class="form-actions">
        <button type="button" class="btn btn-save" :disabled="loading" @click="handleSave">
          💾 保存草稿
        </button>
        <button type="button" class="btn btn-publish" :disabled="loading" @click="handlePublish">
          🚀 立即发布
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.publish-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

.loading-container,
.success-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.success-content {
  text-align: center;
}

.success-icon {
  width: 60px;
  height: 60px;
  background: #52c41a;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  margin: 0 auto 16px;
  animation: scaleIn 0.3s ease-out;
}

@keyframes scaleIn {
  from {
    transform: scale(0);
  }
  to {
    transform: scale(1);
  }
}

.success-content h2 {
  color: #52c41a;
  font-size: 20px;
  margin-bottom: 8px;
}

.success-content p {
  color: var(--text-secondary);
  font-size: 14px;
}

.publish-form {
  background: var(--bg-card);
  padding: 24px;
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-card);
  border: 1px solid var(--border-light);
}

.global-error {
  background: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: var(--radius-small);
  padding: 10px 14px;
  color: #ff4d4f;
  font-size: 13px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.required {
  color: #ff4d4f;
  margin-left: 4px;
}

.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border-normal);
  border-radius: var(--radius-small);
  font-size: 14px;
  transition: all 0.2s;
  outline: none;
  box-sizing: border-box;
  color: var(--text-primary);
}

.form-input:focus {
  border-color: var(--zhihu-blue);
  box-shadow: 0 0 0 2px var(--zhihu-blue-light);
}

.form-input.input-error {
  border-color: #ff4d4f;
}

.form-input.input-error:focus {
  box-shadow: 0 0 0 2px rgba(255, 77, 79, 0.1);
}

.form-textarea {
  resize: vertical;
  min-height: 80px;
  font-family: inherit;
}

.error-message {
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #ff4d4f;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid var(--border-light);
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: var(--radius-small);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-save {
  background: var(--bg-hover);
  color: var(--text-primary);
  border: 1px solid var(--border-normal);
}

.btn-save:hover:not(:disabled) {
  background: var(--bg-hover);
  border-color: var(--border-normal);
}

.btn-publish {
  background: var(--zhihu-blue);
  color: white;
}

.btn-publish:hover:not(:disabled) {
  background: var(--zhihu-blue-hover);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .publish-container {
    padding: 10px;
  }
  
  .publish-form {
    padding: 20px;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
    justify-content: center;
  }
}
</style>