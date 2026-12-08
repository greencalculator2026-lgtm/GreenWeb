<script setup>
import FrontendIndexNavbar from '~/components/frontend/FrontendIndexNavbar.vue';
import FrontendFooter from '~/components/frontend/FrontendFooter.vue';
import { ref, provide } from 'vue'

const scrollAreaRef = ref(null)
provide('scrollTarget', scrollAreaRef)

import { useScrollState } from '~/composables/useScrollState';
import { ArrowUpFromLine } from 'lucide-vue-next';

const { isScrolled } = useScrollState()

</script>

<template>
    <div id="top" class="mainLayout" ref="scrollAreaRef">
        <a href="#mainContent" class="skip-link" aria-label="跳至主要內容" tabindex="0">跳至主要內容</a>
        <FrontendIndexNavbar />
        <main id="mainContent" class="h-100" tabindex="-1">
            <slot></slot>
        </main>
        <FrontendFooter />

        <Transition name="fade">
            <a v-if="isScrolled" href="#top" class="back-to-top" aria-label="回到頁面頂部" tabindex="0">
                <ArrowUpFromLine />
            </a>
            <!-- 改為使用<a>，鍵盤tabbing操控觸發後，鍵盤焦點會就能focus到頂部項目 -->
            <!-- <NuxtLink v-if="isScrolled" to="#top" class="back-to-top" aria-label="回到頁面頂部" tabindex="0">
                <ArrowUpFromLine />
            </NuxtLink> -->
        </Transition>
    </div>

    <div class="bgWrapper">
        <NuxtImg src="/images/BG01.jpg" alt="首頁背景圖" format="webp" class="bgImage" aria-hidden="true" />
        <div class="bgOverlay"></div>
    </div>
</template>

<style scoped lang="scss">
.mainLayout {
    position: relative;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}

.skip-link {
    position: absolute;
    top: -48px;
    left: 120px;
    background: #fdfdfd;
    color: #212529;
    padding: 8px 16px;
    z-index: 1000;
    border-radius: 4px;
    text-decoration: none;
    transition: top 0.2s ease;
}

.skip-link:focus {
    top: 0;
}

.back-to-top {
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    z-index: 1050;

    background-color: #6DD29C;
    box-shadow: 1px 2px 3px #212529;
    border-radius: 50%;
    padding: 10px;

    transition: all 0.3s ease-in-out;
}

.bgWrapper {
    position: fixed;
    inset: 0;
    z-index: -10;
}

.bgImage {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;

    -webkit-user-drag: none;
    user-select: none;
    pointer-events: none;
}

.bgOverlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(#14142eda, #14142eda);
    z-index: 1;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
    transform: translateY(20px);
    /* 往下移動 20px，再浮上來 */
}

.fade-enter-to,
.fade-leave-from {
    opacity: 1;
    transform: translateY(0);
}
</style>