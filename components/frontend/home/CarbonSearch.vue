<script setup>
const mainTitleContent = '網際網路已是現代生活不可或缺的一部分，但其隱藏的碳排放問題卻常被忽視。為了更直觀地了解網頁瀏覽或設計對環境的影響。本網站開發了「網頁碳排計算器」來計算網頁運行的碳排放，藉此提升社會對於數位行為及環境影響的認識。'

import { ArrowRight, Info, Link2, X } from 'lucide-vue-next'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const urlInput = ref('')
const isLoading = ref(false)
const errorMessage = ref('')
const inputRef = ref(null)
const router = useRouter()

let recaptchaScriptPromise

function loadRecaptcha(siteKey) {
    if (!import.meta.client) return Promise.reject(new Error('安全驗證只能在瀏覽器中執行'))
    if (window.grecaptcha?.enterprise) return Promise.resolve()
    if (recaptchaScriptPromise) return recaptchaScriptPromise

    recaptchaScriptPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.src = `https://www.google.com/recaptcha/enterprise.js?render=${encodeURIComponent(siteKey)}`
        script.async = true
        script.defer = true
        script.onload = resolve
        script.onerror = () => reject(new Error('無法載入安全驗證服務'))
        document.head.appendChild(script)
    })

    return recaptchaScriptPromise
}

async function getRecaptchaToken() {
    const config = await $fetch('/api/v1/recaptcha-config')
    if (!config?.enabled) return null
    if (!config.site_key || !config.action) throw new Error('安全驗證設定不完整')

    await loadRecaptcha(config.site_key)

    return await new Promise((resolve, reject) => {
        window.grecaptcha.enterprise.ready(async () => {
            try {
                resolve(await window.grecaptcha.enterprise.execute(config.site_key, {
                    action: config.action,
                }))
            } catch (error) {
                reject(error)
            }
        })
    })
}

// 標準化 URL
function normalizeUrl(input) {
    if (!input) return ''

    // 移除空白、換行、不可見控制字元
    let s = input.trim().replace(/[\u0000-\u001F\u007F]/g, '')

    if (!/^https?:\/\//i.test(s)) {
        s = 'https://' + s
    }

    let url
    try {
        url = new URL(s)
    } catch {
        return ''
    }

    // hostname 統一小寫，避免 Safari、Android 差異
    url.hostname = url.hostname.toLowerCase()

    // 移除 default port
    if ((url.protocol === 'http:' && url.port === '80') ||
        (url.protocol === 'https:' && url.port === '443')) {
        url.port = ''
    }

    // path 的一致化處理：保留根目錄，但避免多個 trailing slash
    if (url.pathname !== '/') {
        url.pathname = url.pathname.replace(/\/+$/, '')
        if (!url.pathname.startsWith('/')) {
            url.pathname = '/' + url.pathname
        }
    }

    // 最終輸出確保以 / 結尾（後端較易處理，並減少不同裝置產生差異）
    if (!url.pathname.endsWith('/')) {
        url.pathname += '/'
    }

    return url.toString()
}

// 驗證 URL
const validateUrl = () => {
    if (!urlInput.value.trim()) {
        errorMessage.value = '請輸入網址'
        inputRef.value?.focus()
        return false
    }

    // 先執行 normalizeUrl 再驗證
    const normalized = normalizeUrl(urlInput.value)
    if (!normalized) {
        errorMessage.value = '請輸入有效的網址'
        return false
    }

    // 寫回統一格式，保持輸入框與 POST 完全一致
    urlInput.value = normalized
    errorMessage.value = ''
    return true
}

