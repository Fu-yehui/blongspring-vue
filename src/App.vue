<script setup lang="ts"></script>

<template>
  <router-view>
  </router-view>
</template>

<style>
/* 全局样式 - 知乎设计系统 */
:root {
  /* 主色调 - 知乎蓝 */
  --zhihu-blue: #0084FF;
  --zhihu-blue-hover: #0066CC;
  --zhihu-blue-light: #E8F4FF;

  /* 中性色 */
  --text-primary: #121212;
  --text-secondary: #666666;
  --text-tertiary: #999999;

  /* 背景色 */
  --bg-page: #F6F6F6;
  --bg-card: #FFFFFF;
  --bg-hover: #FAFAFA;

  /* 边框色 */
  --border-light: #ECECEC;
  --border-normal: #DCDCDC;

  /* 阴影 */
  --shadow-card: 0 1px 3px rgba(0,0,0,0.08);
  --shadow-hover: 0 2px 8px rgba(0,0,0,0.1);

  /* 圆角 */
  --radius-small: 4px;
  --radius-medium: 8px;
  --radius-large: 12px;

  /* 间距 */
  --spacing-xs: 8px;
  --spacing-sm: 12px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", "Microsoft YaHei", "Source Han Sans SC", "Noto Sans CJK SC", "WenQuanYi Micro Hei", sans-serif;
  font-size: 16px;
  line-height: 1.6;
  color: var(--text-primary);
  background-color: var(--bg-page);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

a {
  color: var(--text-primary);
  text-decoration: none;
}

a:hover {
  color: var(--zhihu-blue);
}

button {
  font-family: inherit;
}

/* 通用工具类 */
.zhihu-card {
  background: var(--bg-card);
  border-radius: var(--radius-medium);
  box-shadow: var(--shadow-card);
  border: 1px solid var(--border-light);
}
</style>
