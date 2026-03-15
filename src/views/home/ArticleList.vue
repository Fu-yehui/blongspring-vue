<script setup lang="ts">
import ArticlePreviewCard from '@/components/business/ArticlePreviewCard.vue'
import { useRouter } from 'vue-router'
import type { ArticlePreview } from '@/api/modules/type'

interface Props {
    articlePreviewList: ArticlePreview[]
    useHighlight?: boolean
}

const props = withDefaults(defineProps<Props>(), {
    articlePreviewList: () => [],
    useHighlight: false
})

const router = useRouter()

const detail = (id: number) => {
    router.push({
        path: '/article/' + id
    })
}
</script>

<template>
    <div class="article-list">
        <ArticlePreviewCard
            v-for="item in articlePreviewList"
            :key="item.id"
            :articlePreviewItem="item"
            :useHighlight="useHighlight"
            @click="detail(item.id)"
        />
    </div>
</template>

<style scoped>
.article-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
}
</style>