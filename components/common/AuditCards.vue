<script setup>
import { ref, watch, computed } from 'vue'

const props = defineProps({
    items: { type: Array, default: () => [] }
})

const flipped = ref([])
watch(() => props.items, (arr) => {
    flipped.value = Array.isArray(arr) ? Array(arr.length).fill(false) : []
}, { immediate: true })




function toggle(i) { flipped.value[i] = !flipped.value[i] }
function onKeydown(e, i) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(i) } }

function parseDesc(s = '') {
    // 例："...流量。[瞭解...](https://...)。"
    const m = s.match(/^(.*)\[([^\]]+)\](?:\([^)]+\))?(.*)$/)
    if (!m) return { before: s, linkText: '', after: '' }
    return { before: m[1], linkText: m[2], after: m[3] }
}

function safeHref(u) {
    if (!u) return null
    try {
        const base = typeof window !== 'undefined' ? window.location.origin : 'http://localhost'
        const url = new URL(u, base)
        return /^(https?:)$/i.test(url.protocol) ? url.href : null
    } catch { return null }
}

const parsedList = computed(() => props.items.map(it => parseDesc(it.description)))
const urlList = computed(() => props.items.map(it => safeHref(it.learn_more_url)))
const guidelineUrlList = computed(() => props.items.map(it => {
    // 例：把 2.4.1 映射到你的知識庫網址
    // if (!it.guideline_number) return null
    // return `https://docs.example.com/guidelines/${encodeURIComponent(it.guideline_number)}`
    return safeHref(it.guideline_number) // 先沿用你的版本
}))
</script>

<template>
    <div class="cards-grid">
        <div class="card" v-for="(item, idx) in items" :key="item.audit_id ?? idx"
            :class="{ 'is-flipped': flipped[idx] }" role="button" tabindex="0"
            :aria-pressed="flipped[idx] ? 'true' : 'false'" :aria-describedby="`tip-${idx}`" @click="toggle(idx)"
            @keydown="onKeydown($event, idx)">

            <div class="content">

                <!-- Front：效益與節省 -->
                <section class="face face--front front" aria-label="效益與節省">
                    <header class="face__header">
                        <img src="" alt="關閉" width="24" height="24" />
                        <h3 class="face__title">效益與節省</h3>
                    </header>

                    <dl class="kpis">
                        <div class="kpi" v-if="item.display_value">
                            <dt class="kpi__label">效益指標</dt>
                            <dd class="kpi__value"><span class="value">{{ item.display_value }}</span></dd>
                        </div>

                        <div class="kpi" v-if="item.fcp_saving_ms != null">
                            <dt class="kpi__label">首次內容繪製（First Contentful Paint）可節省</dt>
                            <dd class="kpi__value"><span class="value">{{ item.fcp_saving_ms }}</span><span
                                    class="unit">ms</span></dd>
                        </div>

                        <div class="kpi" v-if="item.lcp_saving_ms != null">
                            <dt class="kpi__label">最大內容繪製（Largest Contentful Paint）可節省</dt>
                            <dd class="kpi__value"><span class="value">{{ item.lcp_saving_ms }}</span><span
                                    class="unit">ms</span></dd>
                        </div>
                    </dl>
                </section>

                <!-- Back：建議與描述 -->
                <section class="face face--back back" aria-label="建議與描述">

                    <header class="face__header">
                        <span class="badge">{{ item.category || 'Recommendation' }}</span>
                        <div class="heading">
                            <h3 class="face__title">{{ item.suggestion }}</h3>
                            <svg class="bookmark" height="15" width="15" viewBox="0,0,256,256" aria-hidden="true"
                                fill="#20c997">
                                <g transform="scale(8,8)">
                                    <path d="M25,27l-9,-6.75l-9,6.75v-23h18z"></path>
                                </g>
                            </svg>
                        </div>
                    </header>

                    <div class="face__body">
                        <p class="desc">
                            {{ parsedList[idx].before }}
                            <template v-if="parsedList[idx].linkText">
                                [
                                <a v-if="urlList[idx]" :href="urlList[idx]" target="_blank"
                                    rel="noopener noreferrer nofollow" @click.stop>{{ parsedList[idx].linkText }}</a>
                                <template v-else>{{ parsedList[idx].linkText }}</template>
                                ]
                            </template>
                        </p>
                    </div>


                    <div class="face__body" v-if="item.guideline_suggestion">
                        <p class="desc">
                            {{ item.guideline_suggestion }}。
                            <template v-if="guidelineUrlList[idx]">
                                [<a :href="guidelineUrlList[idx]" target="_blank" rel="noopener noreferrer nofollow"
                                    @click.stop>進一步瞭解此項指引</a>]
                            </template>
                            <template v-else>[進一步瞭解此項指引]</template>
                        </p>
                    </div>

                    <!-- 新增：自訂 tooltip（放在 .content 之外，才不會跟著翻轉） -->
                    <div class="card-tooltip" :id="`tip-${idx}`" role="tooltip">點擊翻面</div>


                </section>

            </div>


        </div>
        <!-- /card -->
    </div>
</template>

