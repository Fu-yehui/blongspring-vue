<script setup lang="ts">
import { ref } from 'vue'

// 页脚链接数据
const footerLinks = ref([
  {
    title: '关于博客',
    links: [
      { name: '关于我们', url: '/about' },
      { name: '联系我们', url: '/contact' },
      { name: '版权声明', url: '/copyright' }
    ]
  },
  {
    title: '技术支持',
    links: [
      { name: '技术文档', url: '/docs' },
      { name: 'API接口', url: '/api' },
      { name: '常见问题', url: '/faq' }
    ]
  },
  {
    title: '社区互动',
    links: [
      { name: '用户论坛', url: '/forum' },
      { name: '意见反馈', url: '/feedback' },
      { name: '合作伙伴', url: '/partners' }
    ]
  }
])

// 社交媒体链接
const socialLinks = ref([
  { name: 'GitHub', url: 'https://github.com', icon: 'github' },
  { name: 'Twitter', url: 'https://twitter.com', icon: 'twitter' },
  { name: '微信', url: '#', icon: 'wechat' },
  { name: '微博', url: '#', icon: 'weibo' }
])

// 当前年份
const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <div class="container">
      <!-- 页脚主要内容 -->
      <div class="footer-content">
        <!-- Logo 和简介 -->
        <div class="footer-section brand-section">
          <div class="footer-logo">
            <router-link to="/" class="logo-link">
              <span class="logo-text">BlogSpring</span>
            </router-link>
          </div>
          <p class="footer-description">
            一个现代化的博客平台，致力于为创作者提供优质的写作和分享体验。
          </p>
          <div class="social-links">
            <a
              v-for="social in socialLinks"
              :key="social.name"
              :href="social.url"
              :title="social.name"
              class="social-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span class="social-icon">{{ social.icon }}</span>
            </a>
          </div>
        </div>

        <!-- 链接列 -->
        <div class="footer-links-grid">
          <div
            v-for="section in footerLinks"
            :key="section.title"
            class="footer-section"
          >
            <h3 class="section-title">{{ section.title }}</h3>
            <ul class="section-links">
              <li v-for="link in section.links" :key="link.name">
                <a
                  :href="link.url"
                  class="footer-link"
                  :target="link.url.startsWith('http') ? '_blank' : '_self'"
                  rel="noopener noreferrer"
                >
                  {{ link.name }}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- 页脚底部 -->
      <div class="footer-bottom">
        <div class="footer-bottom-content">
          <p class="copyright">
            © {{ currentYear }} BlogSpring. 保留所有权利。
          </p>
          <div class="footer-extra">
            <span class="beian">京ICP备XXXXXXXX号</span>
            <nav class="bottom-links">
              <a href="/privacy" class="bottom-link">隐私政策</a>
              <a href="/terms" class="bottom-link">服务条款</a>
            </nav>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background-color: var(--bg-card);
  color: var(--text-primary);
  padding: 40px 0 24px;
  margin-top: 60px;
  border-top: 1px solid var(--border-light);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 页脚主要内容 */
.footer-content {
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;
  margin-bottom: 40px;
}

/* 品牌区域 */
.brand-section {
  text-align: center;
}

.footer-logo {
  margin-bottom: 20px;
}

.logo-link {
  text-decoration: none;
}

.logo-text {
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--text-primary);
  transition: color 0.2s ease;
}

.logo-text:hover {
  color: var(--zhihu-blue);
}

.footer-description {
  color: var(--text-secondary);
  font-size: 0.95rem;
  line-height: 1.6;
  max-width: 500px;
  margin: 0 auto 20px;
}

/* 社交链接 */
.social-links {
  display: flex;
  justify-content: center;
  gap: 15px;
}

.social-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background-color: var(--bg-hover);
  border-radius: 50%;
  color: var(--text-primary);
  text-decoration: none;
  transition: all 0.2s ease;
}

.social-link:hover {
  background-color: var(--zhihu-blue);
  color: white;
}

.social-icon {
  font-size: 1.2rem;
}

/* 链接网格 */
.footer-links-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 30px;
}

.footer-section {
  text-align: center;
}

.section-title {
  color: var(--text-primary);
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 16px;
  position: relative;
}

.section-title::after {
  content: '';
  display: block;
  width: 32px;
  height: 2px;
  background-color: var(--zhihu-blue);
  margin: 8px auto 0;
}

.section-links {
  list-style: none;
  padding: 0;
  margin: 0;
}

.section-links li {
  margin-bottom: 10px;
}

.footer-link {
  color: var(--text-secondary);
  text-decoration: none;
  transition: color 0.2s ease;
  font-size: 0.9rem;
}

.footer-link:hover {
  color: var(--zhihu-blue);
}

/* 页脚底部 */
.footer-bottom {
  border-top: 1px solid var(--border-light);
  padding-top: 20px;
}

.footer-bottom-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
}

.copyright {
  color: var(--text-tertiary);
  font-size: 0.85rem;
  margin: 0;
}

.footer-extra {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.beian {
  color: var(--text-tertiary);
  font-size: 0.8rem;
}

.bottom-links {
  display: flex;
  gap: 16px;
}

.bottom-link {
  color: var(--text-tertiary);
  text-decoration: none;
  font-size: 0.85rem;
  transition: color 0.2s ease;
}

.bottom-link:hover {
  color: var(--zhihu-blue);
}

/* 响应式设计 */
@media (min-width: 768px) {
  .footer-content {
    grid-template-columns: 1fr 2fr;
    text-align: left;
  }

  .brand-section {
    text-align: left;
  }

  .social-links {
    justify-content: flex-start;
  }

  .footer-section {
    text-align: left;
  }

  .section-title::after {
    margin-left: 0;
  }

  .footer-bottom-content {
    flex-direction: row;
    justify-content: space-between;
    text-align: left;
  }

  .footer-extra {
    flex-direction: row;
    align-items: center;
  }
}

@media (min-width: 1024px) {
  .container {
    padding: 0 40px;
  }

  .footer-content {
    gap: 60px;
  }

  .footer-links-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

/* 动画效果 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.footer-section {
  animation: fadeInUp 0.4s ease-out;
}

.footer-section:nth-child(2) {
  animation-delay: 0.1s;
}

.footer-section:nth-child(3) {
  animation-delay: 0.15s;
}

.footer-section:nth-child(4) {
  animation-delay: 0.2s;
}
</style>