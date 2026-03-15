<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { marked } from 'marked'

const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    },
    placeholder: {
        type: String,
        default: '请输入 Markdown 内容...'
    },
    height: {
        type: String,
        default: '500px'
    },
    preview: {
        type: Boolean,
        default: true
    }
})

const emit = defineEmits(['update:modelValue', 'change'])

const content = ref(props.modelValue)
const isPreview = ref(true)
const isFullscreen = ref(false)
const editorRef = ref(null)
const previewRef = ref(null)

// 同步外部值变化
watch(() => props.modelValue, (newVal) => {
    if (newVal !== content.value) {
        content.value = newVal
    }
})

// 监听内容变化，触发更新
watch(content, (newVal) => {
    emit('update:modelValue', newVal)
    emit('change', newVal)
})

// Markdown 渲染
const renderedContent = computed(() => {
    if (!content.value) return '<p class="empty-preview">暂无内容</p>'
    return marked(content.value) || '<p class="empty-preview">暂无内容</p>'
})

// 工具栏操作
const insertText = (before, after = '') => {
    const textarea = editorRef.value
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = content.value.substring(start, end)
    
    const newText = before + selectedText + after
    content.value = content.value.substring(0, start) + newText + content.value.substring(end)
    
    // 恢复光标位置
    setTimeout(() => {
        textarea.focus()
        textarea.setSelectionRange(start + before.length, end + before.length)
    }, 0)
}

const insertHeading = (level) => {
    const prefix = '#'.repeat(level) + ' '
    insertText(prefix)
}

const togglePreview = () => {
    isPreview.value = !isPreview.value
}

const toggleFullscreen = () => {
    isFullscreen.value = !isFullscreen.value
}

const clearContent = () => {
    if (confirm('确定要清空所有内容吗？')) {
        content.value = ''
    }
}

// 快捷键支持
const handleKeydown = (event) => {
    // Ctrl/Cmd + B: 粗体
    if ((event.ctrlKey || event.metaKey) && event.key === 'b') {
        event.preventDefault()
        insertText('**', '**')
    }
    // Ctrl/Cmd + I: 斜体
    if ((event.ctrlKey || event.metaKey) && event.key === 'i') {
        event.preventDefault()
        insertText('*', '*')
    }
    // Ctrl/Cmd + K: 链接
    if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault()
        insertText('[', '](url)')
    }
    // Ctrl/Cmd + E: 代码块
    if ((event.ctrlKey || event.metaKey) && event.key === 'e') {
        event.preventDefault()
        insertText('```\n', '\n```')
    }
}

// 字符统计
const charCount = computed(() => content.value.length)
const wordCount = computed(() => {
    const text = content.value.trim()
    return text ? text.split(/\s+/).length : 0
})
</script>

