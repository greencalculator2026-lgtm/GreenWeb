<script setup>
useHead({
  title: '網頁碳排放計算器｜網站導覽',
});

definePageMeta({
  layout: 'public'
});

const a11yItems = [
  '提供「跳至主內容」等快速鍵與跳脫連結',
  '網站內容採語意化 HTML 結構（標題階層、段落等）',
  '所有圖片皆提供替代文字（alt）',
  '按鈕、連結與表單皆具備可理解的標籤',
  '色彩對比符合可讀性標準',
  '網站可完全以鍵盤操作，不依賴滑鼠',
  '支援行動裝置操作與響應式版面'
];

// ⭐ 統一改成英文檔名
const mainNav = [
  { title: '首頁', url: '/' },
  { title: '本站資訊', url: '/news' },
  { title: '網際網路永續設計項目頁', url: '/guidelines' },
  { title: '綠色軟體參考手冊', url: '/green-software-handbook-20251121-v1.pdf' }
];

// ⭐ 判斷是否為靜態檔
const isExternalFile = (url = '') => {
  return /\.(pdf|zip|doc|docx|xls|xlsx|ppt|pptx)$/i.test(url);
};
</script>

<template>
  <div class="container mainStyle mx-auto">
    <div class="siteMapStyle text-start mx-auto">
      <h1 class="text-center text-dark mb-4">網站導覽</h1>

      <!-- 網站主選單導覽 -->
      <section aria-labelledby="main-nav-title">
        <h2 id="main-nav-title">網站主選單</h2>

        <ul class="list-group list-group-flush">
          <li
            v-for="item in mainNav"
            :key="item.title"
            class="list-group-item list-group-item-action"
          >
            <!-- ⭐ 靜態檔（PDF） -->
            <a
              v-if="isExternalFile(item.url)"
              :href="item.url"
              target="_blank"
              rel="noopener noreferrer"
              class="d-block"
              :aria-label="`開啟${item.title}（另開新視窗）`"
              tabindex="0"
            >
              {{ item.title }}
            </a>

            <!-- ⭐ 一般頁面 -->
            <NuxtLink
              v-else
              :to="item.url"
              class="d-block"
              :aria-label="`跳轉頁面至${item.title}`"
              tabindex="0"
            >
              {{ item.title }}
            </NuxtLink>
          </li>
        </ul>
      </section>

      <!-- 無障礙使用說明 -->
      <section aria-labelledby="a11y-title">
        <h2 id="a11y-title">無障礙使用說明</h2>

        <ul class="list-group list-group-flush">
          <li
            v-for="(item, index) in a11yItems"
            :key="index"
            class="list-group-item list-group-item-action"
          >
            <span>{{ index + 1 }}. {{ item }}</span>
          </li>
        </ul>
      </section>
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

.siteMapStyle {
  height: auto;
  background-color: white;
  margin-bottom: 3rem;
  padding: 0 2rem;

  h1 {
    margin: 0 0 2rem 0;
  }

  h2 {
    font-size: 1.4rem;
    margin-bottom: 8px;
  }
}
</style>