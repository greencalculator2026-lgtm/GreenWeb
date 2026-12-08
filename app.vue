<script setup>
import { useHead } from '#imports';

useHead({
  title: '網頁碳排放計算器｜瞭解你的網站對環境的影響',
  htmlAttrs: {
    lang: 'zh-Hant', // 設定語系（WCAG 2.1 3.1.1 要求）
  },
  meta: [
    // ====== 基本 SEO ======
    { name: 'robots', content: 'index, follow' },
    { name: 'description', content: '透過網頁碳排放計算器，快速估算任何網站在瀏覽與設計時產生的碳排放量，提升對環境永續的意識。' },
    { name: 'keywords', content: '碳排放, 網頁碳排, 永續網站, 網站碳足跡, 綠色網站, sustainability, carbon footprint' },
    { name: 'author', content: '網頁碳排放計算器開發團隊' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1' },
    { charset: 'utf-8' },

    // ====== Open Graph (社群平台分享) ======
    { property: 'og:title', content: '網頁碳排放計算器｜瞭解你的網站對環境的影響' },
    { property: 'og:description', content: '計算並了解你的網站運作對地球環境的碳排放影響。' },
    { property: 'og:type', content: 'website' },
    // { property: 'og:url', content: 'https://yourdomain.com/' }, // 修改為實際網站網址
    { property: 'og:image', content: '/public/images/logo.svg' },
    // { property: 'og:locale', content: 'zh_TW' },

    // ====== Twitter Cards ======
    // { name: 'twitter:card', content: 'summary_large_image' },
    // { name: 'twitter:title', content: '網頁碳排放計算器' },
    // { name: 'twitter:description', content: '快速檢測網站碳排放量，推動綠色設計與永續網路。' },
    // { name: 'twitter:image', content: 'https://yourdomain.com/og-image.webp' },

    // ====== 無障礙與漸進式增強 ======
    { name: 'theme-color', content: '#2F334A' }, // 為瀏覽器與行動裝置設定主題顏色
    // { name: 'color-scheme', content: 'light dark' }, // 支援深淺色主題
    { name: 'application-name', content: '網頁碳排放計算器' },
  ],

  link: [
    // ====== 網站圖示 ======
    { rel: 'icon', type: 'image/svg', href: '/images/logo.svg' },
    { rel: 'apple-touch-icon', sizes: '180x180', href: '/images/logo.svg' },
    // { rel: 'manifest', href: '/site.webmanifest' }, // 若有 PWA 支援
  ],

  // ====== 結構化資料（JSON-LD，可選，提升搜尋引擎理解） ======
  // script: [
  //     {
  //         type: 'application/ld+json',
  //         children: JSON.stringify({
  //             '@context': 'https://schema.org',
  //             '@type': 'WebApplication',
  //             name: '網頁碳排放計算器',
  //             url: 'https://yourdomain.com/',
  //             description: '提供網站碳排放量估算服務，促進永續網頁設計。',
  //             applicationCategory: 'Utility',
  //             operatingSystem: 'All',
  //             inLanguage: 'zh-Hant',
  //         }),
  //     },
  // ],
});
</script>

<template>
  <NuxtLayout>
    <NuxtLoadingIndicator />
    <NuxtPage />
  </NuxtLayout>
</template>