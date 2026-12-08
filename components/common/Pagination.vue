<script setup>
import { ArrowLeft, ArrowRight } from 'lucide-vue-next';
import { ref, computed } from "vue";

const props = defineProps({
    currentPage: Number,
    totalPages: Number
})

const emit = defineEmits(['change-page'])

const errorMsg = ref('')

//分頁切換
function changePage(page) {
    if (page >= 1 && page <= props.totalPages) {
        emit('change-page', page)
        errorMsg.value = ''
    }
}

//分頁切換輸入框
const inputPage = ref('')
function goToInputPage() {
    const pageNum = parseInt(inputPage.value, 10)
    if (isNaN(pageNum) || pageNum < 1 || pageNum > props.totalPages) {
        errorMsg.value = `請輸入 1 到 ${props.totalPages} 的數字`
        return
    }
    changePage(pageNum)
    inputPage.value = ''
}

//限制分頁數量
const maxVisiblePages = 3
const visiblePages = computed(() => {
    const pages = []
    const half = Math.floor(maxVisiblePages / 2)
    let start = Math.max(1, props.currentPage - half)
    let end = Math.min(props.totalPages, start + maxVisiblePages - 1)

    // 修正 start 如果到最尾端時可能顯示不滿 maxVisiblePages
    if (end - start + 1 < maxVisiblePages) {
        start = Math.max(1, end - maxVisiblePages + 1)
    }
    for (let i = start; i <= end; i++) {
        pages.push(i)
    }
    return pages
})

</script>

<template>
    <nav class="custom-pagination" aria-label="頁碼導覽">
        <ul>
            <li :class="{ disabled: props.currentPage === 1 }">
                <button @click="changePage(props.currentPage - 1)" aria-label="上一頁">
                    <ArrowLeft size="1.2rem" />
                </button>
            </li>

            <li v-if="visiblePages[0] > 1">
                <button @click="changePage(1)" aria-label="第1頁">1</button>
            </li>
            <li v-if="visiblePages[0] > 2">
                <span class="dots">…</span>
            </li>

            <li v-for="page in visiblePages" :key="page">
                <button :class="{ active: page === props.currentPage }" @click="changePage(page)"
                    :aria-label="`第${page}頁`">
                    {{ page }}
                </button>
            </li>

            <li v-if="props.totalPages > maxVisiblePages">
                <input v-model="inputPage" type="number" :max="props.totalPages" :min="1" placeholder="跳頁"
                    aria-label="輸入頁碼以跳轉" @keyup.enter="goToInputPage" class="page-input" />
            </li>

            <li :class="{ disabled: props.currentPage === props.totalPages }">
                <button @click="changePage(props.currentPage + 1)" aria-label="下一頁">
                    <ArrowRight size="1.2rem" />
                </button>
            </li>
        </ul>

        <p v-if="errorMsg" class="error" aria-live="polite">{{ errorMsg }}</p>
    </nav>
</template>

<style scoped lang="scss">
$main-color: #3D435F;
$border-color: #ddd;
$border-radius: 6px;

.custom-pagination {
    display: flex;
    // justify-content: center;
    flex-direction: column;
    align-items: center;
    padding: 1rem 0;

    ul {
        list-style: none;
        display: flex;
        gap: 0.5rem;
        padding: 0;
        margin: 0;
        flex-wrap: wrap;
        align-items: center;
    }

    button {
        display: block;
        padding: 0.5rem 1rem;
        text-decoration: none;
        color: $main-color;
        border: 1px solid $border-color;
        border-radius: $border-radius;
        box-shadow: 0px 2px 2px #7489be;
        font-size: 1rem;
        font-weight: 600;
        transition: all 0.2s ease-in-out;

        &:hover {
            background-color: #4C5D87;
            color: white;
            border-color: #4C5D87;
        }

        &.active {
            background-color: $main-color;
            color: white;
            border-color: $main-color;
        }
    }

    .dots {
        padding: 0 0.3rem;
        color: gray;
    }

    .page-input {
        width: 5rem;
        height: 100%;
        padding: 0.5rem;
        border: 1px solid $border-color;
        border-radius: $border-radius;
        font-size: 1.2rem;
        text-align: center;

        &:focus {
            outline: none;
            border-color: $main-color;
            box-shadow: 0 0 0 2px rgba(35, 83, 130, 0.3);
        }
    }

    .error {
        color: red;
        margin-top: 1rem;
        font-size: 1.2rem;
    }
}
</style>