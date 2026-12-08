<script setup>
import { ChevronDown, ChevronUp } from 'lucide-vue-next';
import { ref } from 'vue';
import Loading from '~/components/common/Loading.vue'

const props = defineProps({
    result: {
        type: Object,
        required: true
    }
})

// 展開多個項目
const openSet = ref(new Set())
function toggleContent(index) {
    if (openSet.value.has(index)) {
        openSet.value.delete(index)
    } else {
        openSet.value.add(index)
    }
}


// ---- transition hooks ----
const beforeEnter = (el) => {
    el.style.height = '0'
    el.style.opacity = '0'
}
const enter = (el) => {
    el.style.transition = 'all 0.5s ease'
    el.style.height = el.scrollHeight + 'px'
    el.style.opacity = '1'
}
const afterEnter = (el) => {
    el.style.height = 'auto' // 進場動畫結束後，恢復自適應高度
}
const leave = (el) => {
    el.style.transition = 'all 0.5s ease'
    el.style.height = el.scrollHeight + 'px' // 從當前高度開始收回
    el.offsetHeight // 強制重繪，讓瀏覽器應用上面那行
    el.style.height = '0'
    el.style.opacity = '0'
}

// 指引跳轉
const tabRanges = [
    { min: 1, max: 19, tab: '使用者體驗設計' },
    { min: 20, max: 36, tab: '網站開發' },
    { min: 37, max: 41, tab: '基礎架構' }
]
function getTab(id) {
    const num = Number(id)
    const match = tabRanges.find(r => num >= r.min && num <= r.max)
    return match ? match.tab : ''
}
function getPage(id) {
    const num = Number(id)
    const match = tabRanges.find(r => num >= r.min && num <= r.max)
    return Math.ceil((num - (match?.min ?? 1) + 1) / 8)
}


// Render Lighthouse descriptions as text and allow only HTTP(S) reference links.
function descriptionParts(description) {
    const text = typeof description === 'string' ? description : ''
    const parts = []
    let offset = 0

    for (const match of text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
        parts.push({ text: text.slice(offset, match.index) })
        let href
        try {
            const url = new URL(match[2])
            if (['https:', 'http:'].includes(url.protocol) && !url.username && !url.password) {
                href = url.href
            }
        } catch {
            // Preserve the link label when its URL is not usable.
        }
        parts.push({ text: match[1], href })
        offset = match.index + match[0].length
    }
    parts.push({ text: text.slice(offset) })

    return parts
}

const recommendations = computed(() => {
    return (props.result?.recommendations ?? []).map(item => ({
        ...item,
        descriptionParts: descriptionParts(item.description)
    })).sort((a, b) => a.score - b.score)
})
</script>

<template>
    <div class="container recommendations" aria-live="polite">
        <h2 class="title">如何改進你的網頁？</h2>
        <div v-if="props.result?.status !== '100'">
            <Loading />
        </div>

        <div v-else class="recommendation-list">
            <div class="w-100">
                <div v-for="(item, index) in recommendations" :key="index"
                    class="resultDetail">
                    <!-- 標題列 -->
                    <button class="detailName" @click="toggleContent(index)"
                        :style="openSet.has(index) ? { borderBottom: '1px solid #212529' } : {}"
                        :aria-expanded="openSet.has(index)" :aria-controls="`detail-panel-${index}`"
                        :id="`detail-toggle-${index}`">
                        <div class="scoreBlock">
                            <p v-if="item.score < 0.5" class="risk low">高度影響</p>
                            <p v-else-if="item.score >= 0.75" class="risk high">輕度影響</p>
                            <p v-else class="risk medium">中度影響</p>
                        </div>
                        <h3>{{ item.suggestion }}</h3>
                        <span class="detail-action">{{ openSet.has(index) ? '收合' : '查看做法' }}</span>
                        <component :is="openSet.has(index) ? ChevronUp : ChevronDown" size="28px"
                            color="#212529" class="arrowBtn" aria-hidden="true" />
                    </button>

                    <!-- 展開區域 -->
                    <transition @before-enter="beforeEnter" @enter="enter" @after-enter="afterEnter" @leave="leave">
                        <div v-show="openSet.has(index)" class="detailContent px-4" role="region"
                            :aria-labelledby="`detail-toggle-${index}`">
                            <p class="d-inline-block border border-dark rounded-5 bg-dark-subtle py-1 px-3 mx-2 my-4">
                                {{ item.category }}
                            </p>

                            <div class="px-2 pb-4">
                                <div class="border border-dark rounded-3 p-3 mb-4">
                                    <p v-if="item.display_value" class="fw-bold">效益指標：{{ item.display_value }}</p>
                                    <p v-if="item.fcp_saving_ms" class="fw-bold">首次內容繪製（First Contentful Paint）可節省：{{
                                        item.fcp_saving_ms }} ms</p>
                                    <p v-if="item.lcp_saving_ms" class="fw-bold">最大內容繪製（Largest Contentful Paint）可節省：{{
                                        item.lcp_saving_ms }} ms</p>
                                    <span>{{ item.guideline_suggestion }}。</span>
                                    <span class="d-block">[ <NuxtLink :to="{
                                        path: '/guidelines',
                                        query: {
                                            tab: getTab(item.guideline_number),
                                            id: item.guideline_number,
                                            page: getPage(item.guideline_number)
                                        }
                                    }" target="_blank" rel="noopener noreferrer" aria-label="前往 網際網路永續設計指引項目（另開新視窗）">
                                            前往瞭解－網際網路永續設計指引 {{
                                                item.guideline_number }}</NuxtLink> ]
                                    </span>
                                </div>

                                <div class="border border-dark rounded-3 p-3">
                                    <template v-for="(part, partIndex) in item.descriptionParts" :key="partIndex">
                                        <a v-if="part.href" :href="part.href" target="_blank"
                                            rel="noopener noreferrer">{{ part.text }}</a>
                                        <span v-else>{{ part.text }}</span>
                                    </template>
                                </div>
                            </div>
                        </div>
                    </transition>
                </div>

                <!-- 裝飾圖 -->

            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
