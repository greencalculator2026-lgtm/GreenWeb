// nuxt.config.ts
const isDevelopment = process.env.NODE_ENV === 'development'
const localApiOrigin = process.env.NUXT_DEV_API_ORIGIN || 'http://127.0.0.1:8001'

export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  devtools: { enabled: true },
  pages: true,
  ssr: true,

  serverDir: './server',

  devServer: {
    host: '0.0.0.0',
    port: 3000, // ← 你現在是打 3000，就先跟實際 port 對齊
  },

  css: [
    'bootstrap/dist/css/bootstrap.min.css',
    '~/assets/styles/main.scss',
  ],

  plugins: [
    { src: '~/plugins/bootstrap.client.js', mode: 'client' },
  ],

  modules: [
    'nuxt-security',       // ← 確定這行有、而且有安裝套件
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
    backendOrigin: '',
    devApiOrigin: isDevelopment ? localApiOrigin : '',
    public: {
      apiBase: '/api',
      apiUrl: isDevelopment ? '' : 'https://greenweb.moda.gov.tw',
    },
  },

  routeRules: {
    '/': { swr: isDevelopment ? false : 300 },
  },

  // ===== 這一段是關鍵：nuxt-security 設定 =====
  security: {
    // 啟用 SSR nonce，會自動幫所有 <script>/<style>/<link> 加 nonce
    nonce: true,
    // 前台頁面不需要提供跨網域讀取，避免輸出 Access-Control-Allow-Origin: *
    corsHandler: false,

    // 弱掃來源由 Cloudflare 傳入；僅略過 Nuxt 的 rate limiter。
    // Laravel /api 路由上的 throttle middleware 不受此設定影響。
    rateLimiter: {
      ipHeader: 'cf-connecting-ip',
      whiteList: [
        '60.250.120.175',
        '60.250.120.176',
      ],
    },

    headers: {
      contentSecurityPolicy: {
        "upgrade-insecure-requests": !isDevelopment,
        // 你原本 Nginx 的 CSP 大致搬過來
        "default-src": ["'self'"],

        "script-src": [
          "'self'",
          "https://cdn.jsdelivr.net",
          "https://code.jquery.com",
          "https://static.cloudflareinsights.com",
          "https://www.googletagmanager.com",
          "https://www.google.com",
          "https://www.gstatic.com",
          // 嚴格 CSP 的關鍵：
          "'strict-dynamic'",
          "'nonce-{{nonce}}'",
        ],

        "style-src": [
          "'self'",
          isDevelopment ? "'unsafe-inline'" : "'nonce-{{nonce}}'",
          "https://cdnjs.cloudflare.com",
          "https://cdn.jsdelivr.net",
          "https://fonts.googleapis.com",
          "http://localhost:3000",
        ],
        // 保留 template 內既有 style="" / :style 相容性，降低畫面變動風險
        "style-src-attr": ["'unsafe-inline'"],

        "font-src": [
          "'self'",
          "data:",
          "https://cdnjs.cloudflare.com",
          "https://cdn.jsdelivr.net",
          "https://fonts.gstatic.com",
        ],

        "img-src": [
          "'self'",
          "data:",
          "blob:",
          "https://storage.googleapis.com",
        ],

        "connect-src": [
          "'self'",
          "https://storage.googleapis.com",
          "https://api.thegreenwebfoundation.org",
          "https://www.google-analytics.com",
          "https://www.google.com",
          "http://localhost:3000",
          "ws://localhost:3000",
        ],

        "frame-src": [
          "'self'",
          "https://storage.googleapis.com",
          "https://*.google.com",
          "https://www.recaptcha.net",
        ],

        "frame-ancestors": ["'none'"],
        "form-action": ["'self'"],
      },
    },
  },
});
