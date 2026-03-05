#!/usr/bin/env python3
"""
需求文档自动分析器
自动查找需求文档并生成架构分析结果
"""

import os
import sys
import shutil
from pathlib import Path

class RequirementAnalyzer:
    def __init__(self, project_root=None):
        self.project_root = Path(project_root) if project_root else Path.cwd()
        self.output_dir = self.project_root / "requirement-analysis-result"
        self.requirement_files = [
            "需求文档.txt",
            "需求文档.md", 
            "requirement.txt",
            "requirement.md"
        ]
    
    def find_requirement_document(self):
        """查找需求文档"""
        for file_name in self.requirement_files:
            file_path = self.project_root / file_name
            if file_path.exists():
                print(f"找到需求文档: {file_name}")
                try:
                    with open(file_path, 'r', encoding='utf-8') as f:
                        content = f.read()
                    return {
                        'path': str(file_path),
                        'name': file_name,
                        'content': content
                    }
                except Exception as e:
                    print(f"读取文件出错: {e}")
                    return None
        return None
    
    def prepare_output_directory(self):
        """准备输出目录"""
        # 如果目录存在且包含文件，先清空
        if self.output_dir.exists():
            if any(self.output_dir.iterdir()):
                print("清理现有分析结果...")
                shutil.rmtree(self.output_dir)
        
        # 创建目录
        self.output_dir.mkdir(exist_ok=True)
        print(f"输出目录已准备: {self.output_dir}")
    
    def extract_components(self, content):
        """提取组件信息"""
        components = {
            'views': [],
            'layouts': ['MainLayout'],
            'components': [],
            'services': []
        }
        
        # 关键词匹配来识别组件
        keywords = {
            '用户': ['UserList', 'UserProfile', 'UserForm'],
            '文章': ['ArticleList', 'ArticleDetail', 'ArticleEditor'],
            '博客': ['BlogHome', 'BlogPost', 'BlogArchive'],
            '管理': ['AdminDashboard', 'UserManagement', 'ContentManagement']
        }
        
        for keyword, component_list in keywords.items():
            if keyword in content:
                components['views'].extend(component_list)
                components['components'].extend([f"{name}Component" for name in component_list])
                components['services'].append(f"{keyword}Service")
        
        return components
    
    def generate_component_hierarchy(self, requirement_content):
        """生成组件层级结构图"""
        components = self.extract_components(requirement_content)
        
        mermaid = "```mermaid\ngraph TD\n"
        
        # 添加组件关系
        if components['views']:
            mermaid += "    A[App] --> B[MainLayout]\n"
            for i, view in enumerate(components['views']):
                mermaid += f"    B --> C{i}[{view}]\n"
        
        mermaid += "```\n"
        return mermaid
    
    def generate_component_table(self, components):
        """生成组件信息表"""
        table = "| 组件名 | 类型 | 职责描述 | 文件路径 | 依赖关系 |\n"
        table += "|--------|------|----------|----------|----------|\n"
        
        # 添加视图组件
        for component in components['views']:
            table += f"| {component} | 视图组件 | 页面级视图展示 | src/views/{component}.vue | Router |\n"
        
        # 添加布局组件
        for component in components['layouts']:
            table += f"| {component} | 布局组件 | 页面结构框架 | src/layouts/{component}.vue | - |\n"
        
        # 添加业务组件
        for component in components['components']:
            table += f"| {component} | 内容组件 | 业务功能实现 | src/components/{component}.vue | 相关Service |\n"
        
        # 添加服务组件
        for service in components['services']:
            table += f"| {service} | 服务组件 | API数据交互 | src/services/{service}.ts | HttpClient |\n"
        
        return table
    
    def generate_file_structure(self):
        """生成文件结构"""
        return """```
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
```"""
    
    def generate_design_document(self, components, requirement_content):
        """生成详细设计文档"""
        views_list = "\n".join([f"- **{view}**: 主要页面视图组件" for view in components['views']])
        
        return f"""## 架构设计说明

### 组件创建决策
基于需求文档分析，建议创建以下核心组件：

{views_list}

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
- 工具函数集中管理在utils/目录"""
    
    def analyze(self):
        """执行完整的分析流程"""
        try:
            print("开始需求分析...")
            
            # 1. 查找需求文档
            requirement_doc = self.find_requirement_document()
            if not requirement_doc:
                print("无需求文档！")
                return "无需求文档！"
            
            # 2. 准备输出目录
            self.prepare_output_directory()
            
            # 3. 分析需求内容
            components = self.extract_components(requirement_doc['content'])
            
            # 4. 生成各类分析文件
            files_to_generate = [
                {
                    'name': 'component-hierarchy.md',
                    'content': f"# 组件层级结构图\n\n{self.generate_component_hierarchy(requirement_doc['content'])}"
                },
                {
                    'name': 'component-info.md',
                    'content': f"# 组件信息表\n\n{self.generate_component_table(components)}"
                },
                {
                    'name': 'file-structure.md',
                    'content': f"# 项目文件结构\n\n{self.generate_file_structure()}"
                },
                {
                    'name': 'design-document.md',
                    'content': f"# 详细设计文档\n\n{self.generate_design_document(components, requirement_doc['content'])}"
                },
                {
                    'name': 'requirements-copy.md',
                    'content': f"# 原始需求文档\n\n{requirement_doc['content']}"
                }
            ]
            
            # 5. 写入文件
            for file_info in files_to_generate:
                file_path = self.output_dir / file_info['name']
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(file_info['content'])
                print(f"已生成: {file_info['name']}")
            
            print("需求分析完成！")
            return f"分析完成！结果已保存到: {self.output_dir}"
            
        except Exception as e:
            print(f"分析过程中出现错误: {e}")
            return f"分析失败: {e}"

def main():
    analyzer = RequirementAnalyzer()
    result = analyzer.analyze()
    print(result)

if __name__ == "__main__":
    main()