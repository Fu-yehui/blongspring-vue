<script setup lang="ts">
import { computed, watch,ref } from 'vue'

interface Props {
  total: number
  pageNum?: number
  pageSize?: number
  pageSizes?: number[]
  showTotal?: boolean
  showQuickJumper?: boolean
  showSizeChanger?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  total: 0,
  pageNum: 1,
  pageSize: 10,
  pageSizes: () => [10, 20, 50, 100],
  showTotal: true,
  showQuickJumper: false,
  showSizeChanger: true
})

const emit = defineEmits<{
  'page-change': [pageNum: number]
  'size-change': [pageSize: number]
  'update:pageNum': [pageNum: number]
  'update:pageSize': [pageSize: number]
}>()

// 本地状态
const currentPage = computed({
  get: () => props.pageNum,
  set: (value) => {
    emit('update:pageNum', value)
    emit('page-change', value)
  }
})

const currentPageSize = computed({
  get: () => props.pageSize,
  set: (value) => {
    emit('update:pageSize', value)
    emit('size-change', value)
    // 重置为第一页
    emit('update:pageNum', 1)
    emit('page-change', 1)
  }
})

// 计算总页数
const totalPages = computed(() => {
  return Math.ceil(props.total / currentPageSize.value) || 1
})

// 计算显示的页码列表
const visiblePages = computed(() => {
  const pages: number[] = []
  const maxVisible = 7
  let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2))
  let end = Math.min(totalPages.value, start + maxVisible - 1)
  
  if (end - start < maxVisible - 1) {
    start = Math.max(1, end - maxVisible + 1)
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// 上一页
const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

// 下一页
const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

// 跳转到第一页
const firstPage = () => {
  currentPage.value = 1
}

// 跳转到最后一页
const lastPage = () => {
  currentPage.value = totalPages.value
}

// 跳转页码输入
const jumpPageInput = ref<string>('')
const jumpToPage = () => {
  const page = parseInt(jumpPageInput.value)
  if (!isNaN(page) && page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    jumpPageInput.value = ''
  } else {
    alert('请输入有效的页码')
  }
}

const handleJumpKeyup = (event: KeyboardEvent) => {
  if (event.key === 'Enter') {
    jumpToPage()
  }
}

// 监听total变化，确保当前页不超过总页数
watch(() => props.total, () => {
  if (currentPage.value > totalPages.value && totalPages.value > 0) {
    currentPage.value = totalPages.value
  }
})
</script>

<template>
  <div class="pagination" v-if="total > 0">
    <!-- 总数显示 -->
    <div v-if="showTotal" class="pagination-total">
      共 <span class="total-number">{{ total }}</span> 条
    </div>

    <!-- 分页按钮区域 -->
    <div class="pagination-buttons">
      <!-- 首页按钮 -->
      <button 
        class="pagination-btn pagination-btn-icon"
        @click="firstPage"
        :disabled="currentPage === 1"
        title="首页"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="11 17 6 12 11 7" />
          <polyline points="18 17 13 12 18 7" />
        </svg>
      </button>

      <!-- 上一页按钮 -->
      <button 
        class="pagination-btn pagination-btn-icon"
        @click="prevPage"
        :disabled="currentPage === 1"
        title="上一页"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      <!-- 页码列表 -->
      <button
        v-for="page in visiblePages"
        :key="page"
        class="pagination-btn pagination-btn-number"
        :class="{ active: currentPage === page }"
        @click="currentPage = page"
      >
        {{ page }}
      </button>

      <!-- 下一页按钮 -->
      <button 
        class="pagination-btn pagination-btn-icon"
        @click="nextPage"
        :disabled="currentPage === totalPages"
        title="下一页"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      <!-- 末页按钮 -->
      <button 
        class="pagination-btn pagination-btn-icon"
        @click="lastPage"
        :disabled="currentPage === totalPages"
        title="末页"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="13 17 18 12 13 7" />
          <polyline points="6 17 11 12 6 7" />
        </svg>
      </button>
    </div>

    <!-- 每页条数选择器 -->
    <div v-if="showSizeChanger" class="pagination-size">
      <select 
        v-model="currentPageSize"
        class="pagination-select"
      >
        <option 
          v-for="size in pageSizes" 
          :key="size"
          :value="size"
        >
          {{ size }}条/页
        </option>
      </select>
    </div>

    <!-- 快速跳转 -->
    <div v-if="showQuickJumper" class="pagination-jumper">
      <span>跳至</span>
      <input 
        type="number" 
        v-model="jumpPageInput"
        @keyup.enter="jumpToPage"
        class="pagination-input"
        min="1"
        :max="totalPages"
      />
      <span>页</span>
      <button @click="jumpToPage" class="pagination-btn pagination-btn-jump">
        确定
      </button>
    </div>
  </div>
</template>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 16px 0;
  flex-wrap: wrap;
}

