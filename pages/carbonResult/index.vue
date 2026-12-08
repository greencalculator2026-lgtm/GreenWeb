<script setup>
useHead({
    title: '網頁碳排放計算器｜計算結果',
});

definePageMeta({
    layout: 'resultlayout',
    key: route => route.fullPath
})

import { ref, onMounted, onUnmounted } from 'vue'
import { } from 'lucide-vue-next'
import ResultLoading from '~/components/frontend/carbonResult/ResultLoading.vue'
import ResultRank from '~/components/frontend/carbonResult/ResultRank.vue'
import ResultDetail from '~/components/frontend/carbonResult/ResultDetail.vue'
import WebData from '~/components/frontend/carbonResult/WebData.vue'
import Tree from '~/components/common/Tree.vue'
// import LLAMA from '~/components/common/LLAMA.vue'

const route = useRoute()
const result = ref(null)
const isLoading = ref(true)
const carbonStatus = ref('')
const error = ref('')
let timer = null
const requestController = new AbortController()

// ⭐ 取得結果API
const fetchResult = async () => {
    const pageUuid = route.query.pageUuid
    if (typeof pageUuid !== 'string' || !pageUuid) {
        error.value = '找不到量測紀錄，請從首頁重新查詢。'
        isLoading.value = false
        clearTimeout(timer)
        return
    }

    try {
        const response = await $fetch.raw(`/api/v1/compute/${encodeURIComponent(pageUuid)}`, {
            signal: requestController.signal,
            retry: 0,
            timeout: 15000,
            headers: { Accept: 'application/json' }
        })
        const res = response._data
        result.value = res
        carbonStatus.value = result.value.status

        // 如果 status 已完成或錯誤，停止輪詢
        if (['100', '99'].includes(String(res.status))) {
            if (String(res.status) === '99') error.value = '未取得可用的網頁量測資料，請稍後再試。'
            isLoading.value = false
            return
        }
        schedulePoll(response.headers)
    } catch (err) {
        if (requestController.signal.aborted) return
        const status = err.statusCode ?? err.response?.status
        if (err.data?.error === 'COMPUTE_FAILED' || status === 422) {
            error.value = '未取得可用的網頁量測資料，請稍後再試。'
        } else if (status === 404) {
            error.value = '找不到量測紀錄，請檢查連結或從首頁重新查詢。'
        } else if (status === 429) {
            schedulePoll(err.response?.headers)
            return
        } else {
            error.value = '暫時無法讀取量測結果，請稍後重新整理。'
        }
        isLoading.value = false
        clearTimeout(timer)
    }
}

function schedulePoll(headers) {
    if (requestController.signal.aborted) return

    const retryAfter = headers?.get('Retry-After')
    const seconds = Number(retryAfter)
    const delay = retryAfter && Number.isFinite(seconds) ? Math.max(seconds, 1) * 1000 : 5000
    timer = setTimeout(fetchResult, delay)
}

onMounted(fetchResult)

onUnmounted(() => {
    requestController.abort()
    clearTimeout(timer)
})
</script>