<style lang="scss" scoped>
/* ========== Cards Grid：淺色＋低飽和藍綠主題（HSL） ========== */
.cards-grid {
    --surface-1: hsl(188, 28%, 97%);
    /* 主面板底：很淺的藍綠 */
    --surface-2: hsl(188, 24%, 94%);
    /* 內層區塊：略深一階 */
    --text-1: hsl(198, 24%, 18%);
    /* 主要文字：冷灰 */
    --text-2: hsl(198, 14%, 44%);
    /* 次要文字 */
    --accent: hsl(190, 48%, 34%);
    /* 重點藍綠（數值/icon） */
    --accent-2: hsl(188, 48%, 92%);
    /* 輕薄重點底色 */
    --border: hsl(190, 22%, 84%);
    /* 細邊框 */
    --shadow: rgba(10, 36, 42, .06);
    /* 淺陰影 */

    display: grid;
    grid-template-columns: repeat(1, minmax(0, 1fr));
    gap: 16px;

    @media (min-width: 700px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

/* ========== Card ========== */
.card {
    width: 100%;
    aspect-ratio: 190 / 120;
    /* 新比例 */
    perspective: 1000px;
    position: relative;
    transform-style: preserve-3d;
    cursor: pointer;
    /* 點擊互動感 */

    @media (max-width: 1024px) {
        aspect-ratio: 190 / 200;
    }

    @media (max-width: 768px) {
        aspect-ratio: 190 / 210;
    }

    @media (max-width: 375px) {
        aspect-ratio: 190 / 250;
    }


    /* 觸控按下壓感（僅在 can-hover: none 時啟用） */
    @media (hover: none) and (pointer: coarse) {
        &:active .content {
            transform: rotateY(var(--press-tilt, 0deg)) scale(.995);
        }
    }

    /* 點擊翻面（由 class 控制，不再用 hover） */
    &.is-flipped .content {
        transform: rotateY(180deg);
    }

    /* 鍵盤可見焦點 */
    &:focus-visible {
        outline: 2px solid color-mix(in hsl, var(--accent) 60%, white);
        outline-offset: 2px;
        border-radius: 12px;
    }

    /* ========== Content（翻面核心容器） ========== */
    .content {
        /* 放慢翻面速度 */
        --flip-dur: 720ms;
        --flip-ease: cubic-bezier(.2, .8, .2, 1);

        --pad: 16px;
        --gap: 12px;
        --radius: 12px;
        --title-size: clamp(14px, 1.3vw, 16px);
        --text-size: 0.9rem;

        position: relative;
        width: 100%;
        height: 100%;
        transform-style: preserve-3d;
        transition: transform var(--flip-dur) var(--flip-ease);
        box-shadow: 0 1px 6px var(--shadow);
        border-radius: var(--radius);
        transform: translateZ(0);

        /* 兩面共用 */
        .face {
            position: absolute;
            inset: 0;
            background-color: var(--surface-1);
            color: var(--text-1);
            border: 1px solid var(--border);
            border-radius: var(--radius);
            overflow: hidden;
            backface-visibility: hidden;
            -webkit-backface-visibility: hidden;
            z-index: 1;

            display: grid;
            grid-template-rows: auto 1fr;
            gap: var(--gap);
            padding: var(--pad);

            .face__header {
                display: grid;
                gap: 8px;
            }

            .face__title {
                font-size: var(--title-size);
                font-weight: 700;
                line-height: 1.25;
                margin: 0;
                color: var(--text-1);
                letter-spacing: .2px;
            }
        }

        /* === Front（效益） === */
        .face--front {
            transform: rotateY(180deg);

            .face__header {
                grid-template-columns: auto 1fr;
                grid-template-areas: "icon title";
                align-items: center;

                .face__icon {
                    grid-area: icon;
                    width: 44px;
                    height: 44px;
                    color: var(--accent);
                    fill: currentColor !important;
                    stroke: currentColor !important;
                    filter: drop-shadow(0 1px 2px var(--shadow));
                }

                .face__title {
                    grid-area: title;
                }
            }

            .kpis {
                margin: 0;
                padding: 0;
                list-style: none;
                display: grid;
                grid-auto-rows: min-content;
                row-gap: 8px;
                font-size: var(--text-size);
                font-variant-numeric: tabular-nums;

                @media (max-width: 768px) {
                    font-size: 0.7rem;
                }


                .kpi {
                    display: grid;
                    grid-template-columns: 1fr auto;
                    align-items: center;
                    column-gap: 12px;
                    padding: 8px 10px;
                    border: 1px solid var(--border);
                    border-radius: 10px;
                    background: var(--surface-2);
                }

                .kpi__label {
                    color: var(--text-2);
                    margin: 0;
                }

                .kpi__value {
                    margin: 0;
                    text-align: right;
                    white-space: nowrap;

                    .value {
                        font-weight: 600;
                        color: var(--accent);
                    }

                    .unit {
                        margin-left: 4px;
                        font-size: 12px;
                        color: var(--text-2);
                    }
                }
            }

            @media (max-width: 480px) {
                .face__header {
                    grid-template-columns: 1fr;

                    .face__icon {
                        display: none;
                    }
                }

                .kpis .kpi {
                    grid-template-columns: 1fr;
                    row-gap: 2px;
                    text-align: left;

                    .kpi__value {
                        text-align: left;
                    }
                }
            }
        }

        /* === Back（建議） === */
        .face--back {

            /* 若仍有 .bg-glow 節點則隱藏（已取消光暈） */
            .bg-glow {
                display: none !important;
            }

            .face__header {
                z-index: 2;

                .badge {
                    background-color: var(--accent-2);
                    color: var(--accent);
                    padding: 2px 10px;
                    border-radius: 999px;
                    width: fit-content;
                    font-size: 11px;
                    line-height: 20px;
                    border: 1px solid var(--border);
                }

                .heading {
                    display: grid;
                    grid-template-columns: 1fr auto;
                    align-items: start;
                    gap: 8px;

                    .bookmark {
                        width: 16px;
                        height: 16px;
                        color: var(--accent);
                        fill: currentColor !important;
                        filter: drop-shadow(0 1px 1px var(--shadow));
                    }
                }
            }

            .face__body {
                z-index: 2;
                background-color: var(--surface-2);
                border: 1px solid var(--border);
                border-radius: var(--radius);
                box-shadow: 0 1px 4px var(--shadow);
                padding: calc(var(--pad) - 2px);
                display: grid;
                grid-template-rows: 1fr;
                position: relative;
                min-height: 0;

                .desc {
                    margin: 0;
                    color: var(--text-1);
                    font-size: var(--text-size);
                    line-height: 1.55;
                    overflow: auto;
                    padding-right: 4px;

                    /* 連結統一樣式：兩段描述都適用 */
                    a {
                        color: var(--accent);
                        text-decoration: underline;
                        text-underline-offset: 2px;
                        text-decoration-thickness: 1.5px;
                        transition: color .2s ease, box-shadow .2s ease;
                        border-radius: 4px; // 方便 focus ring 圓角
                    }

                    a:hover {
                        color: var(--text-1);
                    }

                    a:focus-visible {
                        outline: none;
                        /* Safari OK 的做法：用 box-shadow 當 focus ring */
                        box-shadow: 0 0 0 3px rgba(0, 0, 0, 0), 0 0 0 3px color-mix(in srgb, var(--accent) 35%, transparent);
                    }
                }

                &::after {
                    content: "";
                    position: absolute;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    height: 20px;
                    pointer-events: none;
                    background: linear-gradient(to bottom, rgba(0, 0, 0, 0), var(--surface-2));
                    border-bottom-left-radius: var(--radius);
                    border-bottom-right-radius: var(--radius);
                }
            }

            @media (max-width: 480px) {
                padding: 12px;

                .face__body {
                    padding: 10px;
                }
            }
        }

    }
}



/* ========== 無障礙：偏好減少動效 ========== */
@media (prefers-reduced-motion: reduce) {
    .card {
        .content {
            transition: none !important;
        }

        &.is-flipped .content {
            transform: none !important;
        }
    }
}


/* ===== 自訂 Tooltip：桌機 hover / 鍵盤 focus 顯示，Safari OK ===== */
.card {
    position: relative;
    /* 你已經有，但再強調一次是為了定位 tooltip */
}

/* 預設隱藏 */
.card-tooltip {
    position: absolute;
    top: 8px;
    right: 8px;
    max-width: 220px;
    padding: 6px 10px;
    font-size: 12px;
    line-height: 1.4;
    background: rgb(241, 231, 171);
    color: var(--text-1);
    border: 1px solid var(--border);
    border-radius: 8px;
    // box-shadow: 0 2px 10px var(--shadow);
    pointer-events: none;
    /* 不阻擋點擊翻面 */
    opacity: 0;
    transform: translateY(-4px);
    transition: opacity .18s ease, transform .18s ease;
    z-index: 3;
    /* 高於 .content（z-index:1） */
    white-space: nowrap;
    /* 不換行，想換行可移除或改為 normal */
}

/* 尖角：左下 ↙（不帶陰影） */
.card-tooltip::after {
    content: "";
    position: absolute;
    bottom: -6px;
    /* 向下突出 */
    left: 6px;
    /* 貼左邊 */
    transform: rotate(-135deg);
    width: 10px;
    height: 10px;
    background: rgb(241, 231, 171);
    border-left: 1px solid var(--border);
    border-top: 1px solid var(--border);
    z-index: 2;
    /* 壓在陰影上方 */
    pointer-events: none;
}

/* 只有「可 hover 的裝置」顯示：桌機 */
@media (hover: hover) and (pointer: fine) {

    .card:hover .card-tooltip,
    .card:focus-visible .card-tooltip {
        opacity: 1;
        transform: translateY(0);
    }
}

/* 鍵盤使用者：已在 :focus-visible 顯示 tooltip */
.card:focus-visible {
    outline: 2px solid color-mix(in hsl, var(--accent) 60%, white);
    outline-offset: 2px;
    border-radius: 12px;
}

/* 減少動效偏好：直接顯示/隱藏 */
@media (prefers-reduced-motion: reduce) {
    .card-tooltip {
        transition: none;
    }
}
</style>
