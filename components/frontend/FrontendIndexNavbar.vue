<script setup>
import { ChevronDown, Menu, X } from 'lucide-vue-next'
import { onMounted, onUnmounted, ref } from 'vue'

const sections = [
    { label: '量測工具', target: 'measurement-url', section: 'carbonSearch' },
    { label: '本站資訊', target: 'news', section: 'news' },
    { label: '永續設計指引', target: 'guidelines', section: 'guidelines' },
]

const header = ref(null)
const toggle = ref(null)
const menuOpen = ref(false)
const activeSection = ref('')

function syncActiveSection() {
    const cutoff = (header.value?.getBoundingClientRect().bottom ?? 0) + 48
    activeSection.value = sections.findLast(({ section }) => {
        const el = document.getElementById(section)
        return el && el.getBoundingClientRect().top <= cutoff
    })?.section ?? ''
}

function goToSection(item) {
    menuOpen.value = false
    const target = document.getElementById(item.target)
    if (!target) return

    if (item.target !== 'measurement-url') target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
}

function closeWhenOutside(event) {
    if (!header.value?.contains(event.target)) menuOpen.value = false
}

function handleEscape() {
    if (!menuOpen.value) return

    menuOpen.value = false
    toggle.value?.focus()
}

onMounted(() => {
    syncActiveSection()
    window.addEventListener('scroll', syncActiveSection, { capture: true, passive: true })
    window.addEventListener('resize', syncActiveSection, { passive: true })
    document.addEventListener('click', closeWhenOutside)
})

onUnmounted(() => {
    window.removeEventListener('scroll', syncActiveSection, true)
    window.removeEventListener('resize', syncActiveSection)
    document.removeEventListener('click', closeWhenOutside)
})
</script>

<template>
    <header ref="header" class="site-header sticky-top" @keydown.esc="handleEscape">
        <nav class="header-inner" aria-label="主要導覽">
            <a href="#top" class="brand-link" aria-label="GreenWeb 首頁頂端">
                <NuxtImg src="/images/logo.svg" alt="GreenWeb" format="webp" width="144" densities="1x 2x" />
            </a>
            <div class="nav-links">
                <a v-for="(item, index) in sections" :key="item.section"
                    :href="'#' + item.target"
                    class="section-link"
                    :class="{ 'secondary-link': index > 0 }"
                    :aria-current="activeSection === item.section ? 'location' : undefined"
                    @click="goToSection(item)">{{ item.label }}</a>
                <div class="menu-wrap">
                    <button ref="toggle" type="button" class="menu-toggle" :aria-expanded="menuOpen"
                        aria-controls="home-navigation-menu" @click="menuOpen = !menuOpen">
                        <span class="desktop-menu-label">更多</span>
                        <span class="mobile-menu-label">選單</span>
                        <ChevronDown class="desktop-menu-label menu-icon" :size="17" aria-hidden="true" />
                        <component :is="menuOpen ? X : Menu"
                            class="mobile-menu-label menu-icon" :size="19" aria-hidden="true" />
                    </button>
                    <ul v-show="menuOpen" id="home-navigation-menu" class="menu-panel">
                        <li v-for="item in sections.slice(1)" :key="item.section" class="mobile-menu-item">
                            <a :href="'#' + item.target"
                                :aria-current="activeSection === item.section ? 'location' : undefined"
                                @click="goToSection(item)">{{ item.label }}</a>
                        </li>
                        <li>
                            <a href="/green-software-handbook-20251121-v1.pdf" target="_blank"
                                rel="noopener noreferrer" @click="menuOpen = false">綠色軟體參考手冊</a>
                        </li>
                        <li><NuxtLink to="/siteMap" @click="menuOpen = false">網站導覽</NuxtLink></li>
                    </ul>
                </div>
            </div>
        </nav>
    </header>
</template>

<style scoped>
.site-header {
    background: #fafcf9;
    border-bottom: 1px solid #dce8df;
}

.header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    max-width: 80rem;
    min-height: 4.25rem;
    padding-inline: clamp(0.85rem, 4vw, 2.5rem);
    margin-inline: auto;
    gap: 0.65rem;
}

.brand-link { flex-shrink: 0; }
.brand-link img { display: block; width: auto; height: 3rem; }

.nav-links { display: flex; align-items: center; gap: clamp(0.45rem, 2.5vw, 1.75rem); }
.section-link, .menu-toggle {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    border: 0;
    padding: 0.25rem 0.18rem;
    background: transparent;
    color: #234735;
    font-size: 0.95rem;
    font-weight: 650;
    text-decoration: none;
    white-space: nowrap;
}

.section-link:hover, .section-link[aria-current], .menu-toggle:hover {
    color: #196244;
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 0.45em;
}

.menu-wrap { position: relative; }
.menu-toggle { gap: 0.3rem; }
.menu-panel {
    position: absolute;
    top: calc(100% + 0.2rem);
    right: 0;
    width: min(15rem, calc(100vw - 1.75rem));
    margin: 0;
    padding: 0.35rem;
    background: #fff;
    border: 1px solid #dce8df;
    border-radius: 0.75rem;
    box-shadow: 0 8px 22px #21473519;
    list-style: none;
}

.menu-panel a {
    display: block;
    padding: 0.65rem 0.75rem;
    border-radius: 0.45rem;
    color: #234735;
    font-size: 0.95rem;
    text-decoration: none;
}
.menu-panel a:hover, .menu-panel a[aria-current] { background: #eaf4ed; }

.site-header :is(a, button):focus-visible {
    outline: 2px solid #296047;
    outline-offset: 3px;
    border-radius: 0.2rem;
}

.mobile-menu-label, .mobile-menu-item { display: none; }
@media (max-width: 767px) {
    .secondary-link, .desktop-menu-label { display: none; }
    .mobile-menu-label, .mobile-menu-item { display: inline; }
    .header-inner { min-height: 3.75rem; }
    .brand-link img { height: 2.55rem; }
    .mobile-menu-item { display: list-item; }
}
</style>
