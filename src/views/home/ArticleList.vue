<script setup>
import ArticlePreviewCard from '@/components/business/ArticlePreviewCard.vue';
import { useRouter } from 'vue-router';
const props  =defineProps({
    articlePreviewList: []
})
const router  = useRouter();
const detail = (id) => {
    router.push({
        path: '/article/'+id,
        params: {articleId: id}
    })
}
</script>
<template>
    <div>
        <article-preview-card v-for="item in articlePreviewList" :key="item.id"  :articlePreviewItem="item" 
        @click="detail(item.id)"
        />
    </div>
</template>