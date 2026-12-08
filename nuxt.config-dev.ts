// nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',

  devtools: { enabled: true },
  pages: true,
  ssr: true,

  serverDir: './server',

  devServer: {
    host: '0.0.0.0',
    port: 3000,
    https: false,
  },

  css: [
    'bootstrap/dist/css/bootstrap.min.css',
    '~/assets/styles/main.scss',
  ],

  plugins: [
    { src: '~/plugins/bootstrap.client.js', mode: 'client' },
  ],

  modules: [
    'nuxt-security',
    '@nuxt/image',
    'nuxt-gtag',
  ],

  gtag: {
    id: 'G-1PZ71SX8Q2',
  },

  image: {
    screens: {
      xs: 0,
      sm: 575,
      md: 767,
      lg: 991,
      xl: 1199,
      xxl: 1399,
    },
    domains: [
      'storage.googleapis.com',
      'carbon2025.storage.googleapis.com',
      'greenweb.moda.gov.tw',
    ],
  },

  runtimeConfig: {
    public: {
      apiBase: '/api',
      apiUrl: 'http://localhost:8000',
    },
  },

  routeRules: {
    '/': { swr: false },
  },

  security: {
    nonce: false,
    headers: {
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    },
  },
})