// 整合 POST 與標準化
const handleSubmit = async () => {
    if (isLoading.value) return

    errorMessage.value = ''

    if (!validateUrl()) return
    inputRef.value?.blur() //關閉手機鍵盤

    try {
        // 呼叫 Nuxt server API POST
        isLoading.value = true

        const tokenResponse = await $fetch('/api/v1/compute-token', {
            credentials: 'same-origin',
        })

        // 後端常常需要完整 URL，因此需避免自動被 encode
        const recaptchaToken = await getRecaptchaToken()
        const payload = {
            url: urlInput.value,
            submission_token: tokenResponse.token,
            ...(recaptchaToken ? { recaptcha_token: recaptchaToken } : {}),
        }

        const res = await $fetch('/api/v1/compute', {
            method: 'POST',
            body: payload,
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
            }
        })

        if (typeof res?.page_uuid !== 'string' || !res.page_uuid) {
            errorMessage.value = '暫時無法取得量測編號，請稍後再試。'
            return
        }

        await router.push({
            path: '/carbonResult',
            query: { pageUuid: res.page_uuid }
        })

    } catch (e) {
        const status = e?.statusCode ?? e?.response?.status
        const code = e?.data?.error
        if (status === 429) {
            errorMessage.value = '目前已達查詢頻率或額度限制，請稍後再試。'
        } else if (code === 'COMPUTE_IP_BUSY') {
            errorMessage.value = '同一網路已有量測在處理，請稍後再試。'
        } else if (code === 'COMPUTE_TOKEN_INVALID' || code === 'RECAPTCHA_FAILED' || code === 'RECAPTCHA_REQUIRED') {
            errorMessage.value = '安全驗證未完成，請重新整理後再試。'
        } else if (e?.data?.errors?.url) {
            errorMessage.value = '無法使用這個網址，請確認網址包含 http:// 或 https://，且可公開瀏覽。'
        } else {
            errorMessage.value = '暫時無法送出量測，請稍後再試。'
        }
    } finally {
        isLoading.value = false
    }
}

function showUrlStart(event) {
    event.target.scrollLeft = 0
}

function clearUrl() {
    urlInput.value = ''
    errorMessage.value = ''
    inputRef.value?.focus()
}

</script>

<template>
    <div class="container-fluid row mainStyle p-0">
        <div class="col-md-6 offset-md-1 mt-5">
            <!-- Search 畫面 -->
            <div class="w-100">
                <h1>網頁碳排放計算器</h1>
                <p>{{ mainTitleContent }}</p>
            </div>

            <div class="carbonSearch">
                <form @submit.prevent="handleSubmit" class="measurement-form" role="search"
                    aria-label="網站碳排放檢測表單" :aria-busy="isLoading">
                    <div class="url-field" :class="{ 'url-field-invalid': errorMessage }">
                        <Link2 class="url-icon" :size="22" aria-hidden="true" />
                        <div class="url-input-group">
                            <label for="measurement-url">網頁網址</label>
                            <input id="measurement-url" ref="inputRef" v-model="urlInput" type="text"
                                inputmode="url" autocomplete="url" autocapitalize="off" :spellcheck="false"
                                placeholder="https://example.com" aria-required="true"
                                :aria-invalid="Boolean(errorMessage)"
                                :aria-describedby="errorMessage ? 'urlHelp urlError' : 'urlHelp'"
                                :readonly="isLoading" @input="errorMessage = ''" @blur="showUrlStart" />
                        </div>
                        <button v-if="urlInput" type="button" class="clear-btn" aria-label="清除網址"
                            :disabled="isLoading" @click="clearUrl">
                            <X :size="19" aria-hidden="true" />
                        </button>
                    </div>

                    <button id="search" type="submit" class="btnSearch" :disabled="isLoading">
                        <span v-if="isLoading" class="submit-spinner" aria-hidden="true"></span>
                        <span>{{ isLoading ? '送出中…' : '開始量測' }}</span>
                        <ArrowRight v-if="!isLoading" :size="19" aria-hidden="true" />
                    </button>
                </form>
                <p id="urlHelp" class="visually-hidden">請輸入可公開瀏覽的網頁網址</p>
                <p v-if="errorMessage" id="urlError" class="measurement-error" role="alert">
                    <Info :size="18" aria-hidden="true" />
                    <span>{{ errorMessage }}</span>
                </p>
            </div>
        </div>

        <div class="col-md-5 d-none d-md-block container-fluid carbonSearchImage">
            <NuxtImg src="/images/BG01.jpg" alt="搜尋區域裝飾圖" format="webp" sizes="768px" aria-hidden="true">
            </NuxtImg>
        </div>
    </div>

