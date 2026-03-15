<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import type { SearchHistoryItem } from '@/api/modules/type'

interface Props {
    visible: boolean
    suggestions: string[]
    history: SearchHistoryItem[]
    isLoggedIn: boolean
    loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
    visible: false,
    suggestions: () => [],
    history: () => [],
    isLoggedIn: false,
    loading: false
})

const emit = defineEmits<{
    'select': [keyword: string]
    'clear-history': []
    'update:visible': [visible: boolean]
}>()

// 键盘导航
const activeIndex = ref(-1)

// 选择建议
const selectItem = (keyword: string) => {
    emit('select', keyword)
    emit('update:visible', false)
}

// 清空历史
const handleClearHistory = (e: Event) => {
    e.stopPropagation()
    emit('clear-history')
}

// 键盘事件处理
const handleKeydown = (e: KeyboardEvent) => {
    const totalItems = props.suggestions.length

    if (e.key === 'ArrowDown') {
        e.preventDefault()
        activeIndex.value = Math.min(activeIndex.value + 1, totalItems - 1)
    } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        activeIndex.value = Math.max(activeIndex.value - 1, -1)
    } else if (e.key === 'Enter' && activeIndex.value >= 0) {
        e.preventDefault()
        selectItem(props.suggestions[activeIndex.value])
    } else if (e.key === 'Escape') {
        emit('update:visible', false)
    }
}

// 点击外部关闭 - 使用 mousedown 避免与 click 冲突
const suggestionRef = ref<HTMLElement | null>(null)
let isMouseDownOnSuggestion = false

const handleMouseDown = (e: MouseEvent) => {
    if (suggestionRef.value && suggestionRef.value.contains(e.target as Node)) {
        isMouseDownOnSuggestion = true
    } else {
        isMouseDownOnSuggestion = false
    }
}

const handleClickOutside = (e: MouseEvent) => {
    // 如果点击的是建议框内部，不关闭
    if (isMouseDownOnSuggestion) {
        isMouseDownOnSuggestion = false
        return
    }

    // 检查是否点击了建议框
    if (suggestionRef.value && !suggestionRef.value.contains(e.target as Node)) {
        // 检查是否点击了搜索输入框（通过 class 判断）
        const target = e.target as HTMLElement
        if (target.classList.contains('search-input') || target.closest('.search-input-container')) {
            return // 点击搜索框不关闭
        }
        emit('update:visible', false)
    }
}

// 重置激活索引
watch(() => props.suggestions, () => {
    activeIndex.value = -1
})

onMounted(() => {
    // 使用 mousedown + click 组合来处理
    document.addEventListener('mousedown', handleMouseDown, true)
    document.addEventListener('click', handleClickOutside, true)
    document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
    document.removeEventListener('mousedown', handleMouseDown, true)
    document.removeEventListener('click', handleClickOutside, true)
    document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
    <div
        ref="suggestionRef"
        class="search-suggestion"
        v-if="visible"
        @keydown="handleKeydown"
        @click.stop
    >
        <!-- 加载状态 -->
        <div class="loading-state" v-if="loading">
            <span class="loading-text">搜索中...</span>
        </div>

        <template v-else>
            <!-- 搜索建议 -->
            <div class="suggestion-list" v-if="suggestions.length > 0">
                <div class="section-title">搜索建议</div>
                <div
                    v-for="(item, index) in suggestions"
                    :key="item"
                    :class="['suggestion-item', { active: activeIndex === index }]"
                    @mousedown.prevent
                    @click="selectItem(item)"
                >
                    <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.35-4.35" />
                    </svg>
                    <span class="suggestion-text">{{ item }}</span>
                </div>
            </div>

            <!-- 搜索历史 -->
            <div class="history-section" v-if="isLoggedIn && history.length > 0">
                <div class="section-header">
                    <span class="section-title">搜索历史</span>
                    <button class="clear-btn" @mousedown.prevent @click="handleClearHistory">清空</button>
                </div>
                <div class="history-tags">
                    <span
                        v-for="h in history"
                        :key="h.keyword + h.searchTime"
                        class="history-tag"
                        @mousedown.prevent
                        @click="selectItem(h.keyword)"
                    >
                        {{ h.keyword }}
                    </span>
                </div>
            </div>

            <!-- 无结果提示 -->
            <div class="no-result" v-if="suggestions.length === 0 && (history.length === 0 || !isLoggedIn)">
                <span class="no-result-text">输入关键词搜索文章</span>
            </div>
        </template>
    </div>
</template>

<style scoped>
.search-suggestion {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: var(--bg-card);
    border: 1px solid var(--border-normal);
    border-radius: var(--radius-medium);
    box-shadow: var(--shadow-card);
    z-index: 1000;
    max-height: 400px;
    overflow-y: auto;
    margin-top: 4px;
}

.loading-state {
    padding: 20px;
    text-align: center;
}

.loading-text {
    color: var(--text-secondary);
    font-size: 13px;
}

.section-title {
    padding: 8px 12px;
    font-size: 12px;
    color: var(--text-tertiary);
    background: var(--bg-page);
}

.section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 12px;
    background: var(--bg-page);
}

.clear-btn {
    background: none;
    border: none;
    color: var(--text-secondary);
    font-size: 12px;
    cursor: pointer;
    padding: 2px 8px;
    border-radius: var(--radius-small);
    transition: all 0.2s ease;
}

.clear-btn:hover {
    color: #ff4d4f;
    background: #fff2f0;
}

.suggestion-list {
    padding: 0;
}

.suggestion-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    cursor: pointer;
    transition: background-color 0.2s ease;
    user-select: none;
}

.suggestion-item:hover,
.suggestion-item.active {
    background-color: var(--bg-page);
}

.search-icon {
    width: 16px;
    height: 16px;
    color: var(--text-tertiary);
    flex-shrink: 0;
}

.suggestion-text {
    color: var(--text-primary);
    font-size: 13px;
}

.history-section {
    border-top: 1px solid var(--border-light);
}

.history-tags {
    padding: 12px;
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.history-tag {
    display: inline-block;
    padding: 4px 12px;
    background: var(--bg-page);
    border: 1px solid var(--border-light);
    border-radius: 16px;
    font-size: 12px;
    color: var(--text-secondary);
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
}

.history-tag:hover {
    background: var(--zhihu-blue-light);
    border-color: var(--zhihu-blue);
    color: var(--zhihu-blue);
}

.no-result {
    padding: 20px;
    text-align: center;
}

.no-result-text {
    color: var(--text-tertiary);
    font-size: 13px;
}
</style>