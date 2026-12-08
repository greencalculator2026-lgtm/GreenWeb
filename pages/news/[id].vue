<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useRuntimeConfig } from '#app'

definePageMeta({ layout: 'public' })

const config = useRuntimeConfig()
const apiUrl = config.public.apiUrl
const apiBase = `${apiUrl}/api`

const route = useRoute()
const gainId = computed(() => route.params.id)

// 呼叫 gainDetail API
const { data: response, pending, error } = useFetch(
  () => `${apiBase}/gains/${gainId.value}`,
  {
    headers: { Accept: 'application/json' },
    watch: [gainId],
  }
)

// 從 API 回應中提取 data
const article = computed(() => response.value?.data || null)

// 後端現在已回傳整理好的 attachments：
// [
//   {
//     file_desc: 'attachments/...',
//     file_name: 'xxx.pdf',
//     file_url: 'https://storage.googleapis.com/...signed...',
//     expires_at: '...'
//   }
// ]
const attachments = computed(() => {
  const raw = article.value?.attachments
  if (!Array.isArray(raw)) return []

  return raw
    .map((it) => ({
      url: it?.file_url || '',
      name: it?.file_name || it?.file_desc || '附件',
      path: it?.file_desc || '',
    }))
    .filter((a) => a.url)
})

const isImageUrl = (url) => {
  if (!url || typeof url !== 'string') return false
  const noQuery = url.split('?')[0].toLowerCase()
  return /\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i.test(noQuery)
}

const isPdfUrl = (url) => {
  if (!url || typeof url !== 'string') return false
  const noQuery = url.split('?')[0].toLowerCase()
  return /\.pdf$/i.test(noQuery)
}

// 動態設定 <head> 標題
useHead(() => ({
  title: article.value ? `${article.value.title}｜本站資訊` : '載入中...｜本站資訊'
}))
</script>

<template>
  <div class="container mainStyle mx-auto">
    <div v-if="pending">
      <p class="text-center fs-4">載入中...</p>
    </div>

    <div v-else-if="error || !article">
      <div class="newsList list-group text-start mx-auto text-center">
        <h1 class="text-danger">資訊不存在</h1>
        <p class="fs-4 mb-4">找不到您要查詢的資訊。</p>
        <NuxtLink to="/">返回首頁</NuxtLink>
      </div>
    </div>

    <div v-else>
      <div class="newsList list-group text-start mx-auto">
        <h1>{{ article.title }}</h1>

        <div class="text-start fs-4 mb-4" v-html="article.detail"></div>

        <!-- 附件列表 -->
        <div v-if="attachments.length" class="mb-4">
          <ul class="list-group">
            <li
              v-for="(att, idx) in attachments"
              :key="idx"
              class="list-group-item border-0 p-0"
            >
              <!-- 圖片 -->
              <template v-if="isImageUrl(att.url)">
                <img
                  :src="att.url"
                  :alt="att.name"
                  class="w-100 my-2"
                  loading="lazy"
                />
              </template>

              <!-- PDF -->
              <template v-else-if="isPdfUrl(att.url)">
                <a
                  :href="att.url"
                  class="btn btn-success fs-5 w-100 p-4 mt-5"
                  target="_blank"
                  rel="noopener noreferrer"
                  :aria-label="`開啟PDF-${att.name}（另開新視窗）`"
                  tabindex="0"
                >
                  開啟：{{ att.name }}（另開新視窗）
                </a>
              </template>

              <!-- 其他附件 -->
              <template v-else>
                <p class="fw-bold fs-5 mb-2">附件：</p>
                <a
                  :href="att.url"
                  class="btn btn-success"
                  target="_blank"
                  rel="noopener noreferrer"
                  :aria-label="`下載檔案-${att.name}（另開新視窗）`"
                  tabindex="0"
                >
                  下載檔案-{{ att.name }}（另開新視窗）
                </a>
              </template>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.mainStyle {
  height: auto;
  padding-top: 60px;

  @media screen and (min-width: 768px) {
    width: 75%;
    max-width: 992px;
  }
}

.newsList {
  height: auto;
  background-color: white;
  margin-bottom: 3rem;
  padding: 0 2rem;

  h1 {
    margin: 0 0 2rem 0;
  }

  iframe {
    border: 1px solid #212529;
    border-radius: 6px;
  }
}

:deep(.newsList img) {
  width: 100% !important;
  max-width: 100% !important;
  object-fit: cover;
  height: auto;
  display: block;
  margin-top: 2rem;
  border: 1px solid #212529;
  border-radius: 6px;

  -webkit-user-drag: none;
  user-select: none;
  pointer-events: none;

  @media screen and (min-width: 768px) {
    max-width: 720px !important;
  }
}

:deep(.ql-align-center) {
  text-align: center;
}

:deep(.ql-size-large) {
  font-size: clamp(1.2rem, 2vw, 1.68rem);
}

:deep(.ql-size-small) {
  font-size: clamp(0.9rem, 2vw, 1.26rem);
}

:deep(.newsList p) {
  font-size: clamp(1rem, 2vw, 1.4rem);
}
</style>