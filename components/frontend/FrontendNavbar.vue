<script setup>
import LoadingSpinner from "~/components/frontend/carbonResult/ResultLoading.vue";
import { useScrollState } from "~/composables/useScrollState";
import { ChevronDown } from "lucide-vue-next";
import { ref, onMounted, onUnmounted, computed, nextTick } from "vue";

const navbars = [
  { id: 1, name: "量測工具", route: "/#measurement-url", sub_navbars: [] },
  { id: 2, name: "本站資訊", route: "/news", sub_navbars: [] },
  {
    id: 3,
    name: "永續設計指引",
    route: "/guidelines",
    sub_navbars: [],
  },
  {
    id: 4,
    name: "綠色軟體參考手冊",
    route: "/green-software-handbook-20251121-v1.pdf",
    sub_navbars: [],
  },
  { id: 5, name: "網站導覽", route: "/siteMap", sub_navbars: [] },
];

const status = ref("success");

// 狀態
const isNavOpen = ref(false);
const isChildNavOpen = ref(false);

const { scrollProgress } = useScrollState();
const isMobile = ref(false);
const lastInteraction = ref("mouse");

// ⭐ 判斷是否為靜態檔
const isExternalFile = (route = "") => {
  return /\.(pdf|zip|doc|docx|xls|xlsx|ppt|pptx)$/i.test(route);
};

// 視窗大小
const updateScreenSize = () => {
  if (typeof window !== "undefined") {
    const nowMobile = window.innerWidth < 768;
    if (nowMobile !== isMobile.value) {
      isNavOpen.value = false;
    }
    isMobile.value = nowMobile;
  }
};

// 切換
const toggleNav = () => {
  isNavOpen.value = !isNavOpen.value;
};

// 樣式
const headerStyle = computed(() => ({
  background: `rgba(255, 255, 255, ${scrollProgress.value / 60})`,
  borderBottom: `2px solid rgba(51, 51, 51, ${scrollProgress.value / 60})`,
}));

const menuBtnColor = computed(() => {
  const alpha = scrollProgress.value / 60;
  const gray = 255 - 255 * alpha;
  return `rgba(${gray}, ${gray}, ${gray})`;
});

// 點擊外部關閉
const closeNavOnClickOutside = (event) => {
  const nav = document.querySelector(".nav");
  const menuBtn = document.querySelector(".menuBtn");

  if (
    nav &&
    menuBtn &&
    !nav.contains(event.target) &&
    !menuBtn.contains(event.target)
  ) {
    isNavOpen.value = false;
  }
};

// 手機 focus 開啟
const openNavByFocus = async () => {
  if (!isMobile.value) return; // 限定手機版
  if (lastInteraction.value === "mouse") return;

  isNavOpen.value = true;

  await nextTick();

  // 將焦點移到選單第一個 item
  const firstItem = document.querySelector(".nav .link");
  if (firstItem) {
    firstItem.focus();
  }
};

const handleMobileNavFocusOut = (e) => {
  if (!isMobile.value) return;
  if (lastInteraction.value === "mouse") return;

  const navEl = e.currentTarget;

  if (!navEl.contains(e.relatedTarget)) {
    isNavOpen.value = false;
  }
};

// lifecycle
onMounted(() => {
  updateScreenSize();
  document.addEventListener("click", closeNavOnClickOutside);
  window.addEventListener("resize", updateScreenSize);

  window.addEventListener("mousedown", () => {
    lastInteraction.value = "mouse";
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Tab" || e.key === "Enter") {
      lastInteraction.value = "keyboard";
    }
  });
});

onUnmounted(() => {
  document.removeEventListener("click", closeNavOnClickOutside);
  window.removeEventListener("resize", updateScreenSize);
});
</script>

<template>
  <header class="container-fluid sticky-top py-2" :style="headerStyle">
    <div class="logo align-content-center">
      <NuxtLink to="/" class="text-white">
        <NuxtImg
          src="/images/logo.svg"
          alt="數位發展部網頁碳排計算器Logo"
          format="webp"
        />
      </NuxtLink>
    </div>

    <button
      class="menuBtn"
      @click.stop="toggleNav"
      @keydown.enter.prevent="toggleNav"
      :style="{ '--menu-color': menuBtnColor }"
      aria-label="導覽列按鈕"
    ></button>

    <div
      class="nav"
      :class="{ open: isNavOpen }"
      @focusout="handleMobileNavFocusOut"
    >
      <div v-if="status === 'pending'">
        <LoadingSpinner />
      </div>

      <div v-else-if="status === 'error'">
        <p class="text-danger">載入失敗</p>
      </div>

      <template v-else>
        <div v-for="navbar in navbars" :key="navbar.id">
          <!-- ⭐ 靜態檔（PDF） -->
          <a
            v-if="isExternalFile(navbar.route)"
            :href="navbar.route"
            target="_blank"
            rel="noopener noreferrer"
            class="link linkHover"
            style="color: black"
            @click="toggleNav"
          >
            {{ navbar.name }}
          </a>

          <!-- ⭐ 一般 Nuxt route -->
          <NuxtLink
            v-else
            :to="navbar.route"
            @click.stop="toggleNav"
            class="link linkHover"
            style="color: black"
          >
            {{ navbar.name }}
          </NuxtLink>
        </div>
      </template>
    </div>
  </header>
</template>

<style scoped lang="scss">
$header-padding-y: 0px;
$header-padding-x: 24px;

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $header-padding-y $header-padding-x;
  background-color: rgba(255, 255, 255, 0);
  border-bottom: 2px solid rgba(51, 51, 51, 0);
  backdrop-filter: blur;
}

.logo {
  height: 60px;
}

.logo img {
  height: 100%;
  width: auto;
  cursor: pointer;
  -webkit-user-drag: none;
  user-select: none;
}

.nav {
  display: flex;
  flex-wrap: nowrap;
}

.nav .link {
  display: flex;
  text-wrap: nowrap;
  align-items: center;
  height: 48px;
  font-size: clamp(1rem, 1.5vw, 1.5rem);
  padding: 0 8px;
  margin-left: 16px;
  border-radius: 12px;
  text-decoration: none;
}

.nav .linkHover:hover {
  color: black !important;
  background-color: #55c8f2;
}

.menuBtn {
  cursor: pointer;
  position: relative;
  width: 48px;
  height: 48px;
  display: none;
  background: none;
  border: none;
}

.menuBtn::before {
  content: "";
  position: absolute;
  background-color: black;
  height: 2px;
  width: 36px;
  box-shadow:
    0px 12px 0px black,
    0px -12px 0px black;
  right: 6px;
}

@media screen and (max-width: 767.98px) {
  .nav {
    position: fixed;
    top: 100px;
    right: 0;
    width: 80vw;
    max-height: 60vh;
    overflow-y: auto;
    display: block;
    padding: 0 1rem;
    background-color: white;
    border-radius: 16px;
    border: 1px solid rgba(0, 0, 0, 0.5);
    box-shadow: 4px 4px 4px rgba(0, 0, 0, 0.4);
    transform: translateX(110%);
    opacity: 0;
    visibility: hidden;
  }

  .nav .link {
    width: 100%;
    font-size: 1.4rem;
    color: black;
    padding: 16px 24px;
    margin: 12px auto;
    border-radius: 16px;
    justify-content: center;
  }

  .menuBtn {
    display: block;
  }

  .nav.open {
    transform: translateX(-10%);
    opacity: 1;
    visibility: visible;
    transition:
      transform 0.4s ease-in-out,
      opacity 0.4s ease-in-out;
  }
}
</style>