$detailName-height: 5rem;

.title {
    font-size: clamp(1.8rem, 3vw + 1rem, 2.4rem);
    font-weight: 600;
    color: dark;
    text-align: center;
}

.resultDetail {
    margin-bottom: 2rem;
    padding: 0;
    border: 1px solid #2F334A;
    border-radius: 1rem;
    box-shadow: -1px 2px 2px 1px #4C5D87;
    overflow: hidden;

    &:focus-within {
        box-shadow: 0 0 0 2px #2F334A;
        transform: translateY(-2px);
        outline: none;
    }

    @media screen and (min-width: 768px) {
        margin-bottom: 4rem;
    }
}

.detailName {
    position: relative;
    display: block;
    width: 100%;
    height: auto;
    min-height: $detailName-height;
    border: none;
    align-content: center;
    cursor: pointer;
}

.detailName h2 {
    width: 85%;
    color: #212529;
    font-size: 1.1rem;
    font-weight: 600;
    text-align: start;
    margin: 0;
    user-select: none;
}

.detailName .arrowBtn {
    position: absolute;
    top: 50%;
    right: 1rem;
    transform: translateY(-50%);
}

.scoreBlock {
    display: flex;
}

.scoreBlock .risk {
    padding: 2px 8px;
    margin-bottom: 8px;
    height: auto;
    border-radius: 12px;
}

.scoreBlock .score {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0.5rem;
    margin: 0;
    height: 2.5rem;
    aspect-ratio: 1 / 1;
    border-radius: 50%;
}

.scoreBlock .low {
    background-color: rgb(255, 100, 100);
}

.scoreBlock .medium {
    background-color: #FFB84D;
}

.scoreBlock .high {
    background-color: #6DD29C;
}

.detailContent {
    overflow: hidden;
}

.detailContent::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 1px;
    background-color: black;
    opacity: 0;
    transition: opacity 0.5s ease;
}

.detailContent p {
    font-size: 16px;
}

.detailContent :deep(a) {
    color: #212529;
    text-decoration: underline;
    text-decoration-thickness: 1px;
    /* 可選，讓底線粗一點 */
    text-underline-offset: 4px;
    /* 可選，讓底線跟文字有間距 */
    cursor: pointer;
    /* hover指示 */

    transition: none;
}

.detailContent :deep(a:hover) {
    color: #3D435F;
    /* hover 變色 */
    text-decoration: none;
    /* hover 時去掉底線 */
}

.bgResultDetail img {
    -webkit-user-drag: none;
    user-select: none;
    pointer-events: none;
}

.text-h3 {
    font-size: 1.2rem;
    padding-right: 2rem;
}

.recommendations { max-width: 68rem; }
.recommendations .title { text-align: left; margin-bottom: 1rem; }
.recommendations .resultDetail {
    margin: 0 0 0.65rem;
    border: 1px solid #d8e4db;
    border-radius: 0.75rem;
    box-shadow: none;
    background: #fff;
}
.recommendations .detailName {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 0.8rem;
    padding: 0.9rem 1rem;
    min-height: 0;
    background: transparent;
    text-align: left;
}
.recommendations .detailName h3 { margin: 0; font-size: 1rem; font-weight: 650; }
.recommendations .detailName .arrowBtn { position: static; transform: none; width: 1.25rem; }
.recommendations .risk { margin: 0; padding: 0.3rem 0.55rem; white-space: nowrap; font-size: 0.8rem; font-weight: 650; }
.recommendations .low { background: #f8e5e2; color: #812c22; }
.recommendations .medium { background: #fbefd5; color: #69501f; }
.recommendations .high { background: #e7f2ea; color: #28543c; }
.detail-action { color: #296047; font-size: 0.85rem; white-space: nowrap; }
@media (max-width: 575px) {
    .recommendations .detailName { grid-template-columns: auto 1fr auto; gap: 0.5rem; }
    .recommendations .detail-action { display: none; }
}
</style>
