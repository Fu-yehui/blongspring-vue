#!/usr/bin/env node

/**
 * 需求文档自动分析器
 * 自动查找需求文档并生成架构分析结果
 */

const fs = require('fs');
const path = require('path');

class RequirementAnalyzer {
  constructor(projectRoot) {
    this.projectRoot = projectRoot || process.cwd();
    this.outputDir = path.join(this.projectRoot, 'requirement-analysis-result');
    this.requirementFiles = [
      '需求文档.txt',
      '需求文档.md',
      'requirement.txt',
      'requirement.md'
    ];
  }

  /**
   * 查找需求文档
   */
  findRequirementDocument() {
    for (const fileName of this.requirementFiles) {
      const filePath = path.join(this.projectRoot, fileName);
      if (fs.existsSync(filePath)) {
        console.log(`找到需求文档: ${fileName}`);
        return {
          path: filePath,
          name: fileName,
          content: fs.readFileSync(filePath, 'utf8')
        };
      }
    }
    return null;
  }

  /**
   * 准备输出目录
   */
  prepareOutputDirectory() {
    // 如果目录存在且包含文件，先清空
    if (fs.existsSync(this.outputDir)) {
      const files = fs.readdirSync(this.outputDir);
      if (files.length > 0) {
        console.log('清理现有分析结果...');
        files.forEach(file => {
          const filePath = path.join(this.outputDir, file);
          fs.unlinkSync(filePath);
        });
      }
    } else {
      // 创建目录
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
    console.log(`输出目录已准备: ${this.outputDir}`);
  }

  /**
   * 生成组件层级结构图 (Mermaid格式)
   */
  generateComponentHierarchy(requirementContent) {
    // 简单的关键词提取和组件识别
    const components = this.extractComponents(requirementContent);
    
    let mermaid = '```mermaid\ngraph TD\n';
    
    // 添加组件关系
    if (components.views.length > 0) {
      mermaid += '    A[App] --> B[MainLayout]\n';
      components.views.forEach((view, index) => {
        mermaid += `    B --> C${index}[${view}]\n`;
      });
    }
    
    mermaid += '```\n';
    return mermaid;
  }

  /**
   * 提取组件信息
   */
  extractComponents(content) {
    const components = {
      views: [],
      layouts: ['MainLayout'],
      components: [],
      services: []
    };

    // 简单的关键词匹配来识别组件
    const keywords = {
      '用户': ['UserList', 'UserProfile', 'UserForm'],
      '文章': ['ArticleList', 'ArticleDetail', 'ArticleEditor'],
      '博客': ['BlogHome', 'BlogPost', 'BlogArchive'],
      '管理': ['AdminDashboard', 'UserManagement', 'ContentManagement']
    };

    Object.keys(keywords).forEach(keyword => {
      if (content.includes(keyword)) {
        components.views.push(...keywords[keyword]);
        components.components.push(...keywords[keyword].map(name => `${name}Component`));
        components.services.push(`${keyword}Service`);
      }
    });

    return components;
  }

  /**
   * 生成组件信息表
   */
  generateComponentTable(components) {
    let table = '| 组件名 | 类型 | 职责描述 | 文件路径 | 依赖关系 |\n';
    table += '|--------|------|----------|----------|----------|\n';

    // 添加视图组件
    components.views.forEach(component => {
      table += `| ${component} | 视图组件 | 页面级视图展示 | src/views/${component}.vue | Router |\n`;
    });

    // 添加布局组件
    components.layouts.forEach(component => {
      table += `| ${component} | 布局组件 | 页面结构框架 | src/layouts/${component}.vue | - |\n`;
    });

    // 添加业务组件
    components.components.forEach(component => {
      table += `| ${component} | 内容组件 | 业务功能实现 | src/components/${component}.vue | 相关Service |\n`;
    });

    // 添加服务组件
    components.services.forEach(service => {
      table += `| ${service} | 服务组件 | API数据交互 | src/services/${service}.ts | HttpClient |\n`;
    });

    return table;
  }

  /**
   * 生成文件结构
   */
  generateFileStructure() {
    return `\`\`\`
src/
├── views/           # 页面视图组件
├── layouts/         # 页面布局组件  
├── components/      # 业务内容组件
│   ├── common/      # 通用工具组件
│   └── business/    # 业务专用组件
├── services/        # API服务封装
├── stores/          # 状态管理
├── utils/           # 工具函数
├── router/          # 路由配置
└── assets/          # 静态资源
\`\`\``;
  }

  /**
   * 生成详细设计文档
   */
  generateDesignDocument(components, requirementContent) {
    return `## 架构设计说明

### 组件创建决策
基于需求文档分析，建议创建以下核心组件：

${components.views.map(view => `- **${view}**: 主要页面视图组件`).join('\n')}

### 函数设计策略
- 使用Composition API组织组件逻辑
- Pinia进行状态管理
- TypeScript提供类型安全
- 按功能模块划分代码结构

### 路由规划
- 使用Vue Router进行页面路由
- MainLayout作为全局布局容器
- 各功能页面通过路由懒加载

### 数据传输机制
- 组件间通过props和emit通信
- 全局状态使用Pinia管理
- API调用统一通过Service层处理

### 复用策略
- 通用UI组件放入components/common/
- 业务组件按功能分组
- 工具函数集中管理在utils/目录`;
  }

  /**
   * 执行完整的分析流程
   */
  async analyze() {
    try {
      console.log('开始需求分析...');
      
      // 1. 查找需求文档
      const requirementDoc = this.findRequirementDocument();
      if (!requirementDoc) {
        console.log('无需求文档！');
        return '无需求文档！';
      }

      // 2. 准备输出目录
      this.prepareOutputDirectory();

      // 3. 分析需求内容
      const components = this.extractComponents(requirementDoc.content);

      // 4. 生成各类分析文件
      const filesToGenerate = [
        {
          name: 'component-hierarchy.md',
          content: `# 组件层级结构图\n\n${this.generateComponentHierarchy(requirementDoc.content)}`
        },
        {
          name: 'component-info.md', 
          content: `# 组件信息表\n\n${this.generateComponentTable(components)}`
        },
        {
          name: 'file-structure.md',
          content: `# 项目文件结构\n\n${this.generateFileStructure()}`
        },
        {
          name: 'design-document.md',
          content: `# 详细设计文档\n\n${this.generateDesignDocument(components, requirementDoc.content)}`
        },
        {
          name: 'requirements-copy.md',
          content: `# 原始需求文档\n\n${requirementDoc.content}`
        }
      ];

      // 5. 写入文件
      filesToGenerate.forEach(file => {
        const filePath = path.join(this.outputDir, file.name);
        fs.writeFileSync(filePath, file.content, 'utf8');
        console.log(`已生成: ${file.name}`);
      });

      console.log('需求分析完成！');
      return `分析完成！结果已保存到: ${this.outputDir}`;

    } catch (error) {
      console.error('分析过程中出现错误:', error.message);
      return `分析失败: ${error.message}`;
    }
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  const analyzer = new RequirementAnalyzer();
  analyzer.analyze().then(result => {
    console.log(result);
  });
}

module.exports = RequirementAnalyzer;