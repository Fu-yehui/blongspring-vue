<script setup lang="ts">
interface Props {
  size?: 'small' | 'medium' | 'large'
  color?: string
  text?: string
  fullScreen?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'medium',
  color: '#409eff',
  text: '加载中...',
  fullScreen: false
})

// 尺寸映射
const sizeMap = {
  small: 20,
  medium: 40,
  large: 60
}

const spinnerSize = sizeMap[props.size]
</script>

<template>
  <div 
    class="loading-container"
    :class="{ 'full-screen': fullScreen }"
  >
    <div class="loading-spinner">
      <!-- 旋转圆环 -->
      <svg 
        class="spinner-circle"
        :width="spinnerSize"
        :height="spinnerSize"
        viewBox="0 0 50 50"
      >
        <circle
          class="spinner-track"
          cx="25"
          cy="25"
          r="20"
          fill="none"
          stroke="#e0e0e0"
          stroke-width="3"
        />
        <circle
          class="spinner-indicator"
          cx="25"
          cy="25"
          r="20"
          fill="none"
          :stroke="color"
          stroke-width="3"
          stroke-linecap="round"
          stroke-dasharray="100"
          stroke-dashoffset="75"
        />
      </svg>
      
      <!-- 脉冲点动画 -->
      <div class="pulse-dots">
        <span 
          v-for="i in 3" 
          :key="i"
          class="pulse-dot"
          :style="{ 
            '--dot-color': color,
            '--animation-delay': `${(i - 1) * 0.15}s`
          }"
        ></span>
      </div>
      
      <!-- 文字提示 -->
      <p class="loading-text">{{ text }}</p>
    </div>
  </div>
</template>

<style scoped>
.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 20px;
  width: 100%;
}

.loading-container.full-screen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.9);
  z-index: 9999;
  backdrop-filter: blur(4px);
}

.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

/* SVG 圆环动画 */
.spinner-circle {
  animation: rotate 1.5s linear infinite;
}

.spinner-track {
  opacity: 0.3;
}

.spinner-indicator {
  transform-origin: center;
  animation: dash 1.5s ease-in-out infinite;
}

@keyframes rotate {
  100% {
    transform: rotate(360deg);
  }
}

@keyframes dash {
  0% {
    stroke-dasharray: 1, 200;
    stroke-dashoffset: 0;
  }
  50% {
    stroke-dasharray: 89, 200;
    stroke-dashoffset: -35px;
  }
  100% {
    stroke-dasharray: 89, 200;
    stroke-dashoffset: -124px;
  }
}

/* 脉冲点动画 */
.pulse-dots {
  display: flex;
  gap: 8px;
  align-items: center;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--dot-color);
  animation: pulse 1.4s ease-in-out infinite;
  animation-delay: var(--animation-delay);
  opacity: 0.6;
}

@keyframes pulse {
  0%, 80%, 100% {
    transform: scale(0);
    opacity: 0;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

/* 加载文字 */
.loading-text {
  font-size: 0.95rem;
  color: #606266;
  margin: 0;
  font-weight: 500;
  letter-spacing: 0.5px;
  animation: textFade 1.5s ease-in-out infinite;
}

@keyframes textFade {
  0%, 100% {
    opacity: 0.6;
  }
  50% {
    opacity: 1;
  }
}

/* 可选：第二种样式 - 双圆环 */
.loading-spinner.alt-style .spinner-circle {
  animation: none;
}

.loading-spinner.alt-style .spinner-track {
  stroke: rgba(64, 158, 255, 0.2);
}

.loading-spinner.alt-style .spinner-indicator {
  animation: rotate 2s linear infinite;
  transform-origin: center;
}

/* 可选：第三种样式 - 简单旋转 */
.simple-spinner {
  width: v-bind('`${spinnerSize}px`');
  height: v-bind('`${spinnerSize}px`');
  border: 3px solid #e0e0e0;
  border-top-color: v-bind('color');
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}

/* 响应式调整 */
@media (max-width: 768px) {
  .loading-container {
    padding: 30px 15px;
  }
  
  .loading-text {
    font-size: 0.85rem;
  }
}
</style>