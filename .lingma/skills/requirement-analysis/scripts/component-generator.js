#!/usr/bin/env node

/**
 * 组件模板生成器
 * 根据组件类型和名称生成标准化的Vue组件模板
 */

const fs = require('fs');
const path = require('path');

class ComponentGenerator {
  constructor() {
    this.templates = {
      view: this.generateViewTemplate,
      layout: this.generateLayoutTemplate,
      component: this.generateComponentTemplate,
      service: this.generateServiceTemplate
    };
  }

  /**
   * 生成视图组件模板
   */
  generateViewTemplate(name, options = {}) {
    const componentName = this.toPascalCase(name);
    return `<template>
  <div class="${this.toKebabCase(name)}-page">
    <h1>${componentName} Page</h1>
    <!-- 页面内容 -->
  </div>
</template>

<script setup lang="ts">
// 导入依赖
import { ref, onMounted } from 'vue';

// 组件props
interface Props {
  // 定义props类型
}

const props = defineProps<Props>();

// 组件状态
const loading = ref(false);

// 生命周期
onMounted(() => {
  // 初始化逻辑
});

// 方法定义
const handleAction = () => {
  // 处理逻辑
};
</script>

<style scoped>
.${this.toKebabCase(name)}-page {
  /* 样式定义 */
}
</style>`;
  }

  /**
   * 生成布局组件模板
   */
  generateLayoutTemplate(name, options = {}) {
    const componentName = this.toPascalCase(name);
    return `<template>
  <div class="${this.toKebabCase(name)}-layout">
    <slot />
  </div>
</template>

<script setup lang="ts">
// 布局组件逻辑
</script>

<style scoped>
.${this.toKebabCase(name)}-layout {
  /* 布局样式 */
}
</style>`;
  }

  /**
   * 生成普通组件模板
   */
  generateComponentTemplate(name, options = {}) {
    const componentName = this.toPascalCase(name);
    return `<template>
  <div class="${this.toKebabCase(name)}">
    <!-- 组件内容 -->
  </div>
</template>

<script setup lang="ts">
// 组件接口定义
interface Props {
  // 定义props
}

interface Emits {
  (e: 'event-name', payload: any): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 组件逻辑
</script>

<style scoped>
.${this.toKebabCase(name)} {
  /* 组件样式 */
}
</style>`;
  }

  /**
   * 生成服务模板
   */
  generateServiceTemplate(name, options = {}) {
    const serviceName = this.toCamelCase(name) + 'Service';
    return `import { apiClient } from '@/utils/apiClient';

export interface ${this.toPascalCase(name)} {
  id: number;
  // 定义数据接口
}

export const ${serviceName} = {
  /**
   * 获取列表
   */
  getList: async (): Promise<${this.toPascalCase(name)}[]> => {
    const response = await apiClient.get('/${this.toKebabCase(name)}');
    return response.data;
  },

  /**
   * 获取详情
   */
  getById: async (id: number): Promise<${this.toPascalCase(name)}> => {
    const response = await apiClient.get(\`/${this.toKebabCase(name)}/\${id}\`);
    return response.data;
  },

  /**
   * 创建
   */
  create: async (data: Partial<${this.toPascalCase(name)}>): Promise<${this.toPascalCase(name)}> => {
    const response = await apiClient.post('/${this.toKebabCase(name)}', data);
    return response.data;
  },

  /**
   * 更新
   */
  update: async (id: number, data: Partial<${this.toPascalCase(name)}>): Promise<${this.toPascalCase(name)}> => {
    const response = await apiClient.put(\`/${this.toKebabCase(name)}/\${id}\`, data);
    return response.data;
  },

  /**
   * 删除
   */
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(\`/${this.toKebabCase(name)}/\${id}\`);
  }
};`;
  }

  /**
   * 工具方法：转换为PascalCase
   */
  toPascalCase(str) {
    return str.replace(/(^|-)(\w)/g, (_, __, letter) => letter.toUpperCase());
  }

  /**
   * 工具方法：转换为camelCase
   */
  toCamelCase(str) {
    return str.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
  }

  /**
   * 工具方法：转换为kebab-case
   */
  toKebabCase(str) {
    return str.replace(/[A-Z]/g, letter => \`-\${letter.toLowerCase()}\`).replace(/^-/, '');
  }

  /**
   * 生成组件文件
   */
  generateComponent(type, name, outputPath) {
    if (!this.templates[type]) {
      throw new Error(\`Unsupported component type: \${type}\`);
    }

    const template = this.templates[type].call(this, name);
    const filePath = path.join(outputPath, \`\${this.toPascalCase(name)}.\${type === 'service' ? 'ts' : 'vue'}\`);

    // 确保目录存在
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // 写入文件
    fs.writeFileSync(filePath, template);
    console.log(\`Generated: \${filePath}\`);
  }
}

// 使用示例
if (require.main === module) {
  const generator = new ComponentGenerator();
  
  // 示例：生成用户列表页面
  generator.generateComponent('view', 'user-list', './src/views/user/');
  
  // 示例：生成用户服务
  generator.generateComponent('service', 'user', './src/services/');
}

module.exports = ComponentGenerator;