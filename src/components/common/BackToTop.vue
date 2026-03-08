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
  right: 30px;
  bottom: 50px;
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
  z-index: 1000;
  color: white;
}

.back-to-top:hover {
  transform: translateY(-5px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
  background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
}

.back-to-top:active {
  transform: translateY(-2px);
}

.back-to-top-icon {
  width: 24px;
  height: 24px;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-5px);
  }
  60% {
    transform: translateY(-3px);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

@media (max-width: 768px) {
  .back-to-top {
    right: 20px;
    bottom: 40px;
    width: 45px;
    height: 45px;
  }
  
  .back-to-top-icon {
    width: 20px;
    height: 20px;
  }
}
</style>