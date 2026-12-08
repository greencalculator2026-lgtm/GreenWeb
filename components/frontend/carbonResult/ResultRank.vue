<script setup>
import { MessageCircleWarning } from 'lucide-vue-next'
const props = defineProps({
    result: { type: Object, required: true }
})

const isLocalPreview = import.meta.dev
const comparisonStats = computed(() => props.result.comparison_stats)
const sampleLabels = {
    gov: '政府網站樣本',
    edu: '教育網站樣本',
    org: '組織網站樣本',
    all: '綜合樣本'
}
const hasRank = computed(() => Number.isFinite(comparisonStats.value?.percentile_rank))
const hostname = computed(() => {
    try {
        return new URL(props.result.url).hostname
    } catch {
        return ''
    }
})
const hasEstimate = computed(() => Boolean(props.result.estimated_co2_g)
    && props.result.estimated_co2_g !== '0 g')
</script>

<template>
    <div class="result-overview">
        <header class="overview-header">
            <h1>網頁碳排放檢測結果</h1>
            <p v-if="hostname" class="site-host">{{ hostname }}</p>
        </header>

        <div class="emission-card">
            <div class="emission-primary">
                <h2>每次載入的估算排放</h2>
                <p v-if="hasEstimate" class="emission-value">{{ result.estimated_co2_g }} <span>CO₂e</span></p>
                <p v-else class="unavailable">暫無可用的碳排估算</p>
            </div>
            <dl class="overview-metrics">
                <div>
                    <dt>網頁重量</dt>
                    <dd>{{ result.total_page_size || '暫無資料' }}</dd>
                </div>
                <div>
                    <dt>綠色託管</dt>
                    <dd>{{ result.is_green_hosted ?? '暫無資料' }}</dd>
                </div>
            </dl>
            <a v-if="hasEstimate" class="overview-action" href="#resultDetail">查看改善建議</a>
        </div>
        <details class="measured-page">
            <summary>查看量測網頁資訊</summary>
            <p v-if="result.page_title"><strong>{{ result.page_title }}</strong></p>
            <p v-if="result.url" class="measured-url">{{ result.url }}</p>
            <p v-if="result.meta_description">{{ result.meta_description }}</p>
        </details>

        <!-- 碳排放評級 -->
        <section class="resultRank mb-5 pt-5" :class="{ 'has-rank': hasEstimate && hasRank }" aria-labelledby="carbon-ranking">
            <div class="mb-5">
                <div class="text-center">
                    <div class="carbonRankTitle">
                        <h2 id="carbon-ranking" class="text-center text-dark">碳排放評級</h2>
                        <div v-if="hasEstimate && hasRank" class="toolTip" tabindex="0" role="button" aria-label="說明提示：關於碳排放評級資料來源"
                            aria-describedby="tooltip-desc">
                            <MessageCircleWarning size="40px" color="#212529" aria-hidden="true" />
                            <div class="tooltipBox text-start" id="tooltip-desc" role="tooltip">
                                <p v-if="isLocalPreview">本機預覽，比較資料可能包含模擬樣本。</p>
                                <template v-else-if="props.result.comparison_stats.overall_comparison">
                                    <p>
                                        我們收集了"無障礙網路空間服務網"提供台灣各機關單位(含.gov、.edu)的公開統計資料，共 {{
                                            props.result.comparison_stats.total_in_category }}
                                        筆。
                                    </p>
                                    <p>
                                        以及"Tranco"提供全球前一百萬個熱門網站中為.tw的網域，共
                                        {{ props.result.comparison_stats.overall_comparison.total_in_category }} 筆。
                                    </p>
                                </template>
                                <template v-else>
                                    <p>我們收集了"Tranco"提供全球前一百萬個熱門網站中為.tw的網域，共{{
                                        props.result.comparison_stats.total_in_category }} 筆。
                                    </p>
                                </template>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="carbonRankContent">
                    <p v-if="!hasEstimate || !hasRank" class="text-center m-0">
                        目前缺少可供比較的資料，暫無評級。</p>
                    <template v-else>
                        <ul class="nav nav-pills d-flex justify-content-center mb-3" id="pr-tab" role="tablist"
                            aria-label="切換分類（使用左右方向鍵切換）">
                            <!-- 分類：網頁類型 -->
                            <li class="nav-item" role="presentation">
                                <button v-if="props.result.comparison_stats.overall_comparison"
                                    class="nav-link active rounded-start-5 rounded-end-0" id="pr-category-tab"
                                    data-bs-toggle="pill" data-bs-target="#pr-category" type="button" role="tab"
                                    aria-controls="pr-category" aria-selected="true">分類：.{{
                                        props.result.comparison_stats.category }}</button>
                                <button v-else class="nav-link active rounded-5" id="pr-category-tab"
                                    data-bs-toggle="pill" data-bs-target="#pr-category" type="button" role="tab"
                                    aria-controls="pr-category" aria-selected="true">分類：{{
                                        props.result.comparison_stats.category }}</button>
                            </li>
                            <!-- 分類：all -->
                            <li v-if="props.result.comparison_stats.overall_comparison" class="nav-item"
                                role="presentation">
                                <button class="nav-link rounded-start-0 rounded-end-5" id="pr-all-tab"
                                    data-bs-toggle="pill" data-bs-target="#pr-all" type="button" role="tab"
                                    aria-controls="pr-all" aria-selected="false" tabindex="-1">分類：{{
                                        props.result.comparison_stats.overall_comparison.category
                                    }}</button>
                            </li>
                        </ul>

                        <!-- 分類：網頁類型 -->
                        <div class="tab-content" id="pr-tabContent">
                            <div class="tab-pane fade show active" id="pr-category" role="tabpanel"
                                aria-labelledby="pr-category-tab">
                                <p class="pr-value">PR {{ 100 - props.result.comparison_stats.percentile_rank }}</p>
                                <p class="d-flex justify-content-center m-0">PR 75 以上網頁的碳排放量＜{{
                                    props.result.comparison_stats.p25_grams
                                }}g , PR 25 以上網頁的碳排放量＜{{ props.result.comparison_stats.p75_grams }}g</p>
                                <div class="container progress-bar" role="progressbar" aria-valuemin="0"
                                    aria-valuemax="100"
                                    :aria-valuenow="100 - props.result.comparison_stats.percentile_rank"
                                    :aria-label="`碳排放評級：PR ${100 - props.result.comparison_stats.percentile_rank}`">
                                    <div class="marker" style="--value: 25">
                                        <span>PR 25</span>
                                    </div>
                                    <div class="marker" style="--value: 75">
                                        <span>PR 75</span>
                                    </div>
                                    <div class="prMarker"
                                        :class="props.result.comparison_stats.percentile_rank < 50 ? 'prMarkerHigh' : 'prMarkerLow'"
                                        :style="{ '--value': 100 - props.result.comparison_stats.percentile_rank }">
                                        <span>本頁碳排放量低於約 {{ 100 - props.result.comparison_stats.percentile_rank }}% 的{{ sampleLabels[comparisonStats.category] ?? '比較樣本' }}</span>
                                    </div>
                                </div>
                            </div>

                            <!-- 分類：all -->
                            <div v-if="props.result.comparison_stats.overall_comparison" class="tab-pane fade"
                                id="pr-all" role="tabpanel" aria-labelledby="pr-all-tab">
                                <p class="pr-value">PR {{ 100 -
                                    props.result.comparison_stats.overall_comparison.percentile_rank }}
                                </p>
                                <p class="d-flex justify-content-center m-0">PR 75 以上網頁的碳排放量＜{{
                                    props.result.comparison_stats.overall_comparison.p25_grams }}g , PR 25 以上網頁的碳排放量＜{{
                                        props.result.comparison_stats.overall_comparison.p75_grams }}g
                                </p>
                                <div class="container progress-bar" role="progressbar" aria-valuemin="0"
                                    aria-valuemax="100"
                                    :aria-valuenow="100 - props.result.comparison_stats.overall_comparison.percentile_rank"
                                    :aria-label="`碳排放評級：PR ${100 - props.result.comparison_stats.overall_comparison.percentile_rank}`">
                                    <div class="marker" style="--value: 25">
                                        <span>PR 25</span>
                                    </div>
                                    <div class="marker" style="--value: 75">
                                        <span>PR 75</span>
                                    </div>
                                    <div class="prMarker"
                                        :class="props.result.comparison_stats.overall_comparison.percentile_rank < 50 ? 'prMarkerHigh' : 'prMarkerLow'"
                                        :style="{ '--value': 100 - props.result.comparison_stats.overall_comparison.percentile_rank }">
                                        <span>本頁碳排放量低於約 {{ 100 - props.result.comparison_stats.overall_comparison.percentile_rank }}% 的綜合樣本</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </template>
                </div>
            </div>
            <NuxtImg v-if="hasEstimate && hasRank" src="/images/image1.jpg" alt=""
                format="webp" sizes="240px lg:27vw xl:324px" class="bgResultRank" />
        </section>
    </div>
