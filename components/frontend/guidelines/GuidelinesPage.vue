<!-- components/frontend/guidelines/GuidelinesPage.vue -->
<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AccordionDetail from '~/components/frontend/guidelines/AccordionDetail.vue'
import Pagination from '~/components/common/Pagination.vue'
// import { useFetchData } from '~/composables/useFetchData' // 移除舊的 composable 引用
import Loading from '~/components/common/Loading.vue'

const tabs = ['使用者體驗設計', '網站開發', '基礎架構']
const activeTab = ref(tabs[0]) // 預設選第一個 Tab
const currentPage = ref(1)
const queryParams = computed(() => ({
    category: activeTab.value,
    page: currentPage.value
}))

// 🔄 修改處：改用原生 useFetch 並設定 CSR (Client-Side Rendering)
// server: false -> 確保伺服器不執行此請求，解決 TTFB 阻塞問題
// lazy: true -> 確保非阻塞，先渲染組件結構
const { data: response, status } = await useFetch('/api/assessments', {
    query: queryParams,
    server: false, 
    lazy: true
})

// 拆 response (邏輯保持不變)
const cachedData = ref({})
const items = computed(() => {
    const tab = activeTab.value
    // 若新資料還沒回來，就用快取
    if (status.value === 'pending' && cachedData.value[tab]) {
        return cachedData.value[tab]
    }
    if (status.value === 'success' && response.value?.data) {
        cachedData.value[tab] = response.value.data
        return response.value.data
    }
    return []
})
const meta = computed(() => response.value?.meta || { current_page: 1, last_page: 1 })

const activeCollapseIndex = ref({
    '使用者體驗設計': null,
    '網站開發': null,
    '基礎架構': null
})

// 🆕 讀取路由參數
const route = useRoute()
const router = useRouter()

// 🆕 切換 Tab 時，更新 URL query
const changeTab = ((tab) => {
    activeTab.value = tab
    currentPage.value = 1 // 切換分類時回到第 1 頁
    activeCollapseIndex.value[tab] = null

    router.replace({
        query: { tab, id: '', page: currentPage.value }   // 切換 Tab 時，清掉 id
    })
})

// 🆕 切換 Accordion 時，更新 URL query
const toggleAccordion = (index, itemId) => {
    if (activeCollapseIndex.value[activeTab.value] === index) {
        activeCollapseIndex.value[activeTab.value] = null
        router.replace({ query: { tab: activeTab.value, id: '', page: currentPage.value } }) // 關閉時清掉 id
    } else {
        activeCollapseIndex.value[activeTab.value] = index
        router.replace({ query: { tab: activeTab.value, id: itemId, page: currentPage.value } }) // 展開時更新 id
    }
}

// 🆕 換分頁時，更新 URL query
const changePage = (page) => {
    if (page >= 1 && page <= meta.value.last_page) {
        currentPage.value = page
        activeCollapseIndex.value[activeTab.value] = null

        router.replace({ query: { tab: activeTab.value, id: '', page } })  // 🆕 同步 page
    }
}

onMounted(() => {
    const tabParam = route.query.tab
    const idParam = Number(route.query.id)
    const pageParam = Number(route.query.page)

    if (tabParam && tabs.includes(tabParam)) activeTab.value = tabParam
    if (pageParam && pageParam >= 1) currentPage.value = pageParam

    // 等資料載入後再處理展開
    watch(items, (val) => {
        if (val.length && idParam) {
            const index = val.findIndex(item => item.id === idParam)
            if (index !== -1) {
                activeCollapseIndex.value[activeTab.value] = index
            }
        }
    }, { immediate: true })
})
</script>

<template>
    <div class="container row align-items-md-start mainStyle mx-auto">
        <h1 class="text-center text-dark mb-md-5">網際網路永續設計指引項目</h1>

        <nav class="col-md-3 p-0 mb-4">
            <div class="navWrapper">
                <div class="tabsStyle d-flex flex-md-wrap justify-content-around p-3" role="tablist"
                    aria-label="網際網路永續設計指引分類導航">
                    <template v-for="(tab, index) in tabs" :key="index">
                        <button class="btnList btn fw-bold rounded-2 ms-md-0"
                            :class="[activeTab === tab ? 'isBtnList' : 'btn-white', index === 0 ? 'mt-md-0 ms-0' : 'mt-md-3 ms-3']"
                            role="tab" aria-current="page" href="#" @click.prevent="changeTab(tab)">
                            {{ tab }}
                        </button>
                    </template>
                </div>

                <div class="d-flex justify-content-end d-md-block">
                    <NuxtLink class="w-25" target="_blank">
                        <button
                            class="btnList w-100 btn fw-bold border border-1 border-dark rounded-2 py-3 my-4">下載指引</button>
                    </NuxtLink>
                </div>
            </div>
        </nav>

        <div class="col-md-8 ms-auto p-0 accordion" :id="`accordion-${activeTab}`" aria-live="polite">
            <Transition name="fade" mode="out-in">
                <div v-if="status === 'pending'">
                    <Loading />
                </div>
                <div v-else-if="status === 'error'">暫時無法讀取永續設計指引，請稍後再試。</div>
                <div v-else-if="status === 'success'">
                    <div v-for="(item, index) in items" :key="item.id" class="accordion-item">
                        <h2 class="accordion-header m-0">
                            <button class="accordion-button"
                                :class="{ collapsed: activeCollapseIndex[activeTab] !== index }" type="button"
                                @click="toggleAccordion(index, item.id)">
                                <strong>{{ item.id }}. {{ item.item }}</strong>
                            </button>
                        </h2>
                        <div class="accordion-collapse" :class="{ show: activeCollapseIndex[activeTab] === index }"
                            v-show="activeCollapseIndex[activeTab] === index">
                            <div class="accordion-body">
                                <p>{{ item.summary }}</p>
                                <div>
                                    <AccordionDetail v-if="activeCollapseIndex[activeTab] === index" :id="item.id" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <Pagination :current-page="meta.current_page" :total-pages="meta.last_page"
                        @change-page="changePage" />
                </div>
            </Transition>
        </div>
    </div>
</template>

<style scoped lang="scss">
/* Style 保持不變 */
.mainStyle {
    height: auto;
    padding-top: 60px;

    @media screen and (min-width: 768px) {
        width: 75%;
        max-width: 992px;
    }

}

.navWrapper {
    display: flex;
    flex-direction: column-reverse;

    @media screen and (min-width: 768px) {
        flex-direction: column;
    }
}

.tabsStyle {
    height: auto;
    background-color: white;
    border-radius: 6px;
    border: 1px solid #2F334A;
}

.btnList:hover,
.btnList:active {
    background-color: #4C5D87;
    color: white;
}

.btnList:focus {
    border: 1px solid #3D435F;
    box-shadow: 0px 2px 2px #55C8F2;
}

.isBtnList {
    background-color: #235382;
    box-shadow: 0px 2px 2px #7489be;
    color: white;
}

.navBtnStyle {
    font-size: 1.2rem;
    transition: all ease 0.2s;
}

.navBtnStyleActive {
    background-color: #55C8F2 !important;
    color: dark !important;
}

.accordion-item {
    border: 1px solid #ddd;
    border-radius: 8px;
    margin-bottom: 1rem;
    overflow: hidden;
    box-shadow: 1px 2px 2px #55C8F2;
}

.accordion-button {
    font-size: large;
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

@media screen and (min-width: 768px) {
    .btnList {
        width: 100%;
        font-size: large;
        margin-top: 10px;
    }
}
</style>