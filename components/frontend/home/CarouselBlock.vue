<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import Loading from '~/components/common/Loading.vue'

const config = useRuntimeConfig()
const swipers = ref([])
const loading = ref(true)
const error = ref(null)
const carouselId = 'carouselIndexIndicators'

// 控制輪播播放狀態
const isPaused = ref(false)
let carouselInstance = null

const fallbackImage = '/images/image1.jpg'

onMounted(async () => {
  try {
    const res = await fetch(`${config.public.apiUrl}/api/public/swipers?limit=5`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)

    const data = await res.json()
    const items = Array.isArray(data.swipers) ? data.swipers : []

    swipers.value = items.map((item) => ({
      ...item,
      imageUrl: item.imageUrl || '',
      imageError: false,
    }))
  } catch (err) {
    console.error('[Carousel] fetch failed:', err)
    error.value = err
  } finally {
    loading.value = false

    if (process.client) {
      const { Carousel } = await import('bootstrap')
      const carouselEl = document.querySelector(`#${carouselId}`)

      if (carouselEl) {
        carouselInstance =
          Carousel.getInstance(carouselEl) ||
          new Carousel(carouselEl, {
            interval: 5000,
            ride: false,
            pause: false,
            touch: true,
            wrap: true,
            keyboard: true,
          })

        carouselInstance.cycle()
      }
    }
  }
})

onBeforeUnmount(() => {
  if (carouselInstance) {
    carouselInstance.dispose()
    carouselInstance = null
  }
})

const toggleCarousel = () => {
  if (!carouselInstance) return

  if (isPaused.value) {
    carouselInstance.cycle()
  } else {
    carouselInstance.pause()
  }

  isPaused.value = !isPaused.value
}

const handleImageError = (idx) => {
  if (!swipers.value[idx]) return
  swipers.value[idx].imageError = true
}
</script>

<template>
  <div class="container carouselBlock align-content-center">
    <!-- 載入中骨架 -->
    <div v-if="loading" class="rounded-4 borderStyleLight">
      <Loading class="h-100" />
    </div>

    <!-- 請求錯誤或無資料時的 fallback -->
    <div v-else-if="error || !swipers.length" :id="carouselId" class="carousel slide">
      <div class="carousel-inner rounded-4 borderStyleLight">
        <div class="carousel-item active">
          <img
            :src="fallbackImage"
            class="d-block w-100"
            alt="永續網站形象圖"
            loading="eager"
            draggable="false"
          >
        </div>
      </div>
    </div>

    <!-- 正常顯示 -->
    <div v-else :id="carouselId" class="carousel slide">
      <div class="carousel-inner rounded-4 borderStyleLight">
        <div
          v-for="(item, idx) in swipers"
          :key="item.id"
          :class="['carousel-item', { active: idx === 0 }]"
        >
          <img
            :src="item.imageError || !item.imageUrl ? fallbackImage : item.imageUrl"
            class="d-block w-100"
            :alt="item.title || '輪播圖片'"
            :loading="idx === 0 ? 'eager' : 'lazy'"
            draggable="false"
            @error="handleImageError(idx)"
          >
        </div>
      </div>

      <!-- 播放 / 暫停按鈕 -->
      <div class="carousel-control-buttons">
        <button
          class="carousel-toggle-btn"
          type="button"
          @click="toggleCarousel"
          :aria-label="isPaused ? '播放輪播' : '暫停輪播'"
        >
          {{ isPaused ? '▶ 播放' : '⏸ 暫停' }}
        </button>
      </div>

      <!-- 兩側切換上下頁 -->
      <button
        class="carousel-control-prev d-none d-md-flex"
        type="button"
        :data-bs-target="`#${carouselId}`"
        data-bs-slide="prev"
        aria-label="上一張輪播圖片"
        tabindex="0"
      >
        <span class="carousel-control-prev-icon" aria-hidden="true"></span>
        <span class="visually-hidden">上一張</span>
      </button>

      <button
        class="carousel-control-next d-none d-md-flex"
        type="button"
        :data-bs-target="`#${carouselId}`"
        data-bs-slide="next"
        aria-label="下一張輪播圖片"
        tabindex="0"
      >
        <span class="carousel-control-next-icon" aria-hidden="true"></span>
        <span class="visually-hidden">下一張</span>
      </button>

      <!-- 下方切換指定頁 -->
      <div class="carousel-indicators">
        <button
          v-for="(item, idx) in swipers"
          :key="'ind-' + item.id"
          type="button"
          :data-bs-target="`#${carouselId}`"
          :data-bs-slide-to="idx"
          :class="{ active: idx === 0 }"
          :aria-current="idx === 0 ? 'true' : undefined"
          :aria-label="`切換至第${idx + 1}張輪播圖片`"
        ></button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.carouselBlock {
  position: relative;
  padding-top: 120px;

  @media screen and (min-width: 768px) {
    width: 75%;
    max-width: 992px;
    padding-top: 0;
  }
}

.borderStyleLight {
  border: 1px solid #4C5D87;
  box-shadow: 0px 2px 3px 4px #4C5D87;
  aspect-ratio: 3 / 2;
  width: 100%;
}

.carousel-item {
  height: 100%;

  img {
    -webkit-user-drag: none;
    user-select: none;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.carousel-indicators {
  bottom: -80px;
}

.carousel-indicators button {
  background-color: #2F334A;
}

.carousel-control-prev {
  position: absolute;
  left: -15%;
  top: 50%;
  transform: translateY(-50%);
}

.carousel-control-prev:hover {
  background-color: rgba(255, 255, 255, 0);
}

.carousel-control-next {
  position: absolute;
  right: -15%;
  top: 50%;
  transform: translateY(-50%);
}

.carousel-control-next:hover {
  background-color: rgba(255, 255, 255, 0);
}

.carousel-control-prev-icon,
.carousel-control-next-icon {
  background-image: none;
  background-color: transparent;
  mask-size: 100% 100%;
  -webkit-mask-size: 100% 100%;
  background-color: #2F334A;
}

.carousel-control-prev-icon {
  -webkit-mask-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="%23000" viewBox="0 0 16 16"><path d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z"/></svg>');
  mask-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="%23000" viewBox="0 0 16 16"><path d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z"/></svg>');
}

.carousel-control-next-icon {
  -webkit-mask-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="%23000" viewBox="0 0 16 16"><path d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"/></svg>');
  mask-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" fill="%23000" viewBox="0 0 16 16"><path d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"/></svg>');
}

@keyframes shimmer {
  0% {
    background-position: 100% 0;
  }

  100% {
    background-position: 0 0;
  }
}

.carousel-control-buttons {
  position: absolute;
  top: calc(100% + 30px);
  right: 0;
  display: flex;
  justify-content: flex-end;
  max-width: 30%;
}

.carousel-toggle-btn {
  background: #2F334A;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 6px 12px;
  font-weight: bold;
  cursor: pointer;
}

.carousel-toggle-btn:hover {
  background: #4C5D87;
}
</style>