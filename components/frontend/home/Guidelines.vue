<script setup>
import { ref, computed, onMounted } from 'vue'
import AccordionDetail from '~/components/frontend/guidelines/AccordionDetail.vue'
import Pagination from '~/components/common/Pagination.vue'
// 移除原本會導致 SSR 阻塞的 useFetchData
// import { useFetchData } from '~/composables/useFetchData'
import Loading from '~/components/common/Loading.vue'

const tabs = ['使用者體驗設計', '網站開發', '基礎架構']
const activeTab = ref(tabs[0]) // 預設選第一個 Tab
const currentPage = ref(1)
const queryParams = computed(() => ({
    category: activeTab.value,
    page: currentPage.value
}))

// 🔄 修改重點：改用原生 useFetch 並設定 server: false
// 這樣首頁 HTML 生成時會直接跳過這裡，等到瀏覽器載入後才去抓資料
const { data: response, status } = await useFetch('/api/assessments', {
    query: queryParams,
    server: false, // 關鍵：不在伺服器端執行
    lazy: true     // 關鍵：非阻塞
})

// 拆 response (邏輯保持不變)
const mounted = ref(false)
onMounted(() => { mounted.value = true })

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

const changePage = (page) => {
    if (page >= 1 && page <= meta.value.last_page) {
        currentPage.value = page

        activeCollapseIndex.value[activeTab.value] = null
    }
}

const changeTab = ((tab) => {
    activeTab.value = tab
    currentPage.value = 1 // 切換分類時回到第 1 頁
})
</script>

<template>
    <div class="container row align-items-md-start mainStyle mx-auto">
        <h2 class="text-center text-dark mb-md-5">網際網路永續設計指引項目</h2>

        <nav class="col-md-3 p-0 mb-4">
            <div class="navWrapper">
                <div class="tabsStyle d-flex flex-md-wrap justify-content-around p-3" role="tablist"
                    aria-label="網際網路永續設計指引分類導航">
                    <template v-for="(tab, index) in tabs" :key="index">
                        <button class="btnList btn fw-bold rounded-2 ms-md-0"
                            :class="[activeTab === tab ? 'isBtnList' : 'btn-white', index === 0 ? 'mt-md-0 ms-0' : 'mt-md-3 ms-3']"
                            role="tab" :aria-selected="activeTab === tab" :aria-controls="`tabpanel-${tab}`"
                            @click.prevent="changeTab(tab)">
                            {{ tab }}
                        </button>
                    </template>
                </div>

            </div>
        </nav>

        <div class="col-md-8 ms-auto p-0 accordion" :id="`accordion-${activeTab}`" aria-live="polite">
            <Transition name="fade" mode="out-in">
                <div v-if="mounted && status === 'pending'">
                    <Loading />
                </div>
                <div v-else-if="mounted && status === 'error'">暫時無法讀取永續設計指引，請稍後再試。</div>
                <div v-else-if="mounted && status === 'success'">
                    <div v-for="(item, index) in items" :key="item.id" class="accordion-item">
                        <h3 class="accordion-header m-0">
                            <button class="accordion-button"
                                :class="{ collapsed: activeCollapseIndex[activeTab] !== index }" type="button"
                                @click="activeCollapseIndex[activeTab] = activeCollapseIndex[activeTab] === index ? null : index">
                                <strong>{{ item.id }}. {{ item.item }}</strong>
                            </button>
                        </h3>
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
    background-color: #3D435F;
    box-shadow: 0px 2px 2px #55C8F2;
    color: white;
}

.navBtnStyle {
    font-size: 1.2rem;
    transition: all ease 0.2s;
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