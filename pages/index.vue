<script setup>
definePageMeta({
    layout: 'indexlayout'
})

import CarouselBlock from '~/components/frontend/home/CarouselBlock.vue';
import CarbonSearch from '~/components/frontend/home/CarbonSearch.vue';
import Service from '~/components/frontend/home/Service.vue';
import Guidelines from '~/components/frontend/home/Guidelines.vue';
import News from '~/components/frontend/home/News.vue';

</script>

<template>
    <section id="carouselBlock" class="section styleLight" aria-label="網站主題輪播區" aria-roledescription="carousel"
        aria-live="polite">
        <CarouselBlock />
    </section>

    <section id="carbonSearch" class="section styleLight pb-0 pt-5" aria-label="網頁碳排放檢測區"
        aria-roledescription="search form">
        <CarbonSearch />
    </section>

    <section id="service" class="section" style="padding-bottom: 0;" aria-label="相關淨零公共程式檢測工具區">
        <Service />
    </section>

    <section id="news" class="section styleLight" style="padding-bottom: 0px;" aria-label="本站資訊區">
        <News />
    </section>

    <section id="guidelines" class="section styleLight" style="padding-top: 60px;" aria-label="網際網路永續設計指引項目區">
        <Guidelines />
    </section>
</template>

<style scoped lang="scss">
.section {
    scroll-margin-top: 4.5rem;
    width: 100%;
    height: auto;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 2rem;
    padding-bottom: 5rem;

    @media screen and (min-width: 768px) {
        padding-top: 5rem;
    }
}

.styleLight {
    background-color: #fdfdfd;
}
</style>