<template>
    <div id="top" class="mainStyle styleLight">
        <div v-if="isLoading" class="ResultLoadingBlock mx-auto">
            <ResultLoading :status="carbonStatus" :url="result?.url" />
        </div>
        <div v-else>
            <div v-if="error" class="container errorText" role="alert" aria-atomic="true">
                <p>{{ error }}</p>

            </div>
            <template v-else>
                <section id="resultRank" class="contentBlock" aria-label="網頁碳排放檢測結果區">
                    <ResultRank :result="result" />
                </section>
                <template v-if="result.estimated_co2_g && result.estimated_co2_g !== '0 g'">
                    <section id="resultDetail" class="contentBlock" aria-label="網頁改善建議">
                        <ResultDetail :result="result" />
                    </section>
                    <section id="webData" class="contentBlock" aria-label="網頁詳細資訊區">
                        <WebData :result="result" />
                    </section>
                    <section class="contentBlock tree-section" aria-label="紅檜碳吸存量換算">
                        <Tree :total_co2="result.estimated_co2_g" compact />
                    </section>
                </template>
            </template>
        </div>

        <section class="contentBlock container text-center" aria-label="sourceInfoTitle">
            <h2 class="text-center mb-4">我們如何計算的？</h2>
            <div class="row row-cols-1 row-cols-md-3 w-100 g-3 mb-4 mx-auto">
                <div class="col">
                    <NuxtLink to="https://developer.chrome.com/docs/lighthouse/overview" target="_blank"
                        rel="noopener noreferrer" aria-label="前往 Google Lighthouse 網站（另開新視窗）">
                        <div class="resultRankData">
                            <NuxtImg src="/images/Lighthouse.png" alt="Google Lighthouse工具網站圖示" format="webp"
                                sizes="80px md:10vw xl:120px">
                            </NuxtImg>
                            <h3 class="fs-3 mt-0">Google Lighthouse</h3>
                            <p>量測頁面傳輸資料量</p>
                        </div>
                    </NuxtLink>
                </div>
                <div class="col">
                    <NuxtLink to="https://developers.thegreenwebfoundation.org/co2js/models/" target="_blank"
                        rel="noopener noreferrer" aria-label="前往 SWD v4 模型說明頁面（另開新視窗）">
                        <div class="resultRankData">
                            <div>
                                <h3 class="fs-3 text-success">SWD v4</h3>
                                <p>CO2.JS 網路傳輸能耗模型</p>
                            </div>
                        </div>
                    </NuxtLink>
                </div>
                <div class="col">
                    <NuxtLink
                        to="https://www.moeaea.gov.tw/ecw/populace/news/News.aspx?kind=1&menu_id=41&news_id=34473"
                        target="_blank" rel="noopener noreferrer"
                        aria-label="查看經濟部能源署電力排碳係數公告（另開新視窗）">
                        <div class="resultRankData">
                            <h3 class="fs-3 text-success">0.467 kg CO₂e／度</h3>
                            <p>以臺灣 114 年度公用售電業電力排碳係數估算</p>
                        </div>
                    </NuxtLink>
                </div>
            </div>

            <div class="btnBack">
                <NuxtLink v-if="!isLoading" to="#top" class="btn btn-lg btn-outline-success border-2 fw-bold me-5"
                    aria-label="回到頁面頂端">回最上</NuxtLink>
                <NuxtLink to="/" class="btn btn-lg btn-outline-success border-2 fw-bold" aria-label="回首頁">回首頁
                </NuxtLink>
            </div>
        </section>
    </div>
</template>

<style scoped lang="scss">
.ResultLoadingBlock {
    width: 80%;
    max-width: 800px;
}

.errorText {
    justify-items: center;

    p {
        font-size: clamp(1.2rem, 2vw, 1.6rem);
    }
}

.resultRankData {
    height: 100%;
    word-break: break-all;
    color: #2F334A !important;
    text-align: center;

    p {
        font-size: clamp(1.2rem, 2vw, 1.6rem);
        font-weight: 400;
    }

    border: 1px solid #d8e4db;
    border-radius: 1rem;
    background: #f4f8f5;
    overflow: hidden;
    padding: 1rem;

    img {
        -webkit-user-drag: none;
        user-select: none;
    }

    transition: transform 0.4s ease;
}

.resultRankData:hover {
    transform: translateY(-5px);
}

.mainStyle {
    height: 100%;
    width: 100%;
    padding-top: 80px;
}

.styleLight {
    background-color: #fdfdfd;
}

.tree-section {
    max-width: 68rem;
    margin-inline: auto;
    padding-inline: 0.75rem;
}

.contentBlock {
    height: auto;
    width: 100%;
    padding-bottom: clamp(2rem, 6vw, 4rem);
    position: relative;

    h2 {
        font-size: clamp(1.8rem, 3vw + 1rem, 2.4rem);
    }


}

.btnBack a :focus-visible {
    color: white;
}
</style>
