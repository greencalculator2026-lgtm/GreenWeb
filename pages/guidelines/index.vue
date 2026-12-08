<script setup>
useHead({
    title: '網頁碳排放計算器｜網際網路永續設計指引項目',
});

definePageMeta({
    layout: 'public'
})

import GuidelinesPage from '~/components/frontend/guidelines/GuidelinesPage.vue';

</script>

<template>
    <section id="guidelines" class="section styleLight">
        <GuidelinesPage />
    </section>
</template>

<style scoped lang="scss">
.section {
    width: 100%;
    height: auto;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 2rem;
    padding-bottom: 5rem;
}

.styleLight {
    background-color: #fdfdfd;
}
</style>