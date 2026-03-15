<script setup>
import { getCategoryList } from '@/api/modules/category'
import { ref, onMounted, computed } from 'vue'

const categoryList = ref([])
const categoryId = defineModel()
const selectedCategoryName = computed(() => {
    if (!categoryId.value) return '全部'
    const category = categoryList.value.find(cat => cat.id === categoryId.value)
    return category ? category.name : '全部'
})

onMounted(async () => {
    try {
        const response = await getCategoryList()
        console.log('获取分类列表成功', response.data)
        categoryList.value = response.data || []
    } catch (error) {
        console.error('获取分类列表成功:', error)
    }
})
const clearSelection = () => {
    categoryId.value = null
}
</script>

<template>
    <div class="category-nav">
        <div class="nav-header">
            <h3 class="category-title">
                <span class="title-icon">📂</span>
                <span class="title-text">文章分类</span>
            </h3>
            <transition name="fade">
                <button v-if="categoryId" class="clear-btn" @click="clearSelection">
                    <svg class="clear-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="15" y1="9" x2="9" y2="15"></line>
                        <line x1="9" y1="9" x2="15" y2="15"></line>
                    </svg>
                    <span class="clear-text">清除选择</span>
                </button>
            </transition>
        </div>
        
        <div v-if="categoryId" class="selected-info">
            <span class="info-label">当前选择：</span>
            <span class="category-tag">{{ selectedCategoryName }}</span>
        </div>
        
        <div class="category-list">
            <label v-for="category in categoryList" :key="category.id" class="category-item"
                :class="{ active: categoryId === category.id }">
                <input type="radio" :value="category.id" v-model="categoryId" class="category-radio" />
                <span class="category-name">{{ category.name }}</span>
                <span v-if="categoryId === category.id" class="check-icon">✓</span>
            </label>
        </div>
    </div>
</template>

<style scoped>
.category-nav {
    padding: 20px;
    background-color: var(--bg-card);
    border-radius: var(--radius-medium);
    box-shadow: var(--shadow-card);
    border: 1px solid var(--border-light);
    transition: all 0.2s ease;
}

.category-nav:hover {
    box-shadow: var(--shadow-hover);
    border-color: var(--border-normal);
}

.nav-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--border-light);
}

.category-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 1rem;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
}

.title-icon {
    font-size: 1.4em;
}

.clear-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    background: var(--bg-hover);
    border: 1px solid var(--border-light);
    padding: 6px 12px;
    border-radius: var(--radius-small);
    color: var(--text-secondary);
    cursor: pointer;
    font-size: 0.8rem;
    font-weight: 500;
    transition: all 0.2s ease;
}

.clear-btn:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
    border-color: var(--border-normal);
}

.clear-icon {
    width: 14px;
    height: 14px;
    transition: transform 0.2s ease;
}

.clear-btn:hover .clear-icon {
    transform: rotate(90deg);
}

.clear-text {
    font-weight: 500;
}

.selected-info {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    background: var(--zhihu-blue-light);
    border-radius: var(--radius-small);
    margin-bottom: 16px;
    border-left: 3px solid var(--zhihu-blue);
    animation: slideIn 0.2s ease-out;
}

@keyframes slideIn {
    from {
        opacity: 0;
        transform: translateX(-8px);
    }
    to {
        opacity: 1;
        transform: translateX(0);
    }
}

.info-label {
    font-size: 0.85rem;
    color: var(--text-secondary);
    font-weight: 500;
}

.category-tag {
    background: var(--zhihu-blue);
    color: white;
    padding: 4px 12px;
    border-radius: 12px;
    font-size: 0.85rem;
    font-weight: 500;
}

.category-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.category-item {
    display: flex;
    align-items: center;
    cursor: pointer;
    padding: 12px 14px;
    border-radius: var(--radius-small);
    transition: all 0.2s ease;
    user-select: none;
    background-color: var(--bg-hover);
    position: relative;
    overflow: hidden;
}

.category-item::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    width: 3px;
    height: 100%;
    background: transparent;
    transition: all 0.2s ease;
}

.category-item:hover::before {
    background: var(--zhihu-blue);
}

.category-item:hover {
    background-color: var(--zhihu-blue-light);
    transform: translateX(4px);
}

.category-item.active {
    background: var(--zhihu-blue);
    color: white;
}

.category-item.active::before {
    background: white;
}

.category-radio {
    appearance: none;
    -webkit-appearance: none;
    width: 18px;
    height: 18px;
    border: 2px solid var(--border-normal);
    border-radius: 50%;
    margin-right: 12px;
    cursor: pointer;
    position: relative;
    outline: none;
    transition: all 0.2s ease;
    flex-shrink: 0;
}

.category-item:hover .category-radio {
    border-color: var(--zhihu-blue);
}

.category-item.active .category-radio {
    border-color: white;
    background-color: transparent;
}

.category-radio:checked {
    border-color: var(--zhihu-blue);
    background-color: var(--zhihu-blue);
}

.category-item.active .category-radio:checked {
    border-color: white;
    background-color: white;
}

.category-radio:checked::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 6px;
    height: 6px;
    background-color: white;
    border-radius: 50%;
}

.category-item.active .category-radio:checked::after {
    background-color: var(--zhihu-blue);
}

.category-name {
    font-size: 0.9rem;
    color: var(--text-secondary);
    transition: color 0.2s ease;
    font-weight: 500;
    flex: 1;
}

.category-item:hover .category-name {
    color: var(--zhihu-blue);
}

.category-item.active .category-name {
    color: white;
    font-weight: 600;
}

.check-icon {
    color: white;
    font-weight: bold;
    font-size: 1em;
    margin-left: auto;
    opacity: 0;
    transform: scale(0.5);
    transition: all 0.2s ease;
}

.category-item.active .check-icon {
    opacity: 1;
    transform: scale(1);
}

.fade-enter-active,
.fade-leave-active {
    transition: all 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
    transform: scale(0.9);
}

/* 响应式设计 */
@media (min-width: 768px) {
    .category-list {
        flex-direction: row;
        flex-wrap: wrap;
    }

    .category-item {
        flex: 0 0 auto;
    }
}
</style>