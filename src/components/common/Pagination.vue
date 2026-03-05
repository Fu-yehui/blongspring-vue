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
  gap: 20px;
  padding: 20px 0;
  flex-wrap: wrap;
}

/* 总数显示 */
.pagination-total {
  font-size: 0.9rem;
  color: #606266;
  margin-right: 10px;
}

.total-number {
  font-weight: 600;
  color: #409eff;
  font-size: 1.1rem;
}

/* 按钮区域 */
.pagination-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
}

.pagination-btn {
  min-width: 36px;
  height: 36px;
  padding: 0 12px;
  border: 1px solid #dcdfe6;
  background-color: #ffffff;
  color: #606266;
  border-radius: 6px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}

.pagination-btn:hover:not(:disabled) {
  color: #409eff;
  border-color: #409eff;
  background-color: #ecf5ff;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: #f5f7fa;
}

.pagination-btn-icon {
  padding: 0;
  width: 36px;
}

.pagination-btn-icon svg {
  width: 16px;
  height: 16px;
}

.pagination-btn-number.active {
  background-color: #409eff;
  color: white;
  border-color: #409eff;
}

.pagination-btn-number.active:hover {
  background-color: #66b1ff;
  border-color: #66b1ff;
}

/* 每页条数选择器 */
.pagination-size {
  margin-left: 10px;
}

.pagination-select {
  padding: 6px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  background-color: #ffffff;
  color: #606266;
  font-size: 0.9rem;
  cursor: pointer;
  outline: none;
  transition: all 0.3s ease;
}

.pagination-select:hover {
  border-color: #409eff;
}

.pagination-select:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

/* 快速跳转 */
.pagination-jumper {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  color: #606266;
}

.pagination-input {
  width: 60px;
  padding: 6px 8px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  text-align: center;
  font-size: 0.9rem;
  outline: none;
  transition: all 0.3s ease;
}

.pagination-input:focus {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
}

.pagination-btn-jump {
  min-width: auto;
  padding: 6px 16px;
  background-color: #409eff;
  color: white;
  border: none;
}

.pagination-btn-jump:hover {
  background-color: #66b1ff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .pagination {
    gap: 15px;
    padding: 15px 0;
  }
  
  .pagination-total {
    order: 1;
    width: 100%;
    text-align: center;
    margin-bottom: 10px;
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
    min-width: 32px;
    height: 32px;
    font-size: 0.85rem;
  }
  
  .pagination-btn-icon {
    width: 32px;
  }
  
  .pagination-btn-icon svg {
    width: 14px;
    height: 14px;
  }
}

/* 动画效果 */
@keyframes buttonPop {
  0% {
    transform: scale(0.9);
  }
  50% {
    transform: scale(1.05);
  }
  100% {
    transform: scale(1);
  }
}

.pagination-btn {
  animation: buttonPop 0.2s ease-out;
}

.pagination-btn-number {
  animation-delay: calc(var(--btn-index, 0) * 0.05s);
}
</style>