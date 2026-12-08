<script setup>
const props = defineProps({
    result: { type: Object, required: true }
})

const labels = { js: 'JavaScript', font: '字型', img: '圖片', html: 'HTML', css: 'CSS', other: '其他' }

const resources = computed(() => {
    const grams = props.result.grams_by_type_raw ?? {}
    const entries = Object.entries(grams).filter(([, value]) => Number.isFinite(value) && value > 0)
    const total = entries.reduce((sum, [, value]) => sum + value, 0)
    return entries.sort((a, b) => b[1] - a[1]).map(([key, value]) => ({
        key,
        label: labels[key] ?? key,
        size: props.result.totals?.[key] ?? '—',
        grams: value.toLocaleString('zh-TW', { maximumSignificantDigits: 3 }),
        share: value / total * 100
    }))
})
</script>

<template>
    <div class="container resource-data">
        <h2>網頁數據</h2>
        <p class="resource-description">依各類資源的估算排放量排序。橫條顯示各類資源占總排放量的比例。</p>
        <p v-if="!resources.length">目前沒有可顯示的資源數據。</p>
        <ul v-else class="resource-list">
            <li v-for="item in resources" :key="item.key">
                <div class="resource-info">
                    <strong>{{ item.label }}</strong>
                    <span>{{ item.size }}</span>
                    <span>{{ item.grams }} g CO₂e</span>
                    <span>{{ item.share.toFixed(1) }}%</span>
                </div>
                <div class="resource-track" aria-hidden="true"><span :style="{ width: item.share + '%' }"></span></div>
            </li>
        </ul>
    </div>
</template>

<style scoped>
.resource-data { max-width: 68rem; }
.resource-description { color: #52675a; }
.resource-list { list-style: none; margin: 0; padding: 0; border: 1px solid #d8e4db; border-radius: 1rem; background: #fff; }
.resource-list li { padding: 0.95rem 1.2rem; }
.resource-list li + li { border-top: 1px solid #e6eee8; }
.resource-info { display: grid; grid-template-columns: 1.3fr 1fr 1fr 4rem; gap: 0.6rem; align-items: baseline; }
.resource-info span { text-align: right; color: #385447; font-variant-numeric: tabular-nums; }
.resource-track { height: 0.35rem; margin-top: 0.55rem; border-radius: 1rem; background: #e7efea; }
.resource-track span { display: block; height: 100%; border-radius: inherit; background: #4e8968; }
@media (max-width: 480px) {
    .resource-info { font-size: 0.84rem; grid-template-columns: 1fr auto auto auto; gap: 0.4rem; }
    .resource-list li { padding-inline: 0.75rem; }
}
</style>