<template>
    <div class="markdown-editor" :class="{ 'fullscreen': isFullscreen }" :style="{ height: isFullscreen ? '100%' : height }">
        <!-- 工具栏 -->
        <div class="toolbar">
            <div class="toolbar-group">
                <button type="button" class="toolbar-btn" @click="insertHeading(1)" title="标题 1">
                    <span>H1</span>
                </button>
                <button type="button" class="toolbar-btn" @click="insertHeading(2)" title="标题 2">
                    <span>H2</span>
                </button>
                <button type="button" class="toolbar-btn" @click="insertHeading(3)" title="标题 3">
                    <span>H3</span>
                </button>
            </div>
            
            <div class="toolbar-divider"></div>
            
            <div class="toolbar-group">
                <button type="button" class="toolbar-btn" @click="insertText('**', '**')" title="粗体 (Ctrl+B)">
                    <strong>B</strong>
                </button>
                <button type="button" class="toolbar-btn" @click="insertText('*', '*')" title="斜体 (Ctrl+I)">
                    <em>I</em>
                </button>
                <button type="button" class="toolbar-btn" @click="insertText('~~', '~~')" title="删除线">
                    <span style="text-decoration: line-through">S</span>
                </button>
            </div>
            
            <div class="toolbar-divider"></div>
            
            <div class="toolbar-group">
                <button type="button" class="toolbar-btn" @click="insertText('- ', '')" title="无序列表">
                    <span>•◦</span>
                </button>
                <button type="button" class="toolbar-btn" @click="insertText('1. ', '')" title="有序列表">
                    <span>1.</span>
                </button>
                <button type="button" class="toolbar-btn" @click="insertText('> ', '')" title="引用">
                    <span>❝</span>
                </button>
            </div>
            
            <div class="toolbar-divider"></div>
            
            <div class="toolbar-group">
                <button type="button" class="toolbar-btn" @click="insertText('[', '](url)')" title="链接 (Ctrl+K)">
                    <span>🔗</span>
                </button>
                <button type="button" class="toolbar-btn" @click="insertText('![', '](url)')" title="图片">
                    <span>🖼️</span>
                </button>
                <button type="button" class="toolbar-btn" @click="insertText('```\n', '\n```')" title="代码块 (Ctrl+E)">
                    <span>{}</span>
                </button>
            </div>
            
            <div class="toolbar-divider"></div>
            
            <div class="toolbar-group">
                <button type="button" class="toolbar-btn" @click="togglePreview" :class="{ active: isPreview }" title="切换预览">
                    <span>👁️</span>
                </button>
                <button type="button" class="toolbar-btn" @click="toggleFullscreen" :class="{ active: isFullscreen }" title="全屏">
                    <span>{{ isFullscreen ? '🗗' : '🗖' }}</span>
                </button>
                <button type="button" class="toolbar-btn" @click="clearContent" title="清空">
                    <span>🗑️</span>
                </button>
            </div>
            
            <div class="toolbar-stats">
                <span>{{ wordCount }} 字</span>
                <span>{{ charCount }} 字符</span>
            </div>
        </div>
        
        <!-- 编辑区域 -->
        <div class="editor-container">
            <!-- 编辑区 -->
            <div class="editor-wrapper" :class="{ 'hide': !isPreview }">
                <textarea
                    ref="editorRef"
                    v-model="content"
                    class="editor-textarea"
                    :placeholder="placeholder"
                    @keydown="handleKeydown"
                ></textarea>
            </div>
            
            <!-- 预览区 -->
            <div 
                v-show="isPreview"
                ref="previewRef"
                class="preview-wrapper"
                v-html="renderedContent"
            ></div>
        </div>
    </div>
</template>

<style scoped>
.markdown-editor {
    border: 1px solid var(--border-normal);
    border-radius: var(--radius-medium);
    overflow: hidden;
    background: var(--bg-card);
    display: flex;
    flex-direction: column;
    transition: all 0.2s ease;
}

.markdown-editor.fullscreen {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 9999;
    border-radius: 0;
    margin: 0;
}

/* 工具栏样式 */
.toolbar {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    background: var(--bg-page);
    border-bottom: 1px solid var(--border-light);
    flex-wrap: wrap;
    gap: 4px;
}

.toolbar-group {
    display: flex;
    gap: 2px;
}

.toolbar-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: 1px solid transparent;
    background: transparent;
    border-radius: var(--radius-small);
    cursor: pointer;
    font-size: 14px;
    color: var(--text-primary);
    transition: all 0.2s ease;
}

.toolbar-btn:hover {
    background: var(--bg-hover);
}

.toolbar-btn.active {
    background: var(--zhihu-blue);
    color: white;
}

.toolbar-divider {
    width: 1px;
    height: 24px;
    background: var(--border-normal);
    margin: 0 8px;
}

.toolbar-stats {
    margin-left: auto;
    display: flex;
    gap: 12px;
    font-size: 12px;
    color: var(--text-secondary);
}

.toolbar-stats span {
    padding: 2px 8px;
    background: var(--bg-hover);
    border-radius: var(--radius-small);
}

/* 编辑区域 */
.editor-container {
    display: flex;
    flex: 1;
    overflow: hidden;
}

.editor-wrapper {
    flex: 1;
    overflow: hidden;
}

.editor-wrapper.hide {
    display: none;
}

