<script setup>
import { computed } from 'vue';
useHead({
    title: '軟體碳排強度(SCI)計算器｜計算結果',
    meta: [
        // ====== 基本 SEO ======
        { name: 'description', content: '透過軟體碳排強度(SCI)計算器，快速估算任何軟體在瀏覽與使用時產生的碳排放量，提升對環境永續的意識。' },
        { name: 'keywords', content: '碳排放, 碳排強度, 軟體碳排, 軟體碳足跡, 綠色軟體, sustainability, carbon footprint' },

        // ====== Open Graph (社群平台分享) ======
        { property: 'og:title', content: '軟體碳排強度(SCI)計算器｜瞭解你的軟體對環境的影響' },
        { property: 'og:description', content: '計算並了解你的軟體運作對地球環境的碳排放影響。' },

        // ====== 無障礙與漸進式增強 ======
        { name: 'application-name', content: '軟體碳排強度(SCI)計算器' },
    ]
});

definePageMeta({
    layout: 'appreport'
})

// 可透過 NUXT_PUBLIC_API_URL 設定 API 來源，路徑由頁面加上。
const { public: { apiUrl } } = useRuntimeConfig();
const route = useRoute();
const uuid = computed(() => route.params.uuid);

// 建立完整的 API URL
const apiURL = computed(() => {
    if (!uuid.value) return '';
    // 注意：這裡的路徑要符合您在 routes/api.php 中定義的
    return `${apiUrl}/api/records/${uuid.value}`;
});

// 使用 useFetch 獲取資料
// { lazy: true } 表示頁面不會等待資料載入完成才顯示，會先顯示 loading 狀態
const { data: responseData, pending, error, refresh } = await useFetch(apiURL, {
    lazy: true,
    // watch: [apiURL] 確保當 apiUrl 變化時重新抓取
    watch: [apiURL]
});

// 根據後端 API 回傳的 status 和 useFetch 的狀態，計算出一個統一的頁面狀態
const pageStatus = computed(() => {
    if (pending.value) return 'loading';
    if (error.value) {
        // API 回傳 4xx 或 5xx 錯誤時，useFetch 會將其放入 error 物件
        // error.value.data 包含了 API 回傳的 JSON body
        return error.value.data?.status || 'network_error';
    }
    if (responseData.value) {
        // API 回傳 2xx 成功時
        return responseData.value.status;
    }
    return 'unknown';
});

// 頁面標題
const resultTitle = computed(() => {
    switch (pageStatus.value) {
        case 'success': return '軟體碳排強度(SCI) 計算結果';
        case 'failed': return '資料處理失敗';
        case 'pending': return '紀錄處理中';
        case 'loading': return '正在載入結果...';
        case 'not_found': return '找不到紀錄';
        case 'network_error': return '網路連線錯誤';
        default: return '發生錯誤';
    }
});

