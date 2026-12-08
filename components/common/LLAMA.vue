<!-- components/ETC/LLAMA.vue -->
<script setup>
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import Loading from '~/components/common/Loading.vue'

const props = defineProps({
    result: { type: Object, required: true }
})

/** 只給模型前五個「建議的 id（title 或 建議-n）」並要求每個建議輸出一段淺白輔助說明 */
function buildHelperPrompt(r) {
    const recs = Array.isArray(r?.recommendations) ? r.recommendations : []
    if (!recs.length) {
        return '請用繁體中文輸出一段話：目前沒有可用的 Lighthouse 建議。'
    }

    // 取前 5 個，並移除空白標題；若沒有 title， fallback 為「建議-n」
    const top5 = recs.slice(0, 3)
    const ids = top5.map((rec, i) => {
        const raw = (rec?.title ?? '').toString().trim()
        return raw || `建議-${i + 1}`
    })

    return [
        'Developer actions only. One line per item: "<ID>: short how-to (2–3 actions, tools/frameworks ok)". Keep concise, no intro/outro, no explanations. Total ≤130 words. End with <END>.',
        'Items:',
        ...ids.map(id => `- ${id}`)
    ].join('\n')

}

const prompt = computed(() => buildHelperPrompt(props.result ?? {}))


/* ---------- 呼叫 Ollama （/api/generate） ---------- */
const output = ref('')
const error = ref('')
const loading = ref(false)
let controller = null

async function callLLM() {
    const text = (prompt.value || '').trim()
    if (!text) return

    // 中斷前一次請求
    if (controller) controller.abort()
    controller = new AbortController()

    error.value = ''
    output.value = ''
    loading.value = true

    // 手動逾時（例如 120 秒）
    const TIMEOUT_MS = 480000
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

    try {
        const res = await $fetch('/api/v1/llama/generate', {
            method: 'POST',
            signal: controller.signal,
            body: {
                model: 'llama3:8b',
                prompt: text,
                stream: false,
                options: { num_ctx: 2048, temperature: 0.3, num_thread: 4, num_predict: 128, stop: ['<END>'] }
            }
        })

        if (res.success) {
            output.value = res.response || '目前暫無可用資料，請稍後再試。'
        } else {
            error.value = res.error
        }
    } catch (e) {
        if (e && e.name === 'AbortError') return
        error.value = String(e?.message || '請求失敗，請稍後再試')
    } finally {
        clearTimeout(timer)
        loading.value = false
        controller = null
    }

}

/* 分段規則：以空白行分段；段內保留單行換行，供樣式首行縮排使用 */
const paragraphs = computed(() => {
    const text = (output?.value ?? '').trim()
    if (!text) return []
    return text
        .split(/\n{2,}/g)
        .map(s => s.replace(/\s+$/g, '').replace(/^\s+/g, ''))
})

/* result 改變就自動請求 */
watch(prompt, (val) => {
    if (val) callLLM()
}, { immediate: true })

onBeforeUnmount(() => {
    if (controller) controller.abort()
})
</script>

<template>
    <div class="llm">
        <h1 class="text-center text-dark mt-md-0 pb-3">Actions for Developer</h1>
        <div v-if="loading" class="loading-second">
            <Loading />
        </div>


        <div v-if="!loading && error" class="llm-error">⚠️ {{ error }}</div>

        <div v-if="!loading && output" class="article-wrap">
            <article class="article">
                <div class="article__content">
                    <p v-for="(para, i) in paragraphs" :key="i" v-text="para"></p>
                </div>

                <!-- 生成附註（可保留一致性） -->
                <footer class="article__note">
                    以上內容由 Llama 3 8B 輔助生成
                </footer>
            </article>
        </div>
    </div>
</template>

<style lang="scss" scoped>
/* 保留你原本的變數與樣式 */
.llm {
    --surface-1: hsl(188, 28%, 97%);
    --surface-2: hsl(188, 24%, 94%);
    --text-1: hsl(198, 24%, 16%);
    --text-2: hsl(198, 14%, 44%);
    --accent: hsl(190, 48%, 34%);
    --border: hsl(190, 22%, 84%);
    --shadow: rgba(0, 0, 0, .06);

    .llm-error {
        color: #b00020;
        white-space: pre-wrap;
        background: #fff5f5;
        border: 1px solid #ffd6d6;
        border-radius: 10px;
        padding: 10px 12px;
        font-size: 14px;
    }
}

.article-wrap {
    background: var(--surface-1);
    border: 1px solid var(--border);
    border-radius: 16px;
    box-shadow: 0 8px 30px var(--shadow);
    padding: clamp(16px, 2.8vw, 28px);
}

.article {
    padding: 1rem;
    margin-inline: auto;
    color: var(--text-1);
    overflow: hidden;


    /* 每段：首行縮排 + 保留段內換行 */
    .article__content p {
        margin: 0 0 0.9em;
        line-height: 1.85;
        font-size: clamp(15px, 1.12rem, 18px);
        white-space: pre-wrap;
        /* 段內單個換行視為換行 */
        word-break: break-word;
        overflow-wrap: anywhere;
        text-indent: 2em;
        /* ★ 段落首行縮排 */
    }

    /* 若有想避免縮排的特定段落，可在資料前置加前綴再於此移除縮排（可選）
     .article__content p.is-heading { text-indent: 0; font-weight: 600; } */

    /* 其餘你原先的強調、連結、hr、code 保留（若日後轉 markdown 會用得到） */
    em,
    i {
        font-style: italic;
    }

    strong,
    b {
        font-weight: 700;
    }

    hr {
        border: none;
        border-top: 1px dashed var(--border);
        margin: 1.8em 0;
        opacity: .8;
    }

    a {
        color: var(--accent);
        text-decoration: underline;
        text-underline-offset: 2px;

        &:hover {
            text-decoration-thickness: 2px;
        }
    }

    code {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
        background: rgba(0, 0, 0, .04);
        border: 1px solid var(--border);
        padding: .08em .35em;
        border-radius: 6px;
        font-size: .95em;
    }

    pre {
        margin: 1em 0;
        background: rgba(0, 0, 0, .04);
        border: 1px solid var(--border);
        border-radius: 10px;
        padding: 12px 14px;
        overflow: auto;
    }

    @media (max-width: 640px) {
        .article__content p {
            line-height: 1.9;
        }
    }
}

::selection {
    background: rgba(255, 236, 179, .9);
}

.article__note {
    margin-top: 1.6em;
    font-size: 0.85rem;
    color: var(--text-2);
    text-align: center;
    /* 右下角顯示 */
    font-style: italic;
    opacity: 0.85;
}
</style>
