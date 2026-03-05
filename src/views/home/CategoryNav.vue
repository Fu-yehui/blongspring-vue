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
    padding: 25px;
    background-color: #ffffff;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;
}

.category-nav:hover {
    box-shadow: 0 6px 25px rgba(0, 0, 0, 0.12);
}

.nav-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 2px solid #f0f2f5;
}

.category-title {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1.3rem;
    font-weight: 700;
    color: #2c3e50;
    margin: 0;
}

.title-icon {
    font-size: 1.5em;
}

.clear-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    background: linear-gradient(135deg, #f5f7fa 0%, #e8eaed 100%);
    border: 1px solid #e0e0e0;
    padding: 8px 14px;
    border-radius: 20px;
    color: #606266;
    cursor: pointer;
    font-size: 0.85rem;
    font-weight: 500;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.clear-btn:hover {
    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%);
    color: white;
    border-color: transparent;
    box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3);
    transform: translateY(-2px);
}

.clear-btn:active {
    transform: translateY(0);
}

.clear-icon {
    width: 16px;
    height: 16px;
    transition: transform 0.3s ease;
}

.clear-btn:hover .clear-icon {
    transform: rotate(180deg);
}

.clear-text {
    font-weight: 600;
}

.selected-info {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    background: linear-gradient(135deg, #e3f2fd 0%, #f0f7ff 100%);
    border-radius: 8px;
    margin-bottom: 20px;
    border-left: 4px solid #409eff;
    animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
    from {
        opacity: 0;
        transform: translateX(-10px);
    }
    to {
        opacity: 1;
        transform: translateX(0);
    }
}

.info-label {
    font-size: 0.9rem;
    color: #606266;
    font-weight: 500;
}

.category-tag {
    background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
    color: white;
    padding: 6px 16px;
    border-radius: 16px;
    font-size: 0.9rem;
    font-weight: 600;
    box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
    animation: pulse 2s infinite;
}

@keyframes pulse {
    0%, 100% {
        box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
    }
    50% {
        box-shadow: 0 2px 12px rgba(64, 158, 255, 0.5);
    }
}

.category-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.category-item {
    display: flex;
    align-items: center;
    cursor: pointer;
    padding: 14px 18px;
    border-radius: 10px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    user-select: none;
    background-color: #f8f9fa;
    position: relative;
    overflow: hidden;
}

.category-item::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    width: 4px;
    height: 100%;
    background: transparent;
    transition: all 0.3s ease;
}

.category-item:hover::before {
    background: linear-gradient(180deg, #409eff 0%, #66b1ff 100%);
}

.category-item:hover {
    background-color: #ecf5ff;
    transform: translateX(8px);
    box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
}

.category-item.active {
    background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
    color: white;
    box-shadow: 0 4px 15px rgba(64, 158, 255, 0.3);
}

.category-item.active::before {
    background: linear-gradient(180deg, #ffffff 0%, #f0f7ff 100%);
}

.category-radio {
    appearance: none;
    -webkit-appearance: none;
    width: 20px;
    height: 20px;
    border: 2px solid #dcdfe6;
    border-radius: 50%;
    margin-right: 14px;
    cursor: pointer;
    position: relative;
    outline: none;
    transition: all 0.3s ease;
    flex-shrink: 0;
}

.category-item:hover .category-radio {
    border-color: #409eff;
}

.category-item.active .category-radio {
    border-color: white;
    background-color: transparent;
}

.category-radio:checked {
    border-color: #409eff;
    background-color: #409eff;
    animation: checkBounce 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

@keyframes checkBounce {
    0% {
        transform: scale(0.8);
    }
    50% {
        transform: scale(1.2);
    }
    100% {
        transform: scale(1);
    }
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
    width: 8px;
    height: 8px;
    background-color: white;
    border-radius: 50%;
}

.category-item.active .category-radio:checked::after {
    background-color: #409eff;
}

.category-name {
    font-size: 0.95rem;
    color: #606266;
    transition: color 0.3s ease;
    font-weight: 500;
    flex: 1;
}

.category-item:hover .category-name {
    color: #409eff;
}

.category-item.active .category-name {
    color: white;
    font-weight: 600;
}

.check-icon {
    color: white;
    font-weight: bold;
    font-size: 1.1em;
    margin-left: auto;
    opacity: 0;
    transform: scale(0.5);
    transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.category-item.active .check-icon {
    opacity: 1;
    transform: scale(1);
}

.fade-enter-active,
.fade-leave-active {
    transition: all 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
    transform: scale(0.8);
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