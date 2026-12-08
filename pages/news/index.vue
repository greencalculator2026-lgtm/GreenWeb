<script setup>
useHead({
    title: '網頁碳排放計算器｜本站資訊',
});

definePageMeta({
    layout: 'public'
})

import { ref, computed, watch, onMounted } from "vue";
import { useRuntimeConfig } from "#app";
import Pagination from "~/components/common/Pagination.vue";
import NewsSidebar from "~/components/frontend/news/NewsSidebar.vue";
import Loading from "~/components/common/Loading.vue";

const config = useRuntimeConfig();
const apiUrl = config.public.apiUrl; // 不含 /api
const apiBase = `${apiUrl}/api`;

const categories = ref([]);
const currentCategory = ref(null);   // null = 全部
const currentPage = ref(1);

const list = ref([]);
const meta = ref({ current_page: 1, per_page: 10, total: 0, last_page: 1, has_more: false });

const showingStart = computed(() => meta.value.total ? (currentPage.value - 1) * meta.value.per_page + 1 : 0);
const showingEnd = computed(() => Math.min(currentPage.value * meta.value.per_page, meta.value.total));
const totalPages = computed(() => meta.value.last_page || 1);

async function fetchCategories() {
    try {
        const res = await $fetch(`${apiBase}/gain-types`, { headers: { Accept: "application/json" } });
        categories.value = (res?.data ?? []).map(c => ({ ...c, id: String(c.id) }));

        if (categories.value.length > 0 && currentCategory.value === null) {
            currentCategory.value = categories.value[0].id
        }
    } catch { categories.value = []; }
}

async function fetchList() {
    try {
        const query = { page: currentPage.value };
        if (currentCategory.value != null) query.gain_type_id = currentCategory.value;
        const res = await $fetch(`${apiBase}/gains`, { headers: { Accept: "application/json" }, query });
        list.value = res?.data ?? [];
        meta.value = res?.meta ?? meta.value;
    } catch {
        list.value = [];
        meta.value = { current_page: 1, per_page: 10, total: 0, last_page: 1, has_more: false };
    }
}

function handleCategoryChange(categoryId) {
    currentCategory.value = String(categoryId);
    currentPage.value = 1;
}
function changePage(page) {
    if (page >= 1 && page <= totalPages.value) currentPage.value = page;
}

onMounted(async () => {
    await fetchCategories();
    await fetchList();
});

watch([currentCategory, currentPage], () => { fetchList(); });

</script>

<template>
    <div class="row container mainStyle mx-auto">
        <h1 class="text-center text-dark mb-5">本站資訊</h1>

        <nav class="col-md-3 p-0" aria-label="資訊分類導航" role="tablist">
            <template v-if="categories.length > 0">
                <NewsSidebar :categories="categories" :currentCategory="currentCategory"
                    @category-change="handleCategoryChange" />
            </template>

            <div class="w-100">
                <NuxtImg src="/images/newsImage.jpg" alt="本站資訊區裝飾圖" format="webp" sizes="153px md:20vw xl:240px"
                    class="imgSet d-md-block d-none" aria-hidden="true"></NuxtImg>
            </div>
        </nav>

        <ul class="col-md-8 newsList list-group text-start mx-auto">
            <p class="text-start fs-4 mb-4">
                目前顯示 {{ showingStart }} - {{ showingEnd }} 則資訊 共 {{ meta.total }} 則
            </p>

            <div v-if="list.length === 0" class="loading-area">
                <Loading />
            </div>
            <div v-else>
                <li v-for="news in list" :key="news.id">
                    <NuxtLink :to="`/news/${news.id}`"
                        class="list-group-item list-group-item-action list-group-item-style mb-4 px-4 position-relative">
                        <p class="fs-5 fw-bold listNews-title m-0">{{ news.title }}</p>
                        <p class="fs-3 fw-bold position-absolute end-0 bottom-0 m-0 pe-4" aria-hidden="true">&#10230;
                        </p>
                    </NuxtLink>
                </li>
            </div>

            <Pagination :current-page="currentPage" :total-pages="totalPages" @change-page="changePage" />
        </ul>

    </div>
</template>

<style scoped lang="scss">
.mainStyle {
    height: auto;
    padding-top: 60px;
    padding-bottom: 40px;

    @media screen and (min-width: 768px) {
        width: 75%;
        max-width: 992px;
        padding-top: 60px;
    }

}

.newsList {
    height: auto;
    background-color: white;
    margin-bottom: 3rem;
    padding: 1rem 2rem;

    @media screen and (min-width: 768px) {
        min-height: 600px;
    }
}

.loading-area {
    display: flex;
    justify-content: center;
    align-items: center;

    @media screen and (min-width: 768px) {
        min-height: 600px;
    }
}

.list-group-item-action {
    color: black;
}

.list-group-item-action:hover,
.list-group-item-action:focus {
    color: white;
    background-color: #353563;
}

.list-group-item-style {
    height: 100px;
    background-color: white;
    box-shadow: 1px 2px 2px #55C8F2;
    border: 1px solid #ddd;
    border-radius: 6px;
    padding: 1rem;
    align-content: center;
}

.listNews-title,
.listNews-content {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    /* 限制最多顯示 2 行 */
    overflow: hidden;
    text-overflow: ellipsis;
    /* 省略號 */
    white-space: normal;
}

.imgSet {
    -webkit-user-drag: none;
    user-select: none;
    pointer-events: none;
}
</style>