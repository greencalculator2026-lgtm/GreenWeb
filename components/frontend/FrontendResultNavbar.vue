<script setup>
import LoadingSpinner from "~/components/frontend/carbonResult/ResultLoading.vue";
import { useScrollState } from "~/composables/useScrollState";
import { ChevronDown } from "lucide-vue-next";
import { ref, onMounted, onUnmounted, computed, nextTick } from "vue";

const navbars = [
  { id: 1, name: "檢測結果", route: "#resultRank", sub_navbars: [] },
  { id: 3, name: "如何改進網頁？", route: "#resultDetail", sub_navbars: [] },
  { id: 2, name: "數據資料", route: "#webData", sub_navbars: [] },
  {
    id: 4,
    name: "更多",
    route: "",
    sub_navbars: [
      { id: 5, name: "量測工具", route: "/#measurement-url" },
      { id: 1, name: "本站資訊", route: "/news" },
      { id: 2, name: "網際網路永續設計指引項目", route: "/guidelines" },
      {
        id: 3,
        name: "綠色軟體參考手冊",
        route: "/green-software-handbook-20251121-v1.pdf",
      },
      { id: 4, name: "網站導覽", route: "/siteMap" },
    ],
  },
];

const status = ref("success");

// 追蹤導覽列是否開啟
const isNavOpen = ref(false);
const isChildNavOpen = ref(false);

const { scrollProgress } = useScrollState();

const isMobile = ref(false);
const lastInteraction = ref("mouse"); // 判斷是否為滑鼠控制
const focusedNavbarId = ref(null);

const isExternalFile = (route = "") => {
  return /\.(pdf|zip|doc|docx|xls|xlsx|ppt|pptx)$/i.test(route);
};

// 點擊導覽項目時的 focus 行為
const handleNavClick = async (route) => {
  if (!route.startsWith("#")) return; // 只處理頁內錨點

  const target = document.querySelector(route);
  if (target) {
    target.scrollIntoView({ behavior: "smooth" });
    target.setAttribute("tabindex", "-1"); // 確保可聚焦
    target.focus({ preventScroll: true });
  }

  isNavOpen.value = false;
  isChildNavOpen.value = false;
};

// 監聽視窗大小變化
const updateScreenSize = () => {
  if (typeof window !== "undefined") {
    const nowMobile = window.innerWidth < 768;
    if (nowMobile !== isMobile.value) {
      isNavOpen.value = false;
      isChildNavOpen.value = false;
      focusedNavbarId.value = null;
    }
    isMobile.value = nowMobile;
  }
};

// 切換導覽列狀態
const toggleNav = () => {
  isNavOpen.value = !isNavOpen.value;
  if (!isNavOpen.value) {
    isChildNavOpen.value = false;
  }
};

// const toggleChildNav = () => {
//   isChildNavOpen.value = !isChildNavOpen.value;
// };

// 計算滾動背景顏色
const headerStyle = computed(() => ({
  background: `rgba(255, 255, 255, ${scrollProgress.value / 60})`,
  borderBottom: `2px solid rgba(51, 51, 51, ${scrollProgress.value / 60})`,
}));

const menuBtnColor = computed(() => {
  const alpha = scrollProgress.value / 60;
  const gray = 255 - 255 * alpha;
  return `rgba(${gray}, ${gray}, ${gray})`;
});

// 點擊外部關閉導覽列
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
    isChildNavOpen.value = false;
    focusedNavbarId.value = null;
  }
};

const handleFocusNavbar = async (navbar) => {
  if (navbar.sub_navbars.length === 0) {
    focusedNavbarId.value = null;
    return;
  }

  focusedNavbarId.value = navbar.id;

  // await nextTick();

  // const firstChild = document.querySelector(
  //   `.child-nav[data-parent="${navbar.id}"] .child-link`
  // );
  // if (firstChild) {
  //   firstChild.focus();
  // }
};

