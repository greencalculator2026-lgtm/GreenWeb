<!-- components/ETC/Tree.vue -->
<script setup>
import { computed } from 'vue'

const props = defineProps({
    total_co2: { type: String, required: true },
    compact: { type: Boolean, default: false },
})

// 將後端傳來的「g」或「mg」字串轉成克 (g)
function parseToGrams(valStr) {
    if (!valStr) return 0
    const v = valStr.replace('<', '').trim()
    if (v.endsWith('mg')) return parseFloat(v) * 0.001
    if (v.endsWith('g')) return parseFloat(v)
    return parseFloat(v) || 0
}

// 每棵台灣紅檜每年平均吸存量：≈ 5.74 kg CO₂／年 → 5740 g／年
// 換算成 克／天：約 5740 ÷ 365 ≈ 15.75 g／天
// 換算成 克／小時：15.75 ÷ 24 ≈ 0.65625 g／小時
const RATE_PER_HOUR = (5740 / 365) / 24  // 約 0.65625

const minutesForOneTree = computed(() => {
    const minutes = parseToGrams(props.total_co2) / RATE_PER_HOUR * 60
    return minutes < 1 ? '不到 1 分鐘' : '約 ' + Math.round(minutes) + ' 分鐘'
})

const trees = computed(() => {
    const co2g = parseToGrams(props.total_co2)
    if (co2g <= 0) return ' ___ '
    // 向上取整，至少要這麼多棵樹才能一小時吸收同等量
    return Math.ceil(co2g / RATE_PER_HOUR)
})
</script>

<template>
    <div class="banner-card" :class="{ 'banner-compact': compact }" role="region" aria-labelledby="treeTitle">
        <!-- 左側文字區 -->
        <div class="text-container">
            <div class="w-auto">
                <template v-if="compact">
                    <h2 id="treeTitle" class="tree-heading">臺灣紅檜碳吸存量換算</h2>
                    <p class="tree-duration">{{ minutesForOneTree }}</p>
                    <p class="note">一棵臺灣紅檜在這段時間的吸存量，約相當於本頁載入一次的排放量（{{ total_co2 }} CO₂e）。</p>
                </template>
                <p v-else id="treeTitle" class="title text-h3">相當於約 {{ trees }} 棵臺灣紅檜一小時的碳吸存量。</p>
                <p v-if="!compact" class="note">
                    （每次載入頁面所排放的 CO₂ 總量：{{ total_co2 }}）
                </p>
                <!-- 資料來源連結 -->
                <a class="source-link" href="https://www.moa.gov.tw/ws.php?id=2501256" target="_blank"
                    rel="noopener noreferrer" aria-label="前往農業部網站（另開新視窗）">
                    資料來源：農業部
                </a>
            </div>
        </div>

        <!-- 右側圖形容器 -->
        <div class="graphic-container" aria-hidden="true">
            <!-- 雲朵1 -->
            <svg id="cloud1" height="300px" width="400px" viewBox="0 0 400 300">
                <polygon points="72,47 117,48 134,68 124,74 82,74 50,68" fill="white" />
                <polygon points="92,60 134,68 124,74 82,74 50,68" fill="#f2f2f2" />
            </svg>

            <!-- 雲朵2 -->
            <svg id="cloud2" height="300px" width="400px" viewBox="0 0 400 300">
                <polygon points="282,137 347,148 354,168 284,184 260,170 250,148" fill="white" />
                <polygon points="354,168 284,184 260,170 250,148" fill="#f1f1f1" />
                <polygon points="354,168 284,184 320,162" fill="#eaeaea" />
            </svg>

            <!-- 樹 (加上 id="tree") -->
            <svg id="tree" height="300px" width="400px" viewBox="0 0 400 300">
                <ellipse cx="188" cy="273" rx="80" ry="20" style="fill:url(#shadow);opacity:0.3;" />
                <ellipse cx="188" cy="273" rx="24" ry="5" style="fill:url(#shadow);" />

                <!-- 樹幹 -->
                <polygon points="182,211 187,211 187,274 180,274" fill="url(#trunkgrad)" />
                <polygon points="187,211 196,211 198,274 187,274" class="brown-dark" />

                <!-- 樹冠 -->
                <polygon points="187,28 154,162 116,159" class="green-lighter" />
                <polygon points="154,162 116,159 155,218" class="green-light" />
                <polygon points="187,28 216,114 154,162" class="green-norm" />
                <polygon points="187,28 216,114 264,162 204,28" class="green-norm" />
                <polygon points="216,114 264,162 223,210" class="green-dark" />
                <polygon points="216,114 223,210 154,162" style="fill:#5c9433" />
                <polygon points="154,162 223,210 188,211" class="green-darker" />
                <polygon points="154,162 188,211 155,218" class="green-darker" />
                <polygon points="200,70 216,114 185,137" class="green-light" />
                <polygon points="216,114 220,167 185,137" style="fill:#588f32" />
                <polygon points="216,114 250,148 220,167" style="fill:#598d33" />

                <!-- 漸層定義 -->
                <linearGradient id="trunkgrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style="stop-color:#996d2e;stop-opacity:1" />
                    <stop offset="100%" style="stop-color:#d5bc79;stop-opacity:1" />
                </linearGradient>
                <radialGradient id="shadow" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                    <stop offset="0%" style="stop-color:#666;stop-opacity:0.7" />
                    <stop offset="100%" style="stop-color:#666;stop-opacity:0" />
                </radialGradient>
            </svg>




        </div>
    </div>
