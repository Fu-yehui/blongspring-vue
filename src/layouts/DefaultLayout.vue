<script setup>
import Header from '@/components/layout/Header.vue';
import Footer from '@/components/layout/Footer.vue';
import BackToTop from '@/components/common/BackToTop.vue';


</script>
<template>

    <div>
        <Header></Header>
        <!-- <router-view v-slot="component">
        <component :is="component"></component>
    </router-view> -->
        <router-view>
        </router-view>
        <Footer></Footer>
        <BackToTop :visible-height="300" :duration="800" />
    </div>
</template>