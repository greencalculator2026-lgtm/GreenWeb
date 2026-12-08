<script setup>

</script>

<template>
    <div class="loading-wrapper">
        <div class="spinner"></div>
    </div>
</template>

<style scoped>
.loading-wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 150px;
}

/* 圓形轉圈 Loading */
.spinner {
    width: 50px;
    height: 50px;
    border: 6px solid #f3f3f3;
    /* 背景圈 */
    border-top: 6px solid #3498db;
    /* 前景圈 */
    border-radius: 50%;
    animation: spin 1s linear infinite;
}

/* 旋轉動畫 */
@keyframes spin {
    0% {
        transform: rotate(0deg);
    }

    100% {
        transform: rotate(360deg);
    }
}
</style>
