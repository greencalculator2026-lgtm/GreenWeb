<script setup>
import FrontendFooter from '~/components/frontend/FrontendFooter.vue';
import { ref, provide } from 'vue'

const scrollAreaRef = ref(null)
provide('scrollTarget', scrollAreaRef)

</script>

<template>
    <div id="top" class="mainLayout" ref="scrollAreaRef">
        <main>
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
</style>