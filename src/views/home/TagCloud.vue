<script setup>
import { getTagList } from '@/api/modules/tag'
import { ref, onMounted } from 'vue'

const tagList = ref([])
const tagIds = defineModel()
onMounted(async () => {
    try {
        const response = await getTagList()
        console.log('获取标签列表成功', response.data)
        tagList.value = response.data || []
    } catch (error) {
        console.error('获取标签列表失败:', error)
    }
})
const isTagSelected = ((tagId)=> tagIds.value.includes(tagId))
const clearSelection = (() => {
    tagIds.value = []
})
</script>
<template>
    <div class="tag-cloud">
        <div class="tag-header">
            <h3 class="tag-title">热门标签</h3>
            <button v-if="tagIds?.length > 0" class="clear-btn" @click="clearSelection">
                清除选择
            </button>
        </div>
        <div class="tags-container">
            <label v-for="tag in tagList" :key="tag.id" class="tag-item" :class="{
                selected: isTagSelected(tag.id),
                hot: tag.count && tag.count >= 10
            }">
                <input type="checkbox" :value="tag.id" v-model="tagIds" 
                    class="tag-checkbox" />
                <span class="tag-content">
                    <span class="tag-name">{{ tag.name }}</span>
                    <span v-if="tag.count" class="tag-count">{{ tag.count }}</span>
                </span>
            </label>

            <div v-if="tagList.length === 0" class="no-tags">
                暂无标签
            </div>
        </div>
    </div>
</template>

<style scoped>
.tag-cloud {
    padding: 25px;
    background-color: #ffffff;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.tag-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 10px;
    border-bottom: 2px solid #409eff;
}

.tag-title {
    font-size: 1.2rem;
    font-weight: 600;
    color: #2c3e50;
    margin: 0;
}

.clear-btn {
    background: none;
    border: 1px solid #e0e0e0;
    padding: 6px 12px;
    border-radius: 4px;
    color: #606266;
    cursor: pointer;
    font-size: 0.85rem;
    transition: all 0.3s ease;
}

.clear-btn:hover {
    background-color: #409eff;
    color: white;
    border-color: #409eff;
}

.tags-container {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.tag-item {
    display: inline-flex;
    align-items: center;
    cursor: pointer;
    padding: 8px 16px;
    background-color: #f8f9fa;
    border-radius: 20px;
    transition: all 0.3s ease;
    user-select: none;
    position: relative;
    overflow: hidden;
}

.tag-item:hover {
    background-color: #ecf5ff;
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(64, 158, 255, 0.2);
}

.tag-item.selected {
    background-color: #409eff;
    color: white;
}

.tag-item.hot {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
}

.tag-item.hot:hover {
    background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
}

.tag-checkbox {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
}

.tag-content {
    display: flex;
    align-items: center;
    gap: 8px;
}

.tag-name {
    font-size: 0.9rem;
    font-weight: 500;
    color: #606266;
    transition: color 0.3s ease;
}

.tag-item:hover .tag-name {
    color: #409eff;
}

.tag-item.selected .tag-name {
    color: white;
}

.tag-item.hot .tag-name {
    color: white;
}

.tag-count {
    font-size: 0.75rem;
    background-color: #e0e0e0;
    padding: 2px 6px;
    border-radius: 10px;
    color: #909399;
    transition: all 0.3s ease;
}

.tag-item:hover .tag-count {
    background-color: #409eff;
    color: white;
}

.tag-item.selected .tag-count {
    background-color: rgba(255, 255, 255, 0.3);
    color: white;
}

.tag-item.hot .tag-count {
    background-color: rgba(255, 255, 255, 0.3);
    color: white;
}

.no-tags {
    width: 100%;
    text-align: center;
    padding: 30px;
    color: #909399;
    font-size: 0.95rem;
}

/* 动画效果 */
@keyframes popIn {
    from {
        opacity: 0;
        transform: scale(0.8);
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}

.tag-item {
    animation: popIn 0.3s ease-out;
}

.tag-item:nth-child(1) {
    animation-delay: 0.05s;
}

.tag-item:nth-child(2) {
    animation-delay: 0.1s;
}

.tag-item:nth-child(3) {
    animation-delay: 0.15s;
}

.tag-item:nth-child(4) {
    animation-delay: 0.2s;
}

.tag-item:nth-child(5) {
    animation-delay: 0.25s;
}

/* 响应式设计 */
@media (max-width: 768px) {
    .tag-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
    }

    .clear-btn {
        align-self: flex-end;
    }
}
</style>