const handleNavbarKeydown = async (event, navbar) => {
  if (event.key !== "Enter") return;

  if (navbar.sub_navbars.length === 0) return;

  event.preventDefault();

  focusedNavbarId.value = navbar.id;

  await nextTick();

  const firstChild = document.querySelector(
    `.child-nav[data-parent="${navbar.id}"] .child-link`,
  );

  if (firstChild) {
    firstChild.focus();
  }
};

const handleFocusOut = (e) => {
  const headerEl = e.currentTarget;

  if (!headerEl.contains(e.relatedTarget)) {
    focusedNavbarId.value = null;
  }
};

const openNavByFocus = async () => {
  if (!isMobile.value) return;
  if (lastInteraction.value === "mouse") return;

  isNavOpen.value = true;

  await nextTick();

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
    isChildNavOpen.value = false;
  }
};

const openChildNavByFocus = async (navbar) => {
  if (!isMobile.value) return;
  if (lastInteraction.value === "mouse") return;
  if (navbar.sub_navbars.length === 0) return;

  isChildNavOpen.value = true;

  // await nextTick();

  // const firstChild = document.querySelector(
  //   `.child-nav[data-parent="${navbar.id}"] .child-link`
  // );
  // if (firstChild) {
  //   firstChild.focus();
  // }
};

const flatNavbars = computed(() => {
  if (!isMobile.value) return navbars;

  const result = [];

  navbars.forEach((nav) => {
    if (nav.sub_navbars.length === 0) {
      result.push(nav);
    } else {
      nav.sub_navbars.forEach((sub) => {
        result.push({
          id: `${nav.id}-${sub.id}`,
          name: sub.name,
          route: sub.route,
          sub_navbars: [],
        });
      });
    }
  });

  return result;
});

const onNavClick = async (event, route) => {
  if (route.startsWith("#")) {
    event.preventDefault();
    await handleNavClick(route);
    return;
  }

  isNavOpen.value = false;
  isChildNavOpen.value = false;
};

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
  <header
    class="container-fluid sticky-top py-2"
    :style="headerStyle"
    @focusout="handleFocusOut"
  >
    <div class="logo align-content-center">
      <a
        href="/"
        class="text-white"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="前往首頁（另開新視窗）"
      >
        <NuxtImg
          src="/images/logo.svg"
          alt="數位發展部網頁碳排計算器Logo"
          format="webp"
        />
      </a>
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

      <template v-else-if="status === 'success'">
        <div
          v-for="navbar in flatNavbars"
          :key="navbar.id"
          :class="{ 'position-relative': navbar.sub_navbars.length > 0 }"
        >
          <!-- 主選單 -->
          <template v-if="!navbar.sub_navbars.length || !isMobile">
            <NuxtLink
              v-if="!isExternalFile(navbar.route)"
              :to="navbar.route"
              @click="onNavClick($event, navbar.route)"
              @focus="handleFocusNavbar(navbar)"
              class="link linkHover"
              style="color: black"
              :aria-label="
                navbar.sub_navbars.length > 0
                  ? '更多本站資訊(下拉選單)'
                  : `導覽至${navbar.name}`
              "
              tabindex="0"
            >
              {{ navbar.name }}
              <ChevronDown v-if="navbar.sub_navbars.length > 0" color="#333" />
            </NuxtLink>

            <a
              v-else
              :href="navbar.route"
              @click="onNavClick($event, navbar.route)"
              class="link linkHover"
              style="color: black"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`開啟${navbar.name}（另開新視窗）`"
              tabindex="0"
            >
              {{ navbar.name }}
            </a>
          </template>

          <!-- 手機版且具有子選單 -->
          <div
            v-else
            class="link linkHover"
            @click.stop="toggleChildNav"
            @focus="openChildNavByFocus(navbar)"
            tabindex="0"
          >
            <span class="position-relative">
              {{ navbar.name }}
              <ChevronDown
                color="#333"
                class="position-absolute top-50 start-100 translate-middle-y"
              />
            </span>
          </div>

          <!-- 子選單 -->
          <div
            v-if="navbar.sub_navbars.length > 0"
            class="child-nav"
            :class="{
              'child-open': focusedNavbarId === navbar.id,
              open: isChildNavOpen,
            }"
            :data-parent="navbar.id"
          >
            <div class="content">
              <template
                v-for="sub_navbar in navbar.sub_navbars"
                :key="sub_navbar.id"
              >
                <NuxtLink
                  v-if="!isExternalFile(sub_navbar.route)"
                  :to="sub_navbar.route"
                  @click="onNavClick($event, sub_navbar.route)"
                  class="child-link"
                  target="_blank"
                  rel="noopener noreferrer"
                  :aria-label="`跳轉頁面至${sub_navbar.name}（另開新視窗）`"
                  :tabindex="focusedNavbarId === navbar.id ? 0 : -1"
                >
                  {{ sub_navbar.name }}
                </NuxtLink>

                <a
                  v-else
                  :href="sub_navbar.route"
                  @click="onNavClick($event, sub_navbar.route)"
                  class="child-link"
                  target="_blank"
                  rel="noopener noreferrer"
                  :aria-label="`開啟${sub_navbar.name}（另開新視窗）`"
                  tabindex="focusedNavbarId === navbar.id ? 0 : -1"
                >
                  {{ sub_navbar.name }}
                </a>
              </template>
            </div>
          </div>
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
  color: white;
  padding: 0 8px;
  margin-left: 16px;
  border-radius: 12px;
  text-decoration: none;
}