</template>

<style scoped>
.result-overview {
    max-width: 74rem;
    margin: auto;
    padding: clamp(1.5rem, 4vw, 3rem) 1rem 0;
    color: #192f25;
}
.overview-header { margin-bottom: 1.5rem; }
.overview-header h1 { font-size: clamp(1.65rem, 4vw, 2.65rem); font-weight: 750; }
.site-host { color: #52675a; margin-bottom: 0; overflow-wrap: anywhere; }
.emission-card {
    border: 1px solid #d8e4db;
    border-radius: 1.25rem;
    padding: clamp(1.25rem, 3vw, 2rem);
}
.emission-card {
    display: grid;
    grid-template-columns: minmax(17rem, 1.2fr) minmax(15rem, 1fr) auto;
    align-items: center;
    gap: 1.5rem;
    background: #eaf4ed;
}
.emission-card h2 { margin: 0; font-size: 1.05rem; font-weight: 700; }
.emission-value { font-size: clamp(2.15rem, 6vw, 4.3rem); line-height: 1.1; margin: 0.5rem 0 0; font-weight: 750; }
.emission-value span { font-size: 0.42em; }
.overview-metrics {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
    margin: 0;
}
.overview-metrics > div { border-inline-start: 1px solid #c3d7ca; padding-inline-start: 1rem; }
.overview-metrics dt { color: #52675a; font-size: 0.85rem; }
.overview-metrics dd { margin-bottom: 0; font-weight: 700; }
.overview-action { justify-self: start; text-align: center; display: inline-block; padding: 0.5rem 0.85rem; border-radius: 0.55rem; background: #296047; color: white; text-decoration: none; }
.overview-action:hover { background: #204e39; color: white; }
.measured-page { margin-top: 0.85rem; font-size: 0.9rem; }
.measured-page summary { cursor: pointer; font-weight: 650; color: #296047; }
.measured-page p { margin: 0.6rem 0 0; }
.measured-page { padding: 0.8rem 1rem; border: 1px solid #d8e4db; border-radius: 0.75rem; }
.measured-url { overflow-wrap: anywhere; }
.unavailable { margin-top: 0.75rem; }
@media (max-width: 900px) {
    .emission-card { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
}
@media (max-width: 600px) {
    .emission-card { grid-template-columns: minmax(0, 1fr); gap: 1rem; }
    .overview-metrics { padding-block: 0.85rem; border-block: 1px solid #c3d7ca; }
    .overview-metrics > div:first-child { border: 0; padding: 0; }
}
</style>

<style scoped lang="scss">
.resultRank {
    position: relative;

    &.has-rank {
        padding-bottom: 160px;
    }

    .bgResultRank {
        position: absolute;
        bottom: 0;
        right: 0;
        user-select: none;
        pointer-events: none;
    }

    p {
        font-size: 20px;
        font-weight: 600;
        color: #2F334A;
    }
}

.carbonRankTitle {
    width: auto;
    display: inline-flex;
    margin: 1rem auto;
    position: relative;

    h2 {
        font-size: clamp(1.8rem, 3vw + 1rem, 2.4rem);
        font-weight: 600;
        color: #212529;
    }

    .toolTip {
        position: absolute;
        left: 100%;
        cursor: pointer;
    }

    .tooltipBox {
        width: 25vw;
        max-width: 320px;
        position: absolute;
        top: 100%;
        left: 1rem;
        background: #2F334A;
        padding: 4px 11px;
        border-radius: 4px;
        margin-left: 16px;
        box-shadow: 4px 4px 8px rgba(0, 0, 0, 0.4);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s;

        p {
            color: white;
            font-size: clamp(12px, 2vw, 18px);
            margin-bottom: 0;
        }
    }

    /* ★ hover 或 focus-within 時顯示 tooltip */
    .toolTip:hover .tooltipBox,
    .toolTip:focus-within .tooltipBox {
        opacity: 1;
        pointer-events: auto;
    }
}

.carbonRankContent {
    .nav-pills .nav-link {
        background-color: #55C8F2;
        color: #212529;
        /* 預設未選中狀態的顏色 */
        padding: 6px 18px;
        font-weight: 600;
    }

    .nav-pills .nav-link.active {
        background-color: #3D435F !important;
        color: #fdfdfd !important;
    }
}

.tab-content .pr-value {
    font-size: clamp(48px, 12vw, 96px);
    font-weight: 900;
    color: #2F334A;
    align-content: center;
    text-align: center;
    margin: 0;
}

$prMarker-width : 160px;

.progress-bar {
    position: relative;
    max-width: 720px;
    height: 24px;
    border-radius: 8px;
    overflow: inherit;
    margin: 2rem auto 4rem auto;

    // 背景色依區間分割
    background: linear-gradient(to right,
            rgb(180, 100, 100) 0%,
            rgb(255, 100, 100) 25%,
            #FFB84D 25%,
            #FFB84D 75%,
            rgb(109, 210, 156) 75%,
            rgb(0, 210, 156) 100%);

    // 動態標記區塊
    .marker {
        position: absolute;
        top: -6px; // 顯示在 bar 上方
        width: 2px;
        height: 16px;
        background: black;

        // 使用自定義屬性 --value (0~100)
        left: calc(var(--value) * 1%);
        transform: translateX(-50%);

        span {
            position: absolute;
            bottom: 100%; // 文字顯示在 marker 上方
            left: 50%;
            transform: translateX(-50%);
            font-size: 12px;
            white-space: nowrap;
        }
    }

    .prMarker {
        position: absolute;
        top: 1rem;
        width: $prMarker-width;
        height: auto;
        padding: 4px 8px;
        white-space: wrap;
        text-align: start;
        border-radius: 6px;
        background-color: #2F334A;
        color: #fdfdfd;
    }

    // 使用自定義屬性 --value (0~100)，再平移寬度＋上方箭頭
    .prMarkerHigh {
        left: calc(var(--value) * 1% - ($prMarker-width * 0.9) - 2px);

        &::after {
            content: "";
            position: absolute;
            top: -6px; // 距離頂部
            right: 8px; // 靠右
            border-width: 0 6px 6px 6px;
            border-style: solid;
            border-color: transparent transparent #2F334A transparent;
        }
    }

    .prMarkerLow {
        left: calc(var(--value) * 1% - 16px + 2px);

        &::after {
            content: "";
            position: absolute;
            top: -6px; // 距離頂部
            left: 8px; // 靠左
            border-width: 0 6px 6px 6px;
            border-style: solid;
            border-color: transparent transparent #2F334A transparent;
        }
    }
}

</style>
