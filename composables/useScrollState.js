import { ref, computed, onMounted, onUnmounted } from 'vue'

export function useScrollState() {
    const isScrolled = ref(false)
    const scrollProgress = ref(0)

    const handleScroll = () => {
        const scrollTop = window.scrollY
        isScrolled.value = scrollTop > 60
        scrollProgress.value = Math.min(scrollTop, 60)
    }

    onMounted(() => {
        handleScroll()
        window.addEventListener('scroll', handleScroll)
    })
    onUnmounted(() => {
        window.removeEventListener('scroll', handleScroll)
    })

    return {
        isScrolled,
        scrollProgress
    }
}