// 格式化成功時要顯示的資料
const displayItems = computed(() => {
    if (pageStatus.value !== 'success' || !responseData.value?.data) {
        return [];
    }
    const data = responseData.value.data;
    const toFixedOrNA = (val, dp) => (val !== null && val !== undefined) ? Number(val).toFixed(dp) : 'N/A';
    const toPercentOrNA = (val) => (val !== null && val !== undefined) ? `${(Number(val) * 100).toFixed(1)} %` : 'N/A';
    const toIntOrNA = (val) => (val !== null && val !== undefined) ? parseInt(val, 10) : 'N/A';
    const formatEmissionValue = (val) => {
        if (val === null || val === undefined) return 'N/A';
        const num = Number(val);
        return `每小時 ${num.toFixed(6)} kgCO2`;
        // if (num < 1) {
        //     // 轉成公克
        //     return `每小時 ${(num * 1000).toFixed(4)} gCO2`;
        // } else if (num >= 1000) {
        //     // 轉成公噸
        //     return `每小時 ${(num / 1000).toFixed(4)} tCO2`;
        // } else {
        //     // 維持公斤
        //     return `每小時 ${num.toFixed(4)} kgCO2`;
        // }
    };

    const baseInfoItems = [
        { label: '作業系統', value: data.client_os },
        { label: '設備型號', value: data.device_model || '未提供' },
        { label: '檢測目標程式', value: data.measured_app_name }
    ];

    // 若 OS 為 Windows 才加入「計算時長」
    if (data.client_os?.toLowerCase() === 'windows') {
        baseInfoItems.push({ label: '計算時長', value: `${toIntOrNA(data.duration_seconds)} 秒` });
    }

    return [
        {
            title: '基本資訊',
            items: baseInfoItems
        },
        {
            title: '使用 <span class="highlight">EMAPS</span> 提供之即時碳強度的計算結果',
            items: [
                { label: '軟體碳排強度 (eMaps)', value: formatEmissionValue(data.emissions_emaps) },
                { label: '電力排碳係數 (eMaps)', value: data.factor_emaps ? `${toFixedOrNA(data.factor_emaps, 4)} kgCO2/kWh` : 'N/A' },
                { label: '係數來源', value: 'EMAPS 即時電力排碳係數', url: 'https://app.electricitymaps.com/zone/TW/72h/hourly' }
            ]
        },
        {
            title: '使用 <span class="highlight">台灣經濟部能源署</span> 提供之年度係數的計算結果',
            items: [
                { label: '軟體碳排強度 (MOEA)', value: formatEmissionValue(data.emissions_moea) },
                { label: '電力排碳係數 (MOEA)', value: data.factor_moea ? `${toFixedOrNA(data.factor_moea, 4)} kgCO2/kWh` : 'N/A' },
                { label: '係數來源', value: '台灣經濟部能源署（MOEA）2024年電力排碳係數', url: 'https://www.moeaea.gov.tw/ecw/populace/content/ContentDesc.aspx?menu_id=26678' }
            ]
        }
    ];

    // return [
    //     // --- 基本資訊 ---
    //     { label: '應用程式', value: data.measured_app_name },
    //     { label: '作業系統', value: data.client_os },
    //     { label: '設備型號', value: data.device_model || '未提供' },

    //     // --- 碳排計算 (eMaps) ---
    //     { label: '總碳排 (eMaps)', value: `${toFixedOrNA(data.emissions_emaps, 4)} gCO2` },
    //     { label: '碳排係數 (eMaps)', value: data.factor_emaps ? `${toFixedOrNA(data.factor_emaps, 4)} gCO2/kWh` : 'N/A' },
    //     { label: '係數來源 (eMaps)', value: data.source_emaps || '未提供' },

    //     // --- 碳排計算 (MOEA) ---
    //     { label: '總碳排 (MOEA)', value: `${toFixedOrNA(data.emissions_moea, 4)} gCO2` },
    //     { label: '碳排係數 (MOEA)', value: data.factor_moea ? `${toFixedOrNA(data.factor_moea, 4)} gCO2/kWh` : 'N/A' },
    //     { label: '係數來源 (MOEA)', value: data.source_moea || '未提供' },

    //     // --- 時間與持續 ---
    //     { label: '測量開始時間', value: data.started_at || '未提供' },
    //     { label: '測量結束時間', value: data.ended_at || '未提供' },
    //     { label: '持續時間', value: `${toIntOrNA(data.duration_seconds)} 秒` },
    //     { label: '預估持續時間', value: data.estimated_duration_hours !== null ? `${data.estimated_duration_hours} 小時` : 'N/A' },

    //     // --- 功耗與硬體 ---
    //     { label: '軟體計算邊界', value: data.software_boundary || '未提供' },
    //     { label: '平均 CPU 使用率', value: toPercentOrNA(data.cpu_avg_percentage) },
    //     { label: 'CPU 功耗', value: data.cpu_power_consumption !== null ? `${toFixedOrNA(data.cpu_power_consumption, 4)} W` : 'N/A' },
    //     { label: '設備功耗', value: data.device_power_consumption !== null ? `${toFixedOrNA(data.device_power_consumption, 4)} W` : 'N/A' },
    //     { label: '電量持續百分比', value: toPercentOrNA(data.duration_power_percentage) },

    //     // --- 電池與設備壽命 ---
    //     { label: '電池總容量', value: data.battery_total_capacity_wh !== null ? `${toFixedOrNA(data.battery_total_capacity_wh, 2)} Wh` : 'N/A' },
    //     { label: '電池健康度', value: toPercentOrNA(data.battery_health_percentage) },
    //     { label: '設備總壽命', value: data.device_total_lifespan_hours !== null ? `${data.device_total_lifespan_hours} 小時` : 'N/A' },
    //     { label: '設備隱含碳排', value: data.embodied_carbon_emissions !== null ? `${toFixedOrNA(data.embodied_carbon_emissions, 4)} gCO2` : 'N/A' },
    // ];
});