/* 总数显示 */
.pagination-total {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin-right: 8px;
}

.total-number {
  font-weight: 600;
  color: var(--zhihu-blue);
  font-size: 1rem;
}

/* 按钮区域 */
.pagination-buttons {
  display: flex;
  gap: 6px;
  align-items: center;
}

.pagination-btn {
  min-width: 32px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--border-normal);
  background-color: var(--bg-card);
  color: var(--text-secondary);
  border-radius: var(--radius-small);
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}

.pagination-btn:hover:not(:disabled) {
  color: var(--zhihu-blue);
  border-color: var(--zhihu-blue);
  background-color: var(--zhihu-blue-light);
}

.pagination-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  background-color: var(--bg-hover);
}

.pagination-btn-icon {
  padding: 0;
  width: 32px;
}

.pagination-btn-icon svg {
  width: 14px;
  height: 14px;
}

.pagination-btn-number.active {
  background-color: var(--zhihu-blue);
  color: white;
  border-color: var(--zhihu-blue);
}

.pagination-btn-number.active:hover {
  background-color: var(--zhihu-blue);
  border-color: var(--zhihu-blue);
}

/* 每页条数选择器 */
.pagination-size {
  margin-left: 8px;
}

.pagination-select {
  padding: 6px 10px;
  border: 1px solid var(--border-normal);
  border-radius: var(--radius-small);
  background-color: var(--bg-card);
  color: var(--text-secondary);
  font-size: 0.85rem;
  cursor: pointer;
  outline: none;
  transition: all 0.2s ease;
}

.pagination-select:hover {
  border-color: var(--zhihu-blue);
}

.pagination-select:focus {
  border-color: var(--zhihu-blue);
  box-shadow: 0 0 0 2px var(--zhihu-blue-light);
}

/* 快速跳转 */
.pagination-jumper {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.pagination-input {
  width: 50px;
  padding: 6px 8px;
  border: 1px solid var(--border-normal);
  border-radius: var(--radius-small);
  text-align: center;
  font-size: 0.85rem;
  outline: none;
  transition: all 0.2s ease;
}

.pagination-input:focus {
  border-color: var(--zhihu-blue);
  box-shadow: 0 0 0 2px var(--zhihu-blue-light);
}

.pagination-btn-jump {
  min-width: auto;
  padding: 6px 12px;
  background-color: var(--zhihu-blue);
  color: white;
  border: none;
}

.pagination-btn-jump:hover {
  background-color: var(--zhihu-blue-hover);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .pagination {
    gap: 12px;
    padding: 12px 0;
  }

  .pagination-total {
    order: 1;
    width: 100%;
    text-align: center;
    margin-bottom: 8px;
  }

  .pagination-buttons {
    order: 2;
    flex-wrap: wrap;
    justify-content: center;
  }

  .pagination-size {
    order: 3;
    margin-left: 0;
  }

  .pagination-jumper {
    order: 4;
    width: 100%;
    justify-content: center;
  }

  .pagination-btn {
    min-width: 28px;
    height: 28px;
    font-size: 0.8rem;
  }

  .pagination-btn-icon {
    width: 28px;
  }

  .pagination-btn-icon svg {
    width: 12px;
    height: 12px;
  }
}
</style>