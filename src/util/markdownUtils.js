// src/utils/markdownUtils.js
import { marked } from 'marked';
import DOMPurify from 'dompurify';

// 配置 marked
marked.setOptions({
  breaks: true,
  gfm: true,
  sanitize: false // 由 DOMPurify 处理
});

// 清理空列表项的函数
export function cleanEmptyListItems(container) {
  const walker = document.createTreeWalker(
    container,
    NodeFilter.SHOW_ELEMENT,
    {
      acceptNode: (node) =>
        node.tagName === 'LI' ? NodeFilter.FILTER_ACCEPT : 
        (node.tagName === 'UL' || node.tagName === 'OL') ? NodeFilter.FILTER_SKIP :
        NodeFilter.FILTER_REJECT
    }
  );
  
  const emptyListItems = [];
  let node;
  while ((node = walker.nextNode())) {
    const text = node.textContent.replace(/\s|&nbsp;|\u00A0/g, '');
    if (text === '') {
      emptyListItems.push(node);
    }
  }
  
  // 移除所有空列表项
  emptyListItems.forEach(li => {
    const parentList = li.parentNode;
    if (parentList && (parentList.tagName === 'UL' || parentList.tagName === 'OL')) {
      if (parentList.children.length === 1) {
        parentList.parentNode.removeChild(parentList);
      } else {
        li.remove();
      }
    }
  });
}

// 解析 Markdown 并返回安全的 HTML
export function parseMarkdown(content) {
  try {
    // 预处理代码块中的特殊符号
    const sanitizedContent = content.replace(/`{3}[\s\S]*?`{3}/g, m => 
      m.replace(/</g, '&lt;').replace(/>/g, '&gt;')
    );
    
    const rawHtml = marked.parse(sanitizedContent, {
      mangle: false,
      headerIds: false
    });
    
    let cleanHtml = DOMPurify.sanitize(rawHtml, {
      FORBID_TAGS: ['style', 'script'],
      FORBID_ATTR: ['onerror', 'onload']
    });

    // 添加表格类名
    cleanHtml = cleanHtml
      .replace(/<table>/g, '<table class="markdown-table">')
      .replace(/<thead>/g, '<thead class="markdown-thead">')
      .replace(/<tbody>/g, '<tbody class="markdown-tbody">');
    
    return cleanHtml;
  } catch (e) {
    console.error('Markdown解析错误:', e);
    return content;
  }
}