</script>

<template>
    <div class="container mx-auto px-5 resultRank">
        <h1 class="text-center text-dark pb-4">軟體碳排強度(SCI) 計算結果</h1>

        <div v-if="pageStatus === 'loading'" class="status-view">
            <div class="spinner"></div>
            <p>正在從伺服器獲取您的碳排放報告...</p>
        </div>

        <div v-else-if="pageStatus === 'pending'" class="status-view">
            <p>您的紀錄仍在排隊處理中，這通常只需要幾秒鐘。</p>
            <button @click="refresh" class="refresh-button">手動重新整理</button>
        </div>

        <div v-else-if="pageStatus === 'not_found'" class="status-view error-view">
            <p>無法找到對應的紀錄。</p>
            <p class="tip">請檢查您所訪問的連結是否正確。</p>
        </div>

        <div v-else-if="pageStatus === 'network_error'" class="status-view error-view">
            <p>無法連線到伺服器。</p>
            <p class="tip">請檢查您的網路連線並重試。</p>
        </div>

        <div v-else-if="pageStatus === 'failed'" class="status-view error-view">
            <p>資料未能完成驗證，請稍後重新整理或確認量測連結。</p>
        </div>

        <div v-else-if="pageStatus === 'success'" class="row justify-content-center">
            <div v-for="(group, index) in displayItems" :key="group.title"
                :class="['mb-4', index === 0 ? 'col-12' : 'col-12 col-md-6']">
                <div class="status-view" role="group" :aria-label="group.title" tabindex="0">
                    <h3 class="text-dark" v-html="group.title"></h3>

                    <ul class="m-0 p-0">
                        <li v-for="item in group.items" :key="item.label" class="list-unstyled mb-3">
                            <p class="m-0"><strong>{{ item.label }}：</strong></p>
                            <p v-if="item.url">
                                <a :href="item.url" target="_blank" rel="noopener noreferrer">{{ item.value }}</a>
                            </p>
                            <p v-else>{{ item.value }}</p>
                        </li>
                    </ul>
                </div>
            </div>
        </div>

        <div v-else class="status-view error-view">
            <p>發生未預期的錯誤，請稍後再試。</p>
        </div>

        <!-- 隱私權政策 -->
        <NuxtLink to="/carbonResult/app/privacyPolicy" target="_blank">
            <button class="status-view privacyPolicy" aria-label="隱私權政策" tabindex="0">
                隱私權政策
            </button>
        </NuxtLink>
    </div>
</template>

<!-- <template>
    <div class="result-page-container">
        <div class="result-card">
            <header class="card-header">
                <h1>{{ resultTitle }}</h1>
            </header>

            <main class="card-body">
                <div v-if="pageStatus === 'loading'" class="status-view">
                    <div class="spinner"></div>
                    <p>正在從伺服器獲取您的碳排放報告...</p>
                </div>

                <div v-else-if="pageStatus === 'pending'" class="status-view">
                    <p>您的紀錄仍在排隊處理中，這通常只需要幾秒鐘。</p>
                    <button @click="refresh" class="refresh-button">手動重新整理</button>
                </div>

                <div v-else-if="pageStatus === 'not_found'" class="status-view error-view">
                    <p>無法找到對應的紀錄。</p>
                    <p class="tip">請檢查您所訪問的連結是否正確。</p>
                </div>

                <div v-else-if="pageStatus === 'network_error'" class="status-view error-view">
                    <p>無法連線到伺服器。</p>
                    <p class="tip">請檢查您的網路連線並重試。</p>
                </div>

                <div v-else-if="pageStatus === 'failed'" class="status-view error-view">
                    <p>資料未能完成驗證，請稍後重新整理或確認量測連結。</p>
                </div>

                <div v-else-if="pageStatus === 'success'" class="success-view">
                    <ul class="result-list">
                        <li v-for="item in displayItems" :key="item.label">
                            <span class="label">{{ item.label }}</span>
                            <span class="value">{{ item.value }}</span>
                        </li>
                    </ul>
                </div>

                <div v-else class="status-view error-view">
                    <p>發生未預期的錯誤，請稍後再試。</p>
                </div>
            </main>

            <footer class="card-footer">
                <p>感謝您為綠色網路盡一份心力！</p>
            </footer>
        </div>
    </div>
</template> -->

