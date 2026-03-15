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
    padding: 20px;
    background-color: var(--bg-card);
    border-radius: var(--radius-medium);
    box-shadow: var(--shadow-card);
    border: 1px solid var(--border-light);
}

.tag-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--border-light);
}

.tag-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
}

.clear-btn {
    background: none;
    border: 1px solid var(--border-normal);
    padding: 6px 12px;
    border-radius: var(--radius-small);
    color: var(--text-secondary);
    cursor: pointer;
    font-size: 12px;
    transition: all 0.2s ease;
}

.clear-btn:hover {
    background-color: var(--zhihu-blue);
    color: white;
    border-color: var(--zhihu-blue);
}

.tags-container {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}

.tag-item {
    display: inline-flex;
    align-items: center;
    cursor: pointer;
    padding: 6px 14px;
    background-color: var(--bg-page);
    border-radius: 16px;
    transition: all 0.2s ease;
    user-select: none;
    position: relative;
    overflow: hidden;
    border: 1px solid var(--border-light);
}

.tag-item:hover {
    background-color: var(--zhihu-blue-light);
    transform: translateY(-1px);
    border-color: var(--zhihu-blue);
}

.tag-item.selected {
    background-color: var(--zhihu-blue);
    color: white;
    border-color: var(--zhihu-blue);
}

.tag-item.hot {
    background: var(--zhihu-blue);
    color: white;
    border-color: var(--zhihu-blue);
}

.tag-item.hot:hover {
    background: var(--zhihu-blue-hover);
    border-color: var(--zhihu-blue-hover);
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
    font-size: 13px;
    font-weight: 500;
    color: var(--text-secondary);
    transition: color 0.2s ease;
}

.tag-item:hover .tag-name {
    color: var(--zhihu-blue);
}

.tag-item.selected .tag-name {
    color: white;
}

.tag-item.hot .tag-name {
    color: white;
}

.tag-count {
    font-size: 11px;
    background-color: var(--border-normal);
    padding: 2px 6px;
    border-radius: 8px;
    color: var(--text-tertiary);
    transition: all 0.2s ease;
}

.tag-item:hover .tag-count {
    background-color: var(--zhihu-blue);
    color: white;
}

.tag-item.selected .tag-count {
    background-color: rgba(255, 255, 255, 0.25);
    color: white;
}

.tag-item.hot .tag-count {
    background-color: rgba(255, 255, 255, 0.25);
    color: white;
}

.no-tags {
    width: 100%;
    text-align: center;
    padding: 24px;
    color: var(--text-tertiary);
    font-size: 13px;
}

/* 动画效果 */
@keyframes popIn {
    from {
        opacity: 0;
        transform: scale(0.85);
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}

.tag-item {
    animation: popIn 0.2s ease-out;
}

.tag-item:nth-child(1) {
    animation-delay: 0.03s;
}

.tag-item:nth-child(2) {
    animation-delay: 0.06s;
}

.tag-item:nth-child(3) {
    animation-delay: 0.09s;
}

.tag-item:nth-child(4) {
    animation-delay: 0.12s;
}

.tag-item:nth-child(5) {
    animation-delay: 0.15s;
}

/* 响应式设计 */
@media (max-width: 768px) {
    .tag-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
    }

    .clear-btn {
        align-self: flex-end;
    }
}
</style>