<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
    status: { type: String, required: true },
    url: { type: String, default: '' }
})

const loadingContent = [
    { title: '「網頁碳排計算器」', text: '網際網路已是現代生活不可或缺的一部分，但其隱藏的碳排放問題卻常被忽視。為了更直觀地了解網頁瀏覽或設計對環境的影響。本網站開發了「網頁碳排計算器」來計算網頁運行的碳排放，藉此提升社會對於數位行為及環境影響的認識。' },
    { title: '「網際網路永續設計指引」', text: '我們提供「網際網路永續設計指引」，透過具體的網頁設計原則與建議，協助網站設計者以簡潔與高效的方式來降低碳排放，推動技術創新與永續理念的結合，實現環境永續與數位轉型的雙贏。' },
    { title: '每一次瀏覽網頁都在耗能', text: '當使用者載入一個網頁時，會消耗伺服器端的能源（處理請求、回傳資料）、網路傳輸的能源（資料在光纖/基地台/路由器間傳送），以及使用者端裝置的能源（瀏覽器解析 HTML、CSS、JavaScript，渲染畫面）。這些能耗最終都會轉換成碳排放。' },
    { title: '圖片與影片是最大流量來源', text: '一個網站若使用未壓縮的圖片或高解析度影片，會顯著增加資料傳輸量，也就增加能耗與碳排放。根據研究，圖片和影片通常佔網頁重量的 70% 以上。' },
    { title: '裝置端耗能差異', text: '桌機（Desktop）相對於手機，能耗較高；高效能筆電與手機因硬體效率更佳，單次的碳排放量會較低。' },
    { title: '綠色主機（Green Hosting）', text: '若網站伺服器架設在使用再生能源的機房（例如 Google Cloud、AWS、Microsoft Azure 都有再生能源方案），就能顯著降低網站的碳足跡。' },
    { title: 'SEO 與永續也有關', text: '搜尋引擎更偏好載入速度快、結構清晰的網站。這意味著為了做 SEO 優化而精簡網站，同時也在幫助減少碳排放。' },
    { title: '全球數據中心佔比驚人', text: '數據中心與網路傳輸目前約佔全球碳排放的 2–4%，接近航空業的總排放量。這代表數位服務（包括網頁）其實是個不容忽視的環境議題。' }
]
const currentIndex = ref(0)
const takingLonger = ref(false)
let tipTimer
let waitTimer

const stage = computed(() => {
    const status = Number(props.status)
    if (status >= 45) return '正在整理量測結果'
    if (status >= 20) return '正在分析網頁'
    return status === 10 ? '等待量測' : '正在查詢量測狀態'
})

const hostname = computed(() => {
    try {
        return new URL(props.url).hostname
    } catch {
        return ''
    }
})

onMounted(() => {
    tipTimer = setInterval(() => {
        currentIndex.value = (currentIndex.value + 1) % loadingContent.length
    }, 8000)
    waitTimer = setTimeout(() => { takingLonger.value = true }, 30000)
})

onUnmounted(() => {
    clearInterval(tipTimer)
    clearTimeout(waitTimer)
})
</script>

<template>
    <section class="measurement-loading" aria-label="網頁碳排放量測狀態">
        <div role="status">
            <h1>{{ stage }}</h1>
            <p v-if="hostname" class="measurement-host">{{ hostname }}</p>
            <p v-if="takingLonger" class="measurement-wait">
                這次等待時間較長。你可以保留這個結果連結，稍後回來查看。
            </p>
        </div>
        <div class="measurement-track" aria-hidden="true">
            <span></span>
        </div>
        <aside class="measurement-tip" aria-label="碳排放相關資訊">
            <h2>{{ loadingContent[currentIndex].title }}</h2>
            <p>{{ loadingContent[currentIndex].text }}</p>
        </aside>
    </section>
</template>

<style scoped>
.measurement-loading {
    padding: clamp(2.5rem, 8vw, 5rem) 1.25rem 2rem;
}

.measurement-loading h1 {
    font-size: clamp(1.4rem, 3vw, 2rem);
    font-weight: 700;
    margin-bottom: 0.5rem;
}

.measurement-host,
.measurement-wait {
    color: #49545a;
    overflow-wrap: anywhere;
    margin: 0.5rem 0 0;
}

.measurement-track {
    height: 0.375rem;
    overflow: hidden;
    border-radius: 999px;
    background: #e7ebed;
    margin-top: 1.25rem;
}

.measurement-track span {
    display: block;
    width: 32%;
    height: 100%;
    border-radius: inherit;
    background: #488256;
    animation: measurement-slide 1.8s ease-in-out infinite alternate;
}

@keyframes measurement-slide {
    to { transform: translateX(212.5%); }
}

.measurement-tip {
    margin-top: 1.75rem;
    min-height: 8rem;
    color: #49545a;
    font-size: 0.95rem;
    line-height: 1.65;
}

.measurement-tip h2 {
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 0.4rem;
}

@media (prefers-reduced-motion: reduce) {
    .measurement-track span {
        animation: none;
    }
}
</style>
