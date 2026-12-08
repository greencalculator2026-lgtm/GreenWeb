<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const x = ref(0)
const y = ref(0)

const updateMouse = (e) => {
    x.value = e.clientX
    y.value = e.clientY
}

onMounted(() => {
    window.addEventListener('mousemove', updateMouse)
})

onUnmounted(() => {
    window.removeEventListener('mousemove', updateMouse)
})
</script>

<template>
    <div class="spinner" :style="{ left: x + 'px', top: y + 'px' }"></div>
</template>

<style scoped>
.spinner {
    position: fixed;
    width: 45px;
    height: 45px;
    border: 12px solid #f3f3f3;
    border-top: 12px solid #3498db;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    pointer-events: none;
    /* 避免擋住滑鼠事件 */
    transform: translate(-50%, -50%);
    /* 讓中心點對準滑鼠 */
}

@keyframes spin {
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}
</style>
