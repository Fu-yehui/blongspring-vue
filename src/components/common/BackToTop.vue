<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const props = withDefaults(defineProps<{
  visibleHeight?: number
  duration?: number
}>(), {
  visibleHeight: 300,
  duration: 500
})

const isVisible = ref(false)

const handleScroll = () => {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop
  isVisible.value = scrollTop > props.visibleHeight
}
const scrollToTop = () => {
  const start = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop
  const change = 0 - start
  const increment = 16
  let currentTime = 0
  
  const easeInOutQuad = (t: number, b: number, c: number, d: number) => {
    t /= d / 2
    if (t < 1) return c / 2 * t * t + b
    t--
    return -c / 2 * (t * (t - 2) - 1) + b
  }
  
  const animateScroll = () => {
    currentTime += increment
    if (currentTime >= props.duration) {
      window.scrollTo(0, 0)
      return
    }
    
    const val = easeInOutQuad(currentTime, start, change, props.duration)
    window.scrollTo(0, val)
    requestAnimationFrame(animateScroll)
  }
  
  requestAnimationFrame(animateScroll)
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <transition name="fade">
    <div 
      v-show="isVisible"
      class="back-to-top"
      @click="scrollToTop"
    >
      <svg 
        class="back-to-top-icon"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path 
          d="M12 19V5M12 5L5 12M12 5L19 12" 
          stroke="currentColor" 
          stroke-width="2" 
          stroke-linecap="round" 
          stroke-linejoin="round"
        />
      </svg>
    </div>
  </transition>
</template>

<style scoped>
.back-to-top {
  position: fixed;
  right: 24px;
  bottom: 24px;
  width: 40px;
  height: 40px;
  background: var(--bg-card);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid var(--border-light);
  transition: all 0.2s ease;
  z-index: 1000;
  color: var(--text-secondary);
}

.back-to-top:hover {
  background: var(--zhihu-blue);
  color: white;
  border-color: var(--zhihu-blue);
  box-shadow: 0 4px 12px rgba(0, 132, 255, 0.2);
}

.back-to-top:active {
  transform: scale(0.95);
}

.back-to-top-icon {
  width: 20px;
  height: 20px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(16px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(16px);
}

@media (max-width: 768px) {
  .back-to-top {
    right: 16px;
    bottom: 16px;
    width: 36px;
    height: 36px;
  }

  .back-to-top-icon {
    width: 18px;
    height: 18px;
  }
}
</style>