.nav .linkHover:hover {
  color: black !important;
  background-color: #55c8f2;
  cursor: pointer;
}

.nav .link:active {
  background-color: #55c8f2;
}

/* 子選單樣式 */
.child-nav {
  position: absolute;
  top: 100%;
  right: 0;
  opacity: 0;
  transition:
    opacity 0.3s ease-in-out,
    transform 0.3s ease-in-out;
  transform: translateY(-10px);

  @media screen and (min-width: 768px) {
    pointer-events: none;
  }
}

.child-open,
.position-relative:hover .child-nav {
  @media screen and (min-width: 768px) {
    opacity: 1;
    pointer-events: auto;
    transform: translateY(0);
  }
}

.child-nav .content {
  display: grid;
  margin-top: calc($header-padding-y + 12px);
  margin-bottom: $header-padding-x;
  padding: 6px;
  background-color: white;
  border: 1px solid rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  box-shadow: -2px 2px 2px rgba(0, 0, 0, 0.2);
}

.child-nav .child-link {
  display: block;
  font-size: clamp(1rem, 1.5vw, 1.5rem);
  white-space: nowrap;
  text-align: center;
  padding: 12px 24px;
  border-radius: 12px;
  text-decoration: none;
  color: inherit;
}

.child-nav .child-link:hover {
  background-color: #55c8f2;
}

.child-nav .child-link:active,
.child-nav .child-link:focus {
  border: 1px solid #212529;
}

.menuBtn {
  cursor: pointer;
  position: relative;
  width: 48px;
  height: 48px;
  top: 0;
  right: 0;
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
    height: auto;
    overflow-y: auto;
    display: block;
    padding: 0 1rem;
    background-color: white;
    border-radius: 16px;
    border: 1px solid rgba(0, 0, 0, 0.5);
    box-shadow: 4px 4px 4px rgba(0, 0, 0, 0.4);
    transform: translateX(110%);
    transition: none;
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
    display: flex;
    justify-content: center;
  }

  /* 子選單樣式 */
  .child-nav {
    position: static;
    max-height: 0;
    border-radius: 12px;
    overflow: hidden;
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transition: max-height 0.2s ease-in-out;
    transform: translateY(0);
  }

  .child-nav .content {
    display: grid;
    margin-top: 0;
    padding: 6px;
    background-color: white;
    border: 1px solid #333;
    box-shadow: -2px 2px 2px rgba(0, 0, 0, 0.4);
  }

  .child-nav.open {
    max-height: 1200px;
  }

  .menuBtn {
    display: block;
  }

  .nav.open {
    transition:
      transform 0.4s ease-in-out,
      opacity 0.4s ease-in-out;
    transform: translateX(-10%);
    opacity: 1;
    visibility: visible;
  }
}
</style>