</template>

<style scoped lang="scss">
.mainStyle {
    padding-top: 120px;

    @media screen and (min-width: 768px) {
        padding-top: 0;
    }
}

.mainStyle h1,
.mainStyle p {
    color: black;
}

.visually-hidden {
    position: absolute !important;
    height: 1px;
    width: 1px;
    overflow: hidden;
    clip: rect(1px, 1px, 1px, 1px);
    white-space: nowrap;
}

.carbonSearch {
    max-width: 800px;
    margin: clamp(2rem, 6vw, 5rem) auto 2.5rem;
}

.measurement-form {
    display: flex;
    gap: 0.65rem;
    align-items: stretch;
}

.url-field {
    display: flex;
    flex: 1;
    align-items: center;
    min-width: 0;
    gap: 0.7rem;
    padding: 0.65rem 0.75rem;
    border: 1px solid #b8cabc;
    border-radius: 1rem;
    background: #fff;
    box-shadow: 0 4px 14px #2448300a;
}

.url-field:focus-within {
    border-color: #386a4e;
    box-shadow: 0 0 0 3px #386a4e30;
}

.url-field-invalid {
    border-color: #a13232;
}

.url-icon {
    flex-shrink: 0;
    color: #386a4e;
}

.url-input-group {
    flex: 1;
    min-width: 0;
}

.url-input-group label {
    display: block;
    font-size: 0.78rem;
    font-weight: 700;
    color: #4e6355;
}

.url-input-group input {
    scroll-margin-top: 6rem;
    display: block;
    width: 100%;
    min-width: 0;
    border: 0;
    outline: 0;
    padding: 0;
    background: transparent;
    color: #192d21;
    font-size: 1rem;
    line-height: 1.5;
}

.url-input-group input:not(:focus) {
    text-overflow: ellipsis;
}

.clear-btn {
    display: grid;
    place-items: center;
    flex: 0 0 2.75rem;
    width: 2.75rem;
    height: 2.75rem;
    min-width: 2.75rem;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: #38624a;
}

.clear-btn svg {
    display: block;
    width: 1.125rem;
    height: 1.125rem;
}

.clear-btn:hover:not(:disabled) {
    background: #edf3ee;
}

.btnSearch {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    min-width: 8.75rem;
    min-height: 3rem;
    padding: 0.65rem 0.9rem;
    border: 0;
    border-radius: 1rem;
    background: #296047;
    color: #fff;
    font-size: 1rem;
    font-weight: 700;
    white-space: nowrap;
}

.btnSearch:hover:not(:disabled) {
    background: #204e39;
}

.btnSearch:focus-visible,
.clear-btn:focus-visible {
    outline: 2px solid #24583f;
    outline-offset: 3px;
}

.btnSearch:disabled {
    background: #4e6a59;
}

.submit-spinner {
    width: 1rem;
    height: 1rem;
    border: 2px solid #ffffff65;
    border-top-color: white;
    border-radius: 50%;
    animation: submit-spin 0.8s linear infinite;
}

@keyframes submit-spin {
    to { transform: rotate(360deg); }
}

.carbonSearch .measurement-error {
    display: flex;
    gap: 0.4rem;
    align-items: flex-start;
    color: #a13232;
    margin: 0.65rem 0 0;
    font-size: 0.9rem;
}

.measurement-error svg {
    flex-shrink: 0;
}

@media (max-width: 575px) {
    .measurement-form {
        flex-direction: column;
    }

    .btnSearch {
        align-self: stretch;
    }
}

@media (prefers-reduced-motion: reduce) {
    .submit-spinner {
        animation: none;
    }
}

.carbonSearchImage {
    overflow-x: hidden;

    img {
        -webkit-user-drag: none;
        user-select: none;
        pointer-events: none;
    }
}
</style>
