<script setup>
import FrontendResultNavbar from '~/components/frontend/FrontendResultNavbar.vue';
import FrontendFooter from '~/components/frontend/FrontendFooter.vue';
import { ref, provide } from 'vue'

const scrollAreaRef = ref(null)
provide('scrollTarget', scrollAreaRef)

</script>

<template>
    <div id="top" class="mainLayout" ref="scrollAreaRef">
        <a href="#mainContent" class="skip-link">跳至主要內容</a>
        <FrontendResultNavbar />
        <main id="mainContent" tabindex="-1">
            <slot></slot>
        </main>
        <FrontendFooter />
    </div>
</template>

<style scoped lang="scss">
.mainLayout {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}

.skip-link {
    position: absolute;
    top: -48px;
    left: 120px;
    background: #2F334A;
    color: white;
    padding: 8px 16px;
    z-index: 1000;
    border-radius: 4px;
    text-decoration: none;
    transition: top 0.2s ease;
}

.skip-link:focus {
    top: 0;
}
</style>