<style lang="scss" scoped>
.resultRank {
    padding-top: 60px;
    padding-bottom: 60px;

    h1 {
        font-size: clamp(1.8rem, 3vw + 1rem, 3rem);
    }

    p {
        font-size: 20px;
        font-weight: 600;
        color: #2F334A;
    }
}

.status-view {
    position: relative;
    height: 100%;
    word-break: break-all;
    color: #2F334A !important;
    font-size: 24px;
    text-align: center;

    border: 1px solid #2F334A;
    border-radius: 6px;
    box-shadow: -1px 2px 2px 1px #4C5D87;
    padding: 1rem;

    h3 {
        font-size: clamp(1.5rem, 2vw + 0.8rem, 2rem);
        margin: 1rem 0;
        overflow-wrap: break-word;
        text-wrap: balance;
        word-break: keep-all;
    }

    p,
    a {
        color: #2F334A;
        font-size: clamp(1rem, 2vw + 0.5rem, 1.6rem);
        font-weight: 400;
        overflow-wrap: break-word;
        text-wrap: balance;
        word-break: keep-all;
    }

    a {
        text-decoration: underline;
    }

    a:hover {
        text-decoration: none;
    }
}

:deep(.highlight) {
    color: #4C5D87;
    font-weight: 600;
}

.privacyPolicy {
    width: 100%;
    font-weight: 600;
}

.privacyPolicy:active {
    background-color: #2F334A;
    color: white !important;
}
</style>

<!-- <style lang="scss" scoped>
.result-page-container {
display: flex;
justify-content: center;
align-items: flex-start;
min-height: 100vh;
background-color: #f0f4f8;
padding: 2rem 1rem;
font-family: 'Inter', 'Noto Sans TC', sans-serif;
}

.result-card {
width: 100%;
max-width: 600px;
background: #ffffff;
border-radius: 12px;
box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
overflow: hidden;
display: flex;
flex-direction: column;
}

.card-header {
background-color: #a4bab8;
/* Teal */
color: white;
padding: 1.5rem 2rem;
text-align: center;
border-bottom: 4px solid #8b9f9d;
/* Darker Teal */
}

.card-header h1 {
margin: 0;
font-size: 1.5rem;
font-weight: 600;
}

.card-body {
padding: 2rem;
flex-grow: 1;
}

.status-view {
text-align: center;
color: #333;
padding: 2rem 0;
}

.status-view p {
margin: 0 0 1rem;
font-size: 1.1rem;
}

.status-view .tip {
font-size: 0.9rem;
color: #666;
}

.error-view {
color: #c53030;
/* Red */
}

.error-details {
background-color: #fff5f5;
border: 1px solid #f56565;
color: #c53030;
padding: 1rem;
border-radius: 8px;
text-align: left;
white-space: pre-wrap;
word-break: break-all;
font-family: 'Courier New', Courier, monospace;
font-size: 0.85rem;
margin-top: 1rem;
}

.spinner {
margin: 0 auto 1.5rem;
border: 6px solid #e0e0e0;
border-top: 6px solid #00796b;
border-radius: 50%;
width: 50px;
height: 50px;
animation: spin 1s linear infinite;
}

@keyframes spin {
0% {
transform: rotate(0deg);
}

100% {
transform: rotate(360deg);
}
}

.refresh-button {
background-color: #00796b;
color: white;
border: none;
padding: 0.75rem 1.5rem;
border-radius: 8px;
font-size: 1rem;
cursor: pointer;
transition: background-color 0.2s;
}

.refresh-button:hover {
background-color: #004d40;
}


.success-view {
animation: fadeIn 0.5s ease-in-out;
}

@keyframes fadeIn {
from {
opacity: 0;
transform: translateY(10px);
}

to {
opacity: 1;
transform: translateY(0);
}
}

.result-list {
list-style: none;
padding: 0;
margin: 0;
}

.result-list li {
display: flex;
justify-content: space-between;
padding: 1rem 0;
border-bottom: 1px solid #e2e8f0;
font-size: 1rem;
}

.result-list li:last-child {
border-bottom: none;
}

.result-list .label {
color: #4a5568;
font-weight: 500;
}

.result-list .value {
color: #1a202c;
font-weight: 600;
text-align: right;
}

.card-footer {
background-color: #f7fafc;
color: #718096;
text-align: center;
padding: 1rem;
font-size: 0.875rem;
border-top: 1px solid #e2e8f0;
}

.card-footer p {
margin: 0;
}
</style> -->