</template>

<style lang="scss" scoped>
/* =========================================
   Banner Card（A + B + 穩定化建議）
   - A：天空色調微呼吸（8s）
   - B：與雲朵同步的淡白光暈（2s / 3s）
   - prefers-reduced-motion 與 will-change
========================================= */


.banner-card {
    display: flex;
    align-items: center;

    /* A：以 CSS 變數驅動的「天空→草地」顏色，供動畫切換 */
    --sky-top: #ccefff;
    --sky-bottom: #e6f9f0;

    /* 底層線性漸層 + 右側樹的聚焦光暈 */
    background:
        radial-gradient(circle at 80% 50%,
            rgba(255, 255, 255, 0.6) 0%,
            rgba(255, 255, 255, 0.2) 30%,
            transparent 60%),
        linear-gradient(to bottom,
            var(--sky-top) 0%,
            var(--sky-bottom) 100%);

    border-radius: 12px;
    padding: 2rem;
    position: relative;
    overflow: hidden;

    /* A：天空色調「呼吸」 */
    animation: skyPulse 8s ease-in-out infinite;
}

/* B：與雲朵呼應的兩層淡白光暈（覆蓋層，不影響互動） */
.banner-card::before,
.banner-card::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;

    /* 兩個光暈，座標對到雲的大致位置（右上） */
    background:
        radial-gradient(200px 120px at calc(100% - 80px) 60px, rgba(255, 255, 255, 0.45), transparent 70%),
        radial-gradient(180px 110px at calc(100% - 140px) 80px, rgba(255, 255, 255, 0.35), transparent 70%);
    opacity: 0.0;
    will-change: opacity;
}

.banner-card::before {
    animation: cloudLight1 2s ease-in-out infinite alternate;
}

.banner-card::after {
    animation: cloudLight2 3s ease-in-out infinite alternate;
}

/* ===== 文字區 ===== */
.text-container {
    width: 50%;
    z-index: 1;
    color: #212529;
    display: flex;
    justify-content: flex-end;

    
    .title {
        font-size: 1.25rem;
        margin-bottom: 0.5rem;
    }

    .text-h3 {
        font-weight: bold;
        line-height: 1.3;
        color: #000;
        margin-top: 1.5rem;
    }

    .note {
        font-size: 1rem;
        line-height: 1.5;
    }
}

/* ===== 圖形區（保持你的設定） ===== */
.graphic-container {
    width: 50%;
    position: relative;
    height: 300px;
    /* 與 SVG 高度一致 */
}

.graphic-container svg {
    position: absolute;
}

/* 雲朵與樹的位置與動態（沿用你的設定） */
#cloud1 {
    top: 10px;
    right: 20px;
    animation: bounce1 2s ease-in-out infinite alternate;
    will-change: transform;
    /* 小建議：啟用 GPU 合成 */
}

#cloud2 {
    top: 10px;
    right: 10px;
    animation: bounce2 3s ease-in-out infinite alternate;
    will-change: transform;
    /* 小建議：啟用 GPU 合成 */
}

#tree {
    bottom: 0;
    right: 0;
    width: 400px;
    height: 300px;
}

/* 多邊形顏色 */
.graphic-container polygon {
    stroke-width: 1;
}

.green-lighter {
    fill: #a5df66;
    stroke: #a5df66;
}

.green-light {
    fill: #79b544;
    stroke: #79b544;
}

.green-norm {
    fill: #619b37;
    stroke: #619b37;
}

.green-dark {
    fill: #54892f;
    stroke: #54892f;
}

.green-darker {
    fill: #3c6720;
    stroke: #3c6720;
}

.brown-dark {
    fill: #996d2e;
}

/* 資料來源連結 */
.source-link {
    position: absolute;
    bottom: 0rem;
    right: 0.1rem;
    font-size: 0.875rem;
    color: #212529;
    text-decoration: underline;
}

/* ===== 動畫關鍵影格 ===== */
@keyframes bounce1 {
    from {
        transform: translateY(0);
    }

    to {
        transform: translateY(-24px);
    }
}

@keyframes bounce2 {
    from {
        transform: translateY(0);
    }

    to {
        transform: translateY(-26px);
    }
}

/* A：天空色調呼吸 */
@keyframes skyPulse {
    0% {
        --sky-top: #ccefff;
        --sky-bottom: #e6f9f0;
    }

    50% {
        --sky-top: #cbeeff;
        --sky-bottom: #e9fbf4;
    }

    /* 亮一點、微偏綠 */
    100% {
        --sky-top: #ccefff;
        --sky-bottom: #e6f9f0;
    }
}


/* B：雲光暈明滅（和 bounce1/2 同節奏） */
@keyframes cloudLight1 {
    from {
        opacity: .05;
    }

    to {
        opacity: .18;
    }
}

@keyframes cloudLight2 {
    from {
        opacity: .03;
    }

    to {
        opacity: .15;
    }
}

/* ===== RWD：對齊你原來的雲/樹位移，並同步調整光暈座標 ===== */
@media (max-width: 600px) {
    .banner-card {
        padding: 1rem;

        // .text-container .note {
        //     display: none;
        // }

        .text-container .title {
            font-size: 1rem;
        }

        .graphic-container {
            #cloud1 {
                right: -120px;
            }

            #cloud2 {
                right: -100px;
            }

            #tree {
                right: -140px;
            }
        }
    }

    /* B：小螢幕時，將光暈跟著往右外移，避免壓到文字 */
    .banner-card::before,
    .banner-card::after {
        background:
            radial-gradient(200px 120px at calc(100% + 40px) 60px, rgba(255, 255, 255, 0.45), transparent 70%),
            radial-gradient(180px 110px at calc(100% - 20px) 80px, rgba(255, 255, 255, 0.35), transparent 70%);
    }
}

/* ===== 小建議：尊重使用者「減少動態」偏好 ===== */
@media (prefers-reduced-motion: reduce) {

    .banner-card,
    .banner-card::before,
    .banner-card::after,
    #cloud1,
    #cloud2 {
        animation: none !important;
        transition: none !important;
    }
}

.banner-compact {
    padding: clamp(1.2rem, 3vw, 2rem);
    gap: clamp(0.75rem, 3vw, 2rem);
    border: 1px solid #d3e7db;
    border-radius: 1.25rem;
}

.banner-compact .text-container {
    flex: 1;
    min-width: 0;
    justify-content: flex-start;
}

.banner-compact .tree-heading {
    font-size: 0.95rem;
    font-weight: 700;
    color: #315c48;
    margin: 0;
}

.tree-duration {
    font-size: clamp(1.8rem, 5vw, 3rem);
    line-height: 1.15;
    font-weight: 750;
    color: #194b35;
    margin: 0.45rem 0;
}

.banner-compact .note {
    max-width: 32em;
    color: #365348;
    margin-bottom: 0.65rem;
}

.banner-compact .source-link {
    position: static;
    display: inline-block;
    color: #315c48;
    text-underline-offset: 0.18em;
}

.banner-compact .graphic-container {
    flex: 0 1 21rem;
    width: min(42%, 21rem);
    height: auto;
    aspect-ratio: 4 / 3;
}

.banner-compact .graphic-container #tree,
.banner-compact .graphic-container #cloud1,
.banner-compact .graphic-container #cloud2 {
    inset: 0;
    width: 100%;
    height: 100%;
}

.banner-compact .graphic-container #tree {
    transform-origin: 47% 91%;
    animation: tree-sway 5s ease-in-out infinite alternate;
}

@keyframes tree-sway {
    from { transform: rotate(-2deg); }
    to { transform: rotate(2deg); }
}

@media (max-width: 575px) {
    .banner-compact { flex-direction: column; align-items: stretch; }
    .banner-compact .text-container { width: 100%; }
    .banner-compact .graphic-container {
        flex: none;
        width: min(100%, 15rem);
        align-self: center;
    }
}

@media (prefers-reduced-motion: reduce) {
    .banner-compact .graphic-container #tree { animation: none; }
}
</style>