.editor-textarea {
    width: 100%;
    height: 100%;
    min-height: 400px;
    padding: 16px;
    border: none;
    resize: none;
    font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
    font-size: 14px;
    line-height: 1.6;
    outline: none;
    box-sizing: border-box;
    background: var(--bg-card);
    color: var(--text-primary);
}

.editor-textarea::placeholder {
    color: var(--text-tertiary);
}

/* 预览区域 */
.preview-wrapper {
    flex: 1;
    padding: 16px;
    overflow-y: auto;
    background: var(--bg-page);
    border-left: 1px solid var(--border-light);
    line-height: 1.8;
    font-size: 15px;
    color: var(--text-primary);
}

.preview-wrapper :deep(h1),
.preview-wrapper :deep(h2),
.preview-wrapper :deep(h3),
.preview-wrapper :deep(h4),
.preview-wrapper :deep(h5),
.preview-wrapper :deep(h6) {
    margin-top: 24px;
    margin-bottom: 16px;
    font-weight: 600;
    line-height: 1.25;
    color: var(--text-primary);
}

.preview-wrapper :deep(h1) {
    font-size: 2em;
    border-bottom: 1px solid var(--border-light);
    padding-bottom: 0.3em;
}

.preview-wrapper :deep(h2) {
    font-size: 1.5em;
    border-bottom: 1px solid var(--border-light);
    padding-bottom: 0.3em;
}

.preview-wrapper :deep(h3) {
    font-size: 1.25em;
}

.preview-wrapper :deep(p) {
    margin-top: 0;
    margin-bottom: 16px;
}

.preview-wrapper :deep(code) {
    padding: 0.2em 0.4em;
    margin: 0;
    font-size: 85%;
    background-color: var(--bg-hover);
    border-radius: var(--radius-small);
    font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
    color: var(--text-primary);
}

.preview-wrapper :deep(pre) {
    padding: 16px;
    overflow: auto;
    font-size: 85%;
    line-height: 1.45;
    background-color: var(--bg-page);
    border-radius: var(--radius-small);
}

.preview-wrapper :deep(pre code) {
    display: inline;
    max-width: auto;
    padding: 0;
    margin: 0;
    overflow: visible;
    line-height: inherit;
    word-wrap: normal;
    background-color: transparent;
    border: 0;
}

.preview-wrapper :deep(blockquote) {
    padding: 0 1em;
    color: var(--text-secondary);
    border-left: 0.25em solid var(--border-normal);
    margin: 0 0 16px 0;
}

.preview-wrapper :deep(ul),
.preview-wrapper :deep(ol) {
    padding-left: 2em;
    margin-top: 0;
    margin-bottom: 16px;
}

.preview-wrapper :deep(a) {
    color: var(--zhihu-blue);
    text-decoration: none;
}

.preview-wrapper :deep(a):hover {
    text-decoration: underline;
}

.preview-wrapper :deep(img) {
    max-width: 100%;
    box-sizing: border-box;
}

.preview-wrapper :deep(table) {
    border-spacing: 0;
    border-collapse: collapse;
    margin-top: 0;
    margin-bottom: 16px;
}

.preview-wrapper :deep(table th),
.preview-wrapper :deep(table td) {
    padding: 6px 13px;
    border: 1px solid var(--border-normal);
}

.preview-wrapper :deep(table tr) {
    background-color: var(--bg-card);
}

.preview-wrapper :deep(table tr:nth-child(2n)) {
    background-color: var(--bg-page);
}

.empty-preview {
    color: var(--text-tertiary);
    font-style: italic;
    text-align: center;
    padding: 40px;
}

/* 响应式设计 */
@media (max-width: 768px) {
    .toolbar {
        justify-content: flex-start;
        overflow-x: auto;
    }

    .toolbar-stats {
        margin-left: 0;
        margin-top: 8px;
        width: 100%;
        justify-content: flex-start;
    }

    .editor-container {
        flex-direction: column;
    }

    .preview-wrapper {
        border-left: none;
        border-top: 1px solid var(--border-light);
    }
}
</style>