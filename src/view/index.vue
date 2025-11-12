<template>
  <div class="container" :class="{ 'conversation-started': hasActiveChat }">
    <div
      class="main-content"
      :class="{
        'with-left-sidebar': showLeftSidebar,
      }"
    >
      <div
        v-if="messages.length || submitted"
        class="chat-messages"
        :class="{ 'with-sidebar': showLeftSidebar }"
      >
        <div class="chat-header">
          <div class="chat-header-text">
            <span class="eyebrow-label">Bossly Copilot Studio</span>
            <h2>专注你的实时对话</h2>
          </div>
          <div class="chat-header-meta">
            <span class="model-chip">{{ selectedModel }}</span>
          </div>
        </div>
        <div
          class="messages-container"
          ref="messagesContainer"
          @mouseup="handleTextSelection"
        >
          <div
            v-for="(message, index) in messages"
            :key="index"
            :class="[
              'message',
              message.role === 'user' ? 'user-message' : 'assistant-message',
            ]"
          >
            <div class="message-content-wrapper">
              <div class="message-content">
                <div
                  class="message-text"
                  :data-message-index="index"
                  v-html="renderHighlightedMessage(message.content, index)"
                ></div>
                <div class="message-time">
                  {{ formatTime(message.timestamp) }}
                </div>
              </div>
            </div>
          </div>

          <div v-if="isLoading" class="message assistant-message">
            <div class="message-content-wrapper">
              <div class="message-avatar">
                <div class="avatar assistant-avatar-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M9 12H15M12 9V15"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                    />
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      stroke-width="2"
                    />
                  </svg>
                </div>
              </div>
              <div class="message-content">
                <div class="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        class="sidebar"
        :class="{ expanded: showLeftSidebar }"
        @click="handleSidebarClick"
      >
        <div
          v-if="!showLeftSidebar"
          class="sidebar-toggle-hint"
          @mouseenter="showToggleHint = true"
          @mouseleave="showToggleHint = false"
        >
          <svg
            v-if="showToggleHint"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            class="double-arrow"
          >
            <path
              d="M15 18L9 12L15 6"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
            <path
              d="M9 18L3 12L9 6"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
        </div>

        <div class="pop-button" @click.stop="toggleLeftSidebar">
          <span>BOSSLY</span>
        </div>

        <div class="new-button" @click.stop="newChat">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M10 4V16M4 10H16"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
          <span v-if="showLeftSidebar" class="button-text">新建</span>
        </div>

        <div class="history-button">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path
              d="M10 1L12.09 6.26L18 7L13.5 11.74L15.09 17.26L10 14.5L4.91 17.26L6.5 11.74L2 7L7.91 6.26L10 1Z"
              fill="currentColor"
            />
            <path
              d="M10 18C14.4183 18 18 14.4183 18 10C18 5.58172 14.4183 2 10 2C5.58172 2 2 5.58172 2 10C2 14.4183 5.58172 18 10 18Z"
              stroke="currentColor"
              stroke-width="1"
              fill="none"
              opacity="0.3"
            />
          </svg>
          <span v-if="showLeftSidebar" class="button-text">优秀指令</span>
        </div>

        <div class="market-button" @click.stop="openPromptMarket">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path
              d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"
            ></path>
          </svg>
          <span v-if="showLeftSidebar" class="button-text">指令商城</span>
        </div>

        <div class="user-avatar">
          <div class="avatar-circle">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <circle
                cx="12"
                cy="7"
                r="4"
                stroke="currentColor"
                stroke-width="2"
              />
            </svg>
          </div>
          <span v-if="showLeftSidebar" class="button-text">用户</span>
        </div>
      </div>
    </div>

    <div
      class="input-section"
      :class="{
        'with-left-sidebar': showLeftSidebar,
        centered: !submitted && messages.length === 0,
      }"
    >
      <div v-if="!submitted && messages.length === 0" class="input-hero">
        <h1 style="font-size: 40px; margin-bottom: 20px">
          Bossly Copilot Studio
        </h1>
        <p
          style="
            max-width: 555px;
            margin: 0 auto;
            font-size: 16px;
            color: rgba(152, 152, 157, 1);
          "
        >
          专治AI智障的暴力引擎，当你第17次向ChatGPT解释"不是这个意思"时…兄弟，该使用我们的产品了
        </p>
      </div>

      <transition name="fade-move">
        <div v-if="!submitted" class="input-container1" ref="askInputRef">
          <div class="input-wrapper">
            <textarea
              class="main-input"
              :placeholder="
                messages.length === 0
                  ? '你希望通过AI解决一个怎样的工作请告诉我（例：我想整理周报/我想完成一个xxx的任务）'
                  : '继续对话...'
              "
              v-model.trim="askText"
              ref="textareaRef1"
              @input="adjustHeight"
              @keydown.ctrl.enter.prevent="handleSubmit"
              rows="4"
            ></textarea>

            <div class="input-controls">
              <div class="model-selector-wrapper" ref="modelSelectorWrapperRef">
                <button
                  class="model-selector-trigger"
                  @click="toggleModelDropdown"
                  :aria-expanded="isModelDropdownOpen"
                >
                  <span>{{ selectedModelLabel }}</span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    class="chevron-down"
                  >
                    <path
                      d="M4 6L8 10L12 6"
                      stroke="#5f6368"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </button>

                <transition name="fade-dropdown">
                  <div v-if="isModelDropdownOpen" class="model-dropdown-menu">
                    <div class="dropdown-header">选择模型</div>

                    <div
                      v-for="model in modelOptions"
                      :key="model.value"
                      class="model-option"
                      :class="{ selected: selectedModel === model.value }"
                      @click="selectModel(model.value)"
                    >
                      <div class="model-option-text">
                        <div class="model-option-title">{{ model.title }}</div>
                        <div class="model-option-subtitle">
                          {{ model.subtitle }}
                        </div>
                      </div>
                      <div
                        v-if="selectedModel === model.value"
                        class="check-icon"
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <circle cx="12" cy="12" r="10" fill="#4285F4" />
                          <path
                            d="M9 12.75L11.25 15L15 9.75"
                            stroke="white"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                        </svg>
                      </div>
                    </div>

                    <div class="divider"></div>

                    <div
                      class="model-option-upgrade"
                      @click="handleUpgradeClick"
                    >
                      <div class="model-option-text">
                        <div class="model-option-title">升级到 Bossly Plus</div>
                        <div class="model-option-subtitle">
                          我们最强大的模型和功能
                        </div>
                      </div>
                      <span class="upgrade-link">升级</span>
                    </div>
                  </div>
                </transition>
              </div>

              <div class="control-right">
                <div class="input-shortcut">
                  <span>Enter 换行</span>
                  <span>Ctrl + Enter 发送</span>
                </div>

                <button
                  class="send-button deepseek-button"
                  :class="{ active: isFirstButtonActive }"
                  @click="handleSubmit"
                  :disabled="isLoading"
                >
                  <el-icon>
                    <Position />
                  </el-icon>
                </button>
              </div>
            </div>
          </div>
        </div>
      </transition>

      <div v-if="!submitted && messages.length === 0" class="scenario-wrapper">
        <div class="scenario-header">
          <span>快捷场景</span>
        </div>
        <div class="empty-quick-list">
          <button
            v-for="scenario in quickPrompts"
            :key="scenario.title"
            class="empty-quick-pill"
            @click="applyQuickPrompt(scenario.prompt)"
          >
            <span>{{ scenario.title }}</span>
            <small>{{ scenario.description }}</small>
          </button>
        </div>
      </div>

      <transition name="slide-up">
        <div
          v-if="submitted"
          class="input-container"
          ref="askInputRef2"
        >
          <div class="input-wrapper">
            <textarea
              class="main-input"
              :placeholder="
                bosslyTick
                  ? '已进入指令确认模式'
                  : '请看看：任务指令是否符合您的预期。'
              "
              v-model.trim="askText2"
              ref="textareaRef2"
              @input="adjustHeight2"
              @keydown.ctrl.enter.prevent="handleSubmit2"
              rows="4"
            ></textarea>

            <div class="input-controls secondary-controls">
              <div class="control-left">
                <div
                  class="model-selector-wrapper"
                  ref="modelSelectorWrapperRef"
                >
                  <button
                    class="model-selector-trigger"
                    @click="toggleModelDropdown"
                    :aria-expanded="isModelDropdownOpen"
                  >
                    <span>{{ selectedModelLabel }}</span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      class="chevron-down"
                    >
                      <path
                        d="M4 6L8 10L12 6"
                        stroke="#5f6368"
                        stroke-width="1.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </button>

                  <transition name="fade-dropdown">
                    <div v-if="isModelDropdownOpen" class="model-dropdown-menu">
                      <div class="dropdown-header">选择模型</div>

                      <div
                        v-for="model in modelOptions"
                        :key="model.value"
                        class="model-option"
                        :class="{ selected: selectedModel === model.value }"
                        @click="selectModel(model.value)"
                      >
                        <div class="model-option-text">
                          <div class="model-option-title">
                            {{ model.title }}
                          </div>
                          <div class="model-option-subtitle">
                            {{ model.subtitle }}
                          </div>
                        </div>
                        <div
                          v-if="selectedModel === model.value"
                          class="check-icon"
                        >
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <circle cx="12" cy="12" r="10" fill="#4285F4" />
                            <path
                              d="M9 12.75L11.25 15L15 9.75"
                              stroke="white"
                              stroke-width="2"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                          </svg>
                        </div>
                      </div>

                      <div class="divider"></div>

                      <div
                        class="model-option-upgrade"
                        @click="handleUpgradeClick"
                      >
                        <div class="model-option-text">
                          <div class="model-option-title">
                            升级到 Bossly Plus
                          </div>
                          <div class="model-option-subtitle">
                            我们最强大的模型和功能
                          </div>
                        </div>
                        <span class="upgrade-link">升级</span>
                      </div>
                    </div>
                  </transition>
                </div>
                <button
                  v-if="hasFeedback && !bosslyTick"
                  class="model-selector-trigger feedback-view-btn"
                  @click="showFeedbackDialog"
                >
                  查看反馈
                </button>
              </div>

              <div class="control-right">
                <div v-if="!bosslyTick" class="input-shortcut">
                  <span>Enter 换行</span>
                  <span>Ctrl + Enter 发送</span>
                </div>
                <button
                  v-if="!bosslyTick"
                  class="send-button"
                  :class="{ active: isSecondButtonActive }"
                  @click="handleSubmit2"
                  :disabled="isLoading"
                >
                  <el-icon>
                    <Position />
                  </el-icon>
                </button>
                <div v-if="bosslyTick" class="input-shortcut">
                  <span>点击跳转Bossly</span>
                  <span>生成独属于你的Prompt</span>
                </div>
                <button
                  v-if="bosslyTick"
                  class="send-button prompt-run-button"
                  @click="handlePromptRun"
                  :disabled="isLoading"
                >
                  <el-icon> <Star /> </el-icon>
                  <span>Prompt Run</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>

    <div
      v-if="showActionButtons"
      class="action-buttons"
      :style="actionButtonStyle"
    >
      <el-button size="small" type="success" @click="handleAgree"
        >认可</el-button
      >
      <el-button size="small" type="danger" @click="handleDisagree"
        >不认可</el-button
      >
      <el-button size="small" type="warning" @click="handleFeedback"
        >反馈</el-button
      >
    </div>

    <div
      v-if="showFeedbackInput"
      class="feedback-input-box"
      :style="inputBoxStyle"
      ref="feedbackInputBoxRef"
      @click.stop
    >
      <el-input
        ref="feedbackInputRef"
        v-model="feedbackInputReason"
        type="textarea"
        :rows="1"
        placeholder="输入反馈理由"
        class="feedback-textarea"
        @input="adjustFeedbackHeight"
      />
      <div class="input-box-footer">
        <el-button type="info" size="small" @click="closeFeedbackInputBox"
          >取消</el-button
        >
        <el-button type="primary" size="small" @click="submitFeedback"
          >发送</el-button
        >
      </div>
    </div>

    <el-dialog
      v-model="feedbackDialogVisible"
      title="用户反馈"
      width="70%"
      center
    >
      <div class="feedback-container">
        <div class="feedback-section">
          <h4>认可的内容</h4>
          <div
            v-for="item in feedbackData.agree"
            :key="item.id"
            class="feedback-item"
          >
            <div class="feedback-content">
              <span>{{ item.content }}</span>
              <div v-if="item.reason" class="feedback-reason">
                理由: {{ item.reason }}
              </div>
            </div>
            <el-button
              type="danger"
              :icon="Close"
              circle
              @click="removeFeedback(item.id, 'agree')"
            ></el-button>
          </div>
          <div v-if="feedbackData.agree.length === 0" class="empty-tip">
            暂无认可内容
          </div>
        </div>

        <div class="feedback-section">
          <h4>不认可的内容</h4>
          <div
            v-for="item in feedbackData.disagree"
            :key="item.id"
            class="feedback-item"
          >
            <div class="feedback-content">
              <span>{{ item.content }}</span>
              <div v-if="item.reason" class="feedback-reason">
                理由: {{ item.reason }}
              </div>
            </div>
            <el-button
              type="danger"
              :icon="Close"
              circle
              @click="removeFeedback(item.id, 'disagree')"
            ></el-button>
          </div>
          <div v-if="feedbackData.disagree.length === 0" class="empty-tip">
            暂无否定内容
          </div>
        </div>

        <div class="feedback-section">
          <h4>反馈的内容</h4>
          <div
            v-for="item in feedbackData.feedback"
            :key="item.id"
            class="feedback-item"
          >
            <div class="feedback-content">
              <span>{{ item.content }}</span>
              <div v-if="item.reason" class="feedback-reason">
                理由: {{ item.reason }}
              </div>
            </div>
            <el-button
              type="danger"
              :icon="Close"
              circle
              @click="removeFeedback(item.id, 'feedback')"
            ></el-button>
          </div>
          <div v-if="feedbackData.feedback.length === 0" class="empty-tip">
            暂无反馈内容
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  nextTick,
  computed,
  watch,
  onBeforeUnmount,
} from "vue";
import axios from "axios";
import { ElMessage, ElDialog, ElButton, ElInput } from "element-plus";
// 移除未使用的 markdownUtils
// import { parseMarkdown } from "../util/markdownUtils";
import { Position, Star, Close } from "@element-plus/icons-vue";
import { useRouter } from "vue-router";
const router = useRouter();
// 左侧侧边栏状态
const showLeftSidebar = ref(false);
const showToggleHint = ref(false);

// 状态控制
const submitted = ref(false);
const askText = ref("");
const askText2 = ref("");
const textareaRef1 = ref(null);
const textareaRef2 = ref(null);
const containerHeight = ref("auto");
const containerHeight2 = ref("auto");
const data_id = ref("");
const bosslyTick = ref(false);
const full_task_description = ref("");
const showPromptRunButton = ref(false);
// 对话状态
const messages = ref([]);
const isLoading = ref(false);
const messagesContainer = ref(null);

// 响应式数据
const textareaRef = ref(null);
const inputText = ref("");

// 模型下拉菜单状态
const isModelDropdownOpen = ref(false);
// 用于检测外部点击
const modelSelectorWrapperRef = ref(null);
// 默认选中 '标准版'
const selectedModel = ref("V1 标准版");
// 默认选中V1版本的appid
const App_id = ref("c148e204-8d28-49bb-82b1-d48987433ed5");
// 对其需求聊天的appid
const chatAppid = ref("d2e48bf6-92b8-4cc3-bbe1-fd87cb6b52b5");
// access_token定义
const access_token = ref("");
// ChatId定义
const ChatId = ref("");

// 高亮数据 (按消息索引存储)
// 结构: { 0: [highlightObj1], 2: [highlightObj2, highlightObj3] }
const messageHighlights = ref({});

// 反馈数据 (用于对话框)
const feedbackData = ref({
  agree: [],
  disagree: [],
  feedback: [],
});

// 反馈对话框
const feedbackDialogVisible = ref(false);

// 浮动操作按钮
const showActionButtons = ref(false);
const actionButtonPosition = ref({ top: 0, left: 0 });
const selectedTextInfo = ref(null); // { text, startOffset, endOffset, messageIndex }
const savedRange = ref(null);

// 浮动输入框
const showFeedbackInput = ref(false);
const feedbackInputPosition = ref({ top: 0, left: 0 });
const feedbackInputReason = ref("");
const currentFeedbackType = ref(""); // 'agree', 'disagree', 'feedback'
const feedbackInputRef = ref(null);
const feedbackInputBoxRef = ref(null);

const quickPrompts = ref([
  {
    title: "整理周报",
    description: "提炼亮点 + 下一步",
    prompt:
      "请帮我整理一份结构清晰的周报，包含本周成果数据亮点下周计划三段内容：",
  },
  {
    title: "客户邮件润色",
    description: "保持专业友好",
    prompt:
      "请用更专业、友好的语气润色下面这封客户邮件，并确保逻辑清晰、语气一致：",
  },
  {
    title: "方案拆解",
    description: "明确步骤和风险",
    prompt: "我有一个任务需要拆解，请根据描述输出目标关键步骤风险提示：",
  },
]);

// 模型配置
const modelOptions = ref([
  {
    value: "V1 标准版",
    title: "您的全能日常助手",
    subtitle: "V1 For Everyday Tasks",
    appid: "c148e204-8d28-49bb-82b1-d48987433ed5",
  },
  {
    value: "V2 深度思考版",
    title: "攻克复杂难题的智慧引擎",
    subtitle: "V2 For Complex Challenges",
    appid: "5bfab209-2591-418c-8084-ede581b16154",
  },
  {
    value: "V3 极速版",
    title: "无缝流畅的即时知识助手",
    subtitle: "V3 For Instant Results",
    appid: "88ba2d62-d7de-4990-bb97-c73bd56ec5c4",
  },
]);

// 计算属性：是否有反馈
const hasFeedback = computed(() => {
  return (
    feedbackData.value.agree.length > 0 ||
    feedbackData.value.disagree.length > 0 ||
    feedbackData.value.feedback.length > 0
  );
});

// 计算按钮样式
const actionButtonStyle = computed(() => ({
  top: `${actionButtonPosition.value.top}px`,
  left: `${actionButtonPosition.value.left}px`,
  position: "fixed",
  zIndex: 1000,
}));

// 计算输入框样式
const inputBoxStyle = computed(() => ({
  top: `${feedbackInputPosition.value.top}px`,
  left: `${feedbackInputPosition.value.left}px`,
  position: "fixed",
  zIndex: 1001,
}));

// 辅助函数：计算全局偏移 (移植自 chat.vue)
const getGlobalOffset = (container, node, offset) => {
  if (!container || !container.contains(node)) {
    return -1;
  }
  let totalOffset = 0;
  const treeWalker = document.createTreeWalker(
    container,
    NodeFilter.SHOW_TEXT,
    null,
    false
  );
  let found = false;
  while (treeWalker.nextNode()) {
    const currentNode = treeWalker.currentNode;
    if (currentNode === node) {
      found = true;
      return totalOffset + Math.min(offset, currentNode.textContent.length);
    }
    totalOffset += currentNode.textContent.length;
  }
  if (
    !found &&
    node.nodeType === Node.ELEMENT_NODE &&
    node.childNodes.length > 0
  ) {
    for (const child of node.childNodes) {
      const childOffset = getGlobalOffset(container, child, 0);
      if (childOffset >= 0) {
        return childOffset + offset;
      }
    }
  }
  return -1;
};

// 渲染高亮消息
const renderHighlightedMessage = (rawContent, messageIndex) => {
  const highlights = messageHighlights.value[messageIndex] || [];
  if (!rawContent) return "";

  // 如果没有高亮，直接返回原始HTML
  if (highlights.length === 0) {
    return rawContent;
  }

  try {
    // 1. 获取所有高亮，并按开始位置倒序排序
    const sortedHighlights = [...highlights].sort(
      (a, b) => b.startOffset - a.startOffset
    );

    // 2. 将原始HTML作为“正在处理”的HTML
    let processedHtml = rawContent;

    // 3. 遍历每一个高亮
    for (const hl of sortedHighlights) {
      // 4. 为这一个高亮创建临时的DOM容器并加载上一步处理过的HTML (processedHtml)
      const container = document.createElement("div");
      container.innerHTML = processedHtml;

      // 5. 重新计算当前DOM状态下的所有文本节点和偏移量
      const textNodes = [];
      const walker = document.createTreeWalker(
        container,
        NodeFilter.SHOW_TEXT,
        null,
        false
      );
      let cur;
      while ((cur = walker.nextNode())) {
        textNodes.push(cur);
      }

      let totalOffset = 0;
      const offsets = textNodes.map((node) => {
        const start = totalOffset;
        totalOffset += node.textContent.length;
        return { node, start, end: start + node.textContent.length };
      });
      // ----------------------------------------------------

      // 6. 找到当前高亮 (hl) 对应的节点范围
      const startIndex = offsets.findIndex(
        (o) => hl.startOffset >= o.start && hl.startOffset < o.end
      );
      const endIndex = offsets.findIndex(
        (o) => hl.endOffset > o.start && hl.endOffset <= o.end
      );

      // 7. 如果找到了，应用高亮 (这部分逻辑与你原有的相同)
      if (startIndex !== -1 && endIndex !== -1) {
        for (let i = endIndex; i >= startIndex; i--) {
          const { node, start: nodeGlobalStart } = offsets[i];
          const parent = node.parentNode;
          if (!parent) continue;

          const localStart =
            i === startIndex ? hl.startOffset - nodeGlobalStart : 0;
          const localEnd =
            i === endIndex
              ? hl.endOffset - nodeGlobalStart
              : node.textContent.length;

          const text = node.textContent;
          const before = text.slice(0, localStart);
          const middle = text.slice(localStart, localEnd);
          const after = text.slice(localEnd);

          const frag = document.createDocumentFragment();
          if (before.length > 0)
            frag.appendChild(document.createTextNode(before));

          const span = document.createElement("span");
          span.className = `highlight-${hl.type}`;
          span.setAttribute("data-highlight-id", hl.id);
          span.appendChild(document.createTextNode(middle));
          frag.appendChild(span);

          if (after.length > 0)
            frag.appendChild(document.createTextNode(after));

          parent.replaceChild(frag, node);
        }
      }

      // 8. 关键: 将修改后的DOM序列化，存回 processedHtml
      //    以便下一次循环 (处理上一个高亮) 时使用
      processedHtml = container.innerHTML;
    }

    // 9. 返回处理完所有高亮后的最终HTML
    return processedHtml;
  } catch (e) {
    console.error("渲染高亮失败:", e);
    return rawContent; // 失败时回退到原始HTML
  }
};

// 文本选择处理
const handleTextSelection = async () => {
  const selection = window.getSelection();
  if (!selection.toString().trim()) {
    showActionButtons.value = false;
    return;
  }

  const range = selection.getRangeAt(0);

  // 检查 startContainer 是否为文本节点 (Node.TEXT_NODE === 3)
  // 如果是，获取其父元素，否则直接使用该节点
  let containerNode = range.startContainer;
  if (containerNode.nodeType === 3) {
    containerNode = containerNode.parentElement;
  }
  // 现在 containerNode 必定是一个 Element，可以安全调用 .closest()
  const messageTextElement = containerNode.closest(".message-text");

  // 确保选择在 .message-text 内部
  if (
    !messageTextElement ||
    !messagesContainer.value.contains(messageTextElement)
  ) {
    showActionButtons.value = false;
    return;
  }

  const messageIndex = messageTextElement.dataset.messageIndex;
  if (messageIndex === undefined) {
    showActionButtons.value = false;
    return;
  }

  const container = messageTextElement;
  const globalStart = getGlobalOffset(
    container,
    range.startContainer,
    range.startOffset
  );
  const globalEnd = getGlobalOffset(
    container,
    range.endContainer,
    range.endOffset
  );

  if (globalStart === -1 || globalEnd === -1 || globalStart >= globalEnd) {
    ElMessage.warning("请选择有效的文本范围");
    return;
  }

  const currentHighlights = messageHighlights.value[messageIndex] || [];
  const isOverlap = currentHighlights.some(
    (hl) =>
      (globalStart >= hl.startOffset && globalStart < hl.endOffset) ||
      (globalEnd > hl.startOffset && globalEnd <= hl.endOffset) ||
      (globalStart <= hl.startOffset && globalEnd >= hl.endOffset)
  );

  if (isOverlap) {
    selection.removeAllRanges();
    ElMessage.warning("该区域已被标注，不可重复选择");
    showActionButtons.value = false;
    return;
  }

  const rect = range.getBoundingClientRect();
  savedRange.value = range.cloneRange();

  // 计算按钮位置
  const MARGIN = 8;
  const btnW = 180; // 估算按钮宽度
  const btnH = 32; // 估算按钮高度
  let left = rect.left + rect.width / 2;
  let top = rect.top - btnH - MARGIN;
  if (top < MARGIN) {
    top = rect.bottom + MARGIN;
  }

  actionButtonPosition.value = { top, left };
  selectedTextInfo.value = {
    text: selection.toString(),
    startOffset: globalStart,
    endOffset: globalEnd,
    messageIndex: parseInt(messageIndex, 10),
  };
  showActionButtons.value = true;
};

// 按钮处理
const handleAgree = () => {
  currentFeedbackType.value = "agree";
  showFeedbackInputBox("认可这段内容");
};
const handleDisagree = () => {
  currentFeedbackType.value = "disagree";
  showFeedbackInputBox("不认可这段内容");
};
const handleFeedback = () => {
  currentFeedbackType.value = "feedback";
  showFeedbackInputBox();
};

// 显示反馈输入框
const showFeedbackInputBox = (defaultReason = "") => {
  showActionButtons.value = false;
  const range = savedRange.value;
  if (!range) return;

  const rect = range.getBoundingClientRect();
  feedbackInputPosition.value = {
    top: rect.bottom + 8,
    left: rect.left + rect.width / 2 - 150, // 居中
  };

  showFeedbackInput.value = true;
  feedbackInputReason.value = defaultReason;

  if (currentFeedbackType.value === "feedback") {
    nextTick(() => {
      feedbackInputRef.value?.focus();
    });
  }

  setTimeout(() => {
    document.addEventListener("click", handleClickOutsideFeedbackBox);
  }, 0);
};

// 点击外部关闭输入框
const handleClickOutsideFeedbackBox = (event) => {
  if (
    feedbackInputBoxRef.value &&
    !feedbackInputBoxRef.value.contains(event.target)
  ) {
    closeFeedbackInputBox();
  }
};

// 关闭反馈输入框
const closeFeedbackInputBox = () => {
  showFeedbackInput.value = false;
  feedbackInputReason.value = "";
  savedRange.value = null;
  currentFeedbackType.value = "";
  document.removeEventListener("click", handleClickOutsideFeedbackBox);
};

// 保存反馈数据到本地存储
const saveFeedbackToLocalStorage = () => {
  localStorage.setItem(
    "messageHighlights",
    JSON.stringify(messageHighlights.value)
  );
  localStorage.setItem("feedbackData", JSON.stringify(feedbackData.value));
};

// 提交反馈
const submitFeedback = () => {
  if (!currentFeedbackType.value || !selectedTextInfo.value) return;

  const { text, startOffset, endOffset, messageIndex } = selectedTextInfo.value;
  const type = currentFeedbackType.value;
  let reason = feedbackInputReason.value;

  if (type === "feedback" && !reason.trim()) {
    ElMessage.warning("请输入反馈内容");
    feedbackInputRef.value?.focus();
    return;
  }

  // ** 修正：如果理由是默认占位符，则清空 **
  if (
    (type === "agree" && reason === "认可这段内容") ||
    (type === "disagree" && reason === "不认可这段内容")
  ) {
    reason = "";
  }

  const highlightId =
    Date.now().toString() + Math.random().toString(36).substring(2, 5);

  // 1. 添加到高亮数组
  const newHighlight = {
    id: highlightId,
    type: type,
    text: text,
    reason: reason,
    startOffset: startOffset,
    endOffset: endOffset,
  };
  if (!messageHighlights.value[messageIndex]) {
    messageHighlights.value[messageIndex] = [];
  }
  messageHighlights.value[messageIndex].push(newHighlight);

  // 2. 添加到反馈数据 (用于对话框)
  const feedbackItem = {
    id: highlightId,
    content: text,
    reason: reason,
    messageIndex: messageIndex, // 存储索引以便删除
  };
  feedbackData.value[type].push(feedbackItem);

  closeFeedbackInputBox();
  ElMessage.success("反馈提交成功");
  saveFeedbackToLocalStorage();
};

// 显示反馈对话框
const showFeedbackDialog = () => {
  feedbackDialogVisible.value = true;
};

// 删除反馈
const removeFeedback = (id, type) => {
  // 1. 从 feedbackData 中移除
  let messageIndex = -1;
  feedbackData.value[type] = feedbackData.value[type].filter((item) => {
    if (item.id === id) {
      messageIndex = item.messageIndex;
      return false;
    }
    return true;
  });

  // 2. 从 messageHighlights 中移除
  if (messageIndex > -1 && messageHighlights.value[messageIndex]) {
    messageHighlights.value[messageIndex] = messageHighlights.value[
      messageIndex
    ].filter((hl) => hl.id !== id);
  }

  ElMessage.success("反馈已删除");
  saveFeedbackToLocalStorage();
};

// 适配反馈输入框高度
const adjustFeedbackHeight = () => {
  const textarea = feedbackInputRef.value;
  if (!textarea) return;
  const el = textarea.$el.querySelector("textarea");
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
};

// 计算属性，用于在按钮上显示 "版本"
const selectedModelLabel = computed(() => {
  const model = modelOptions.value.find((m) => m.value === selectedModel.value);
  return model ? model.subtitle : "";
});

// 切换下拉菜单显示
const toggleModelDropdown = () => {
  isModelDropdownOpen.value = !isModelDropdownOpen.value;
};

// 选择一个新模型
const selectModel = (modelValue) => {
  selectedModel.value = modelValue;
  isModelDropdownOpen.value = false;
  onModelChange();
};

// 切换模型
const onModelChange = () => {
  // 1. 根据 selectedModel.value (例如 "V1 标准版")
  // 从 modelOptions 数组中找到完整的模型对象
  const currentModel = modelOptions.value.find(
    (m) => m.value === selectedModel.value
  );

  // 2. 检查是否找到了对象，然后打印其 appid
  if (currentModel) {
    App_id.value = currentModel.appid;
    console.log("切换模型的 AppID:", App_id.value);
  } else {
    // 作为备用，如果没找到就打印提示
    console.log("未找到模型配置:", selectedModel.value);
  }

  // 重新初始化API（更换App_id）
};

// 点击升级
const handleUpgradeClick = () => {
  console.log("用户点击了升级");
  isModelDropdownOpen.value = false;
  // 在这里添加跳转或弹窗逻辑
};

// 点击跳转Bossly
const handlePromptRun = () => {
  const task = localStorage.getItem("full_task_description");
  if (task !== null) {
    router.push("/chat");
  }
};

// 点击外部关闭菜单
const handleClickOutside = (event) => {
  if (
    modelSelectorWrapperRef.value &&
    !modelSelectorWrapperRef.value.contains(event.target)
  ) {
    isModelDropdownOpen.value = false;
  }
};

const applyQuickPrompt = (prompt) => {
  if (submitted.value) {
    askText2.value = prompt;
    nextTick(() => {
      adjustHeight2();
      textareaRef2.value?.focus();
    });
    return;
  }

  askText.value = prompt;
  nextTick(() => {
    adjustHeight();
    textareaRef1.value?.focus();
  });
};

const showHint = computed(() => inputText.value.length > 0);
const hasActiveChat = computed(
  () => submitted.value || messages.value.length > 0
);

onMounted(() => {
  const savedSubmitted = localStorage.getItem("submitted");
  if (savedSubmitted !== null) {
    submitted.value = JSON.parse(savedSubmitted);
  }

  // 加载历史消息
  const savedMessages = localStorage.getItem("chatMessages");
  if (savedMessages) {
    messages.value = JSON.parse(savedMessages);
  }

  // 新增：加载反馈数据
  const savedHighlights = localStorage.getItem("messageHighlights");
  if (savedHighlights) {
    messageHighlights.value = JSON.parse(savedHighlights);
  }
  const savedFeedbackData = localStorage.getItem("feedbackData");
  if (savedFeedbackData) {
    const parsedData = JSON.parse(savedFeedbackData);
    // 确保数据结构正确
    feedbackData.value = {
      agree: parsedData.agree || [],
      disagree: parsedData.disagree || [],
      feedback: parsedData.feedback || [],
    };
  }
  // ---

  ChatId.value = localStorage.getItem("chatId");

  nextTick(() => {
    if (textareaRef1.value && !submitted.value) {
      containerHeight.value = `${textareaRef1.value.parentElement.clientHeight}px`;
      adjustHeight();
    } else if (textareaRef2.value && submitted.value) {
      if (textareaRef2.value) {
        adjustHeight2();
      }
    }
    scrollToBottom();
  });
  // access_token获取
  access_token.value = localStorage.getItem("access_token");
  document.addEventListener("click", handleClickOutside);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleClickOutside);
  // 确保移除反馈输入框的监听器
  document.removeEventListener("click", handleClickOutsideFeedbackBox);
});

// input自适应高度
const adjustHeight = () => {
  const textarea = textareaRef1.value;
  if (!textarea) return;
  textarea.style.height = "auto";
  textarea.style.height = textarea.scrollHeight + "px";
  let newHeight = textarea.scrollHeight;
  if (newHeight > 200) newHeight = 200;
  textarea.style.height = `${newHeight}px`;

  const container =
    textarea.closest(".input-container1") ||
    textarea.parentElement.parentElement;
  const headerEl = container?.querySelector(".input-header");
  const footerEl = container?.querySelector(".input-footer");
  const hintEl = container?.querySelector(".input-hint");

  const headerHeight = headerEl ? headerEl.clientHeight : 0;
  const footerHeight = footerEl ? footerEl.clientHeight : 0;
  const hintHeight = hintEl ? hintEl.clientHeight : 0;

  const padding = 30;

  const totalHeight =
    newHeight + headerHeight + footerHeight + hintHeight + padding;
  containerHeight.value = `${Math.max(100, Math.min(totalHeight, 250))}px`;
};

// adjustHeight2
const adjustHeight2 = () => {
  const textarea = textareaRef2.value;
  if (!textarea) return;

  const container =
    textarea.closest(".input-container") ||
    textarea.parentElement?.parentElement;
  if (!container) return;

  textarea.style.height = "auto";
  // 最小行高修正
  const minHeight = 24 * 4; // 假设每行 24px, rows="4" 时的最小高度
  let newHeight = textarea.scrollHeight;
  if (newHeight > 60) newHeight = 60; // 保持 max-height 60
  textarea.style.height = `${newHeight}px`;

  const controlsEl = container.querySelector(".secondary-controls");
  const controlsHeight = controlsEl ? controlsEl.clientHeight : 0;

  // 12px 底部 padding, 8px 顶部 padding (main-input 上方的)
  const padding = 20;
  const totalHeight = newHeight + controlsHeight + padding;

  containerHeight2.value = `${Math.max(80, Math.min(totalHeight, 100))}px`;
};

// 提交函数，添加对话功能
const handleSubmit = async () => {
  if (!askText.value.trim() || isLoading.value) return;
  const processedPrompt = askText.value.replace(/\n/g, "");
  const currentPrompt = processedPrompt.trim();
  submitted.value = true;
  isLoading.value = true;
  askText.value = "";
  // 添加用户消息到对话
  addMessage(currentPrompt, "user");

  const historyPayload = messages.value.slice();

  scrollToBottom(); // 滚动到新消息
  // 立即调用 adjustHeight2() 以初始化新出现的追问输入框
  nextTick(() => {
    adjustHeight2();
    textareaRef2.value?.focus(); // 聚焦追问输入框
  });
  if (!ChatId.value) {
    try {
      const createResponse = await axios.post(
        "/api/v1/chat/",
        {
          model: "gpt-4o",
          context_length: 4000,
        },
        { headers: { Authorization: `Bearer ${access_token.value}` } }
      );
      if (createResponse.status === 200) {
        ChatId.value = createResponse.data.id;
        localStorage.setItem("chatId", ChatId.value);
      }
    } catch (e) {
      console.log("创建对话失败", e);
      ElMessage.error("创建对话失败");
      isLoading.value = false;
      // messages.value.splice(assistantMessageIndex, 1); // 移除占位符
      return;
    }
  }
  try {
    if (ChatId.value) {
      const Response = await axios.post(
        `/api/v1/chat/${ChatId.value}/message/data`,
        {
          // 将用户消息和历史放入请求体
          user_message: currentPrompt,
          history: historyPayload,
        },
        {
          headers: {
            Authorization: `Bearer ${access_token.value}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (Response.status === 200) {
        data_id.value = Response.data.data_id;
        const assistantMessageIndex = messages.value.length;
        await handleStreaming(assistantMessageIndex);
      }
    }
  } catch (e) {
    console.log("提交失败", e);
    ElMessage.error("提交失败");
    // 失败处理
    // messages.value[assistantMessageIndex].content = "抱歉，网络错误，请重试。";
  } finally {
    // ...
  }
  if (bosslyTick.value) {
    console.log("bossly");
  } else {
    console.log("chat");
  }
};

// handleStreaming
const handleStreaming = (messageIndex) => {
  // messageIndex 此时是 messages.value.length，即新消息应该插入的位置
  return new Promise((resolve, reject) => {
    // 确保 ChatId 和 data_id 存在
    if (!ChatId.value || !data_id.value) {
      isLoading.value = false;
      return reject(new Error("ChatId or data_id is missing."));
    }
    // 确保 URL 参数被正确编码
    const token = encodeURIComponent(access_token.value);
    const sseUrl = `/api/v1/chat/${ChatId.value}/message/stream?app_id=${chatAppid.value}&data_id=${data_id.value}&token=${token}`;
    const source = new EventSource(sseUrl);
    let fullResponse = "";
    let finalPrediction = null;
    // 助手消息是否已添加到 messages 数组
    let messageAdded = false;

    source.onopen = () => {
      console.log("SSE 连接已建立");
    };

    source.onmessage = (event) => {
      const data = event.data;

      // 1. 处理 [DONE] 标志
      if (data === "[DONE]") {
        source.close();
        isLoading.value = false; // 关键：关闭加载指示器

        // 确保最终内容被保存 (如果 messageAdded 为 true)
        if (messageAdded) {
          // 注意：此处 messageIndex 是新消息的目标索引，但因为我们是 push，所以实际索引是 messageIndex
          messages.value[messageIndex].content = fullResponse;
          localStorage.setItem("chatMessages", JSON.stringify(messages.value));
        }

        // 处理 finalPrediction / bosslyTick
        if (finalPrediction) {
          bosslyTick.value = finalPrediction.final; // 赋值给 bosslyTick
          // 存进本地存储中 (注意：如果是对象，需要 JSON.stringify)
          localStorage.setItem("bosslyTick", bosslyTick.value);
          console.log("BosslyTick saved to localStorage:", bosslyTick.value);
          // 存储 full_task_description

          if (finalPrediction.full_task_description) {
            full_task_description.value = finalPrediction.full_task_description;
            localStorage.setItem(
              "full_task_description",
              full_task_description.value
            );
            console.log(
              "Full task description saved:",
              full_task_description.value
            );
          }
        }
        // 根据 bosslyTick 状态切换输入框内容和显示按钮
        if (bosslyTick.value) {
          askText2.value = full_task_description.value || ""; // 切换输入框内容
          showPromptRunButton.value = true; // 显示新按钮
        } else {
          showPromptRunButton.value = false; // 隐藏新按钮
        }

        // 确保滚动和输入框高度调整
        nextTick(() => {
          scrollToBottom();
          adjustHeight2();
        });

        return resolve();
      }

      // 2. 处理 JSON 数据
      try {
        const json = JSON.parse(data);
        // 持续接收并更新 finalPrediction，直到流结束
        if (json.prediction) {
          finalPrediction = json.prediction;
        }
        // 检查是否有实际的内容块
        const chunkData = json.chunk || json.prediction;

        if (chunkData && (chunkData.response_content || chunkData.text)) {
          let contentChunk = chunkData.response_content || chunkData.text;

          if (!messageAdded) {
            // 第一次收到内容时，才创建助手消息
            messages.value.push({
              content: contentChunk, // 用第一块内容初始化
              role: "assistant",
              timestamp: new Date(),
            });
            fullResponse = contentChunk;
            messageAdded = true;
            scrollToBottom(); // 立即滚动到新创建的气泡
            // messageIndex 此时已是 messages.value.length - 1
            return;
          }

          // 之后收到内容时，追加
          fullResponse += contentChunk;

          // 实时更新消息内容 (messageIndex 是创建时的索引)
          messages.value[messageIndex].content = fullResponse;
          scrollToBottom(); // 滚动以显示新内容
        }

        if (json.prediction) {
          finalPrediction = json.prediction;
        }
      } catch (e) {
        console.error("解析 SSE 数据失败:", e, "原始数据:", data);
      }
    };

    source.onerror = (error) => {
      console.error("SSE 发生错误", error);
      source.close();

      // 错误处理：
      if (messageAdded) {
        // 如果气泡已存在，则追加错误提示
        messages.value[messageIndex].content +=
          "\n\n(流式传输中断，请刷新重试)";
        localStorage.setItem("chatMessages", JSON.stringify(messages.value));
      } else {
        // 如果气泡还未创建，则创建一条错误消息
        messages.value.push({
          content: "抱歉，请求失败或流式传输中断。",
          role: "assistant",
          timestamp: new Date(),
        });
        scrollToBottom();
      }

      isLoading.value = false; // 关闭加载指示器
      reject(error);
    };
  });
};

// 第二次提交（追问/指令确认）
const handleSubmit2 = async () => {
  const processedText = askText2.value.replace(/\n/g, "");
  const currentPrompt = processedText.trim(); // 1. 捕获当前用户输入
  const hiddenFeedbackString = getHiddenFeedbackString();
  // 拼接最终发送的消息： 用户可见内容 + 隐藏反馈字符串
  const messageToSend = currentPrompt + hiddenFeedbackString;

  if (messageToSend.trim() === "" || isLoading.value) return;
  if (bosslyTick.value) {
    bosslyTick.value = false;
    showPromptRunButton.value = false;
  }

  isLoading.value = true; // 开启加载状态
  // 添加用户消息到对话
  addMessage(currentPrompt, "user"); // 2. 添加用户消息
  askText2.value = "";
  // 清除所有反馈数据和高亮
  messageHighlights.value = {};
  feedbackData.value = { agree: [], disagree: [], feedback: [] };
  localStorage.removeItem("messageHighlights");
  localStorage.removeItem("feedbackData");
  // 创建历史副本
  const historyPayload = messages.value.slice();

  scrollToBottom(); // 滚动到新消息
  // 调整输入框高度 (清空后)
  nextTick(() => {
    adjustHeight2();
    textareaRef2.value?.focus();
  });
  try {
    if (ChatId.value) {
      // 5. POST message/data
      const Response = await axios.post(
        `/api/v1/chat/${ChatId.value}/message/data`,
        {
          // 请求体
          user_message: messageToSend,
          history: historyPayload,
        },
        {
          // Axios 配置和 Headers
          headers: {
            Authorization: `Bearer ${access_token.value}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (Response.status === 200) {
        data_id.value = Response.data.data_id;
        const assistantMessageIndex = messages.value.length;
        // 开始流式输出
        await handleStreaming(assistantMessageIndex);
      }
    }
  } catch (e) {
    console.log("提交失败", e);
    ElMessage.error("追问提交失败");
    // messages.value[assistantMessageIndex].content = "抱歉，网络错误，请重试。";
  } finally {
    isLoading.value = false;
  }
};

// 对话功能函数
const addMessage = (content, role) => {
  messages.value.push({
    content: content, // 存储原始HTML (或文本)
    role,
    timestamp: new Date(),
  });

  localStorage.setItem("chatMessages", JSON.stringify(messages.value));
  scrollToBottom();
};

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
    }
  });
};

const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

// 侧边栏函数
const toggleLeftSidebar = () => {
  showLeftSidebar.value = !showLeftSidebar.value;
};

const handleSidebarClick = (event) => {
  if (
    !event.target.closest(
      ".pop-button, .new-button, .history-button, .user-avatar"
    )
  ) {
    toggleLeftSidebar();
  }
};

const newChat = () => {
  localStorage.removeItem("submitted");
  localStorage.removeItem("chatMessages");
  // 新增：清除反馈的本地存储
  localStorage.removeItem("messageHighlights");
  localStorage.removeItem("feedbackData");

  askText.value = "";
  askText2.value = "";
  submitted.value = false;
  messages.value = [];

  // 新增：重置反馈的状态
  messageHighlights.value = {};
  feedbackData.value = { agree: [], disagree: [], feedback: [] };

  window.location.reload();
};

// 打开指令商城的方法
const openPromptMarket = () => {
  console.log("指令商城");
  // 可以在这里添加跳转逻辑
};

// 获取隐藏反馈字符串的函数
const getHiddenFeedbackString = () => {
  if (!hasFeedback.value) {
    return "";
  }

  // 收集所有反馈数据
  const allFeedback = {
    agree: feedbackData.value.agree,
    disagree: feedbackData.value.disagree,
    feedback: feedbackData.value.feedback,
  };

  const feedbackJson = JSON.stringify(allFeedback);

  // 使用特殊分隔符包裹，以供后端解析。
  // 注意：在前后加上换行符 (\n)，避免与用户输入内容粘连。
  return `\n||用户反馈内容开始::${feedbackJson}::结束||\n`;
};

// 计算属性
const isFirstButtonActive = computed(() => {
  return askText.value.trim() !== "" && !isLoading.value;
});

const isSecondButtonActive = computed(() => {
  // 检查是否有追问内容
  const hasInput = askText2.value.trim() !== "";

  // 按钮激活条件：有输入内容 OR 有标记反馈
  return (hasInput || hasFeedback.value) && !isLoading.value;
});

// 监听 submitted 变化
watch(submitted, (newVal) => {
  localStorage.setItem("submitted", JSON.stringify(newVal));
});

// 监听消息变化，自动滚动
watch(
  messages,
  () => {
    scrollToBottom();
  },
  { deep: true }
);
</script>

<style scoped>
:global(*),
:global(*::before),
:global(*::after) {
  box-sizing: border-box;
}

:global(body) {
  margin: 0;
  width: 100%;
  min-height: 100vh;
  font-family: "Inter", "PingFang SC", "Microsoft YaHei", system-ui,
    -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #f5f7ff;
  background-color: black;
  display: flex;
  justify-content: center;
  -ms-overflow-style: none;
  scrollbar-width: thin;
  overflow-x: hidden;
}

p {
  margin: 0;
}

.container {
  width: 100%;
  padding: 32px 0 0 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.container.conversation-started {
  padding: 32px 0 32px;
  align-items: stretch;
}

.main-content {
  width: min(960px, calc(100vw - 160px));
  margin-left: 120px;
  margin-right: auto;
  transition: width 0.3s ease;
}

.main-content.with-left-sidebar {
  width: min(960px, calc(100vw - 320px));
  margin-left: 260px;
}

.container.conversation-started .main-content {
  width: calc(100vw - 140px);
  margin-left: 120px;
}

.container.conversation-started .main-content.with-left-sidebar {
  width: calc(100vw - 260px);
  margin-left: 260px;
}

.chat-messages {
  width: 100%;
  max-width: 1160px;
  height: 71vh;
  border-radius: 28px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin: 20px auto 0 auto;
  overflow-y: hidden;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  align-items: flex-start;
}

.chat-header-text h2 {
  font-size: 26px;
  font-weight: 600;
  margin: 6px 0;
}

.eyebrow-label {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.4em;
  color: rgba(255, 255, 255, 0.55);
}

.chat-subline {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
  max-width: 520px;
}

.chat-header-meta {
  display: flex;
  gap: 14px;
  align-items: center;
}

.model-chip {
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(74, 108, 247, 0.12);
  font-size: 12px;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding-right: 8px;
  /* 隐藏滚动条 (IE and Edge / Firefox) */
  -ms-overflow-style: none; /* IE and Edge */
  scrollbar-width: none; /* Firefox */
}

.messages-container::-webkit-scrollbar {
  display: none;
}

.conversation-empty {
  border: 1px dashed rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  padding: 24px;
  margin-bottom: 24px;
  background: rgba(255, 255, 255, 0.03);
}

.empty-quick-list {
  margin-top: 24px;
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.scenario-wrapper {
  margin-top: 26px;
}

.scenario-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  color: rgba(255, 255, 255, 0.68);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.24em;
}

.empty-quick-pill {
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  border-radius: 16px;
  padding: 12px 16px;
  display: inline-flex;
  flex-direction: column;
  gap: 2px;
  min-width: 200px;
  text-align: left;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
  cursor: pointer;
  transition: transform 0.2s ease, border 0.2s ease;
}

.empty-quick-pill small {
  color: rgba(255, 255, 255, 0.6);
}

.empty-quick-pill:hover {
  border-color: rgba(74, 108, 247, 0.6);
  transform: translateY(-2px);
}

.message {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
  animation: fadeInUp 0.3s ease;
}

.message-content-wrapper {
  display: flex;
  gap: 12px;
  max-width: 100%; /* 默认 */
}

.message-avatar {
  display: flex;
  align-items: flex-end;
  /* 头像固定，不压缩 */
  flex-shrink: 0;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 600;
}

.user-avatar-icon {
  background: linear-gradient(135deg, #f7971e, #ffd200);
}

.assistant-avatar-icon {
  background: linear-gradient(135deg, #20e3b2, #29ffc6);
}

.user-message {
  flex-direction: row-reverse;
}

/* 用户消息的包裹容器也反向 */
.user-message .message-content-wrapper {
  flex-direction: row-reverse;
}

.message-content {
  max-width: 70%;
  /* 确保内容块可以收缩 */
  min-width: 80px;
}

.message-text {
  padding: 16px 20px;
  border-radius: 20px;
  line-height: 1.65;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 15px;
  background: rgba(255, 255, 255, 0.07);
  color: rgba(255, 255, 255, 0.92);
  border: 1px solid transparent;
}

.user-message .message-text {
  background: linear-gradient(135deg, #4a6cf7, #5d8bfd);
  border-bottom-right-radius: 6px;
}

.assistant-message .message-text {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-bottom-left-radius: 6px;
}

.message-time {
  font-size: 12px;
  margin-top: 6px;
  color: rgba(255, 255, 255, 0.5);
}

.user-message .message-time {
  text-align: right;
}

.typing-indicator {
  display: flex;
  gap: 6px;
  padding: 12px 16px;
}

.typing-indicator span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.35);
  animation: bounce 1.2s infinite ease-in-out;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.15s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.3s;
}

.sidebar {
  width: 100px;
  background: rgba(0, 0, 0, 1);
  border-right: 1px solid rgba(255, 255, 255, 0.08);
  padding: 28px 12px;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  gap: 18px;
  align-items: center;
  box-shadow: 0 20px 50px rgba(5, 8, 18, 0.55);
  backdrop-filter: blur(14px);
  overflow-y: auto;
  z-index: 100;
}

.sidebar.expanded {
  width: 260px;
  padding: 28px 20px;
  align-items: flex-start;
}

.sidebar::-webkit-scrollbar {
  width: 4px;
}

.sidebar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 999px;
}

.sidebar-toggle-hint {
  display: none;
}

.pop-button {
  width: 100%;
  padding: 12px 16px;
  border-radius: 16px;
  background: linear-gradient(135deg, #4a6cf7, #6b86ff);
  text-align: center;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: #fff;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pop-button span {
  display: block;
  width: 100%;
}

.sidebar:not(.expanded) .pop-button {
  padding: 10px 8px;
  letter-spacing: 0.12em;
  font-size: 12px;
}

.new-button,
.history-button,
.user-avatar,
.market-button {
  width: 56px;
  height: 56px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.7);
  transition: background 0.2s ease, transform 0.2s ease;
  cursor: pointer;
}

.new-button:hover,
.history-button:hover,
.user-avatar:hover,
.market-button:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
}

.sidebar.expanded .new-button,
.sidebar.expanded .history-button,
.sidebar.expanded .user-avatar,
.sidebar.expanded .market-button {
  width: 100%;
  justify-content: flex-start;
  gap: 12px;
  padding: 12px;
}

.user-avatar {
  margin-top: auto;
}

.button-text {
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
}

.avatar-circle {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: linear-gradient(135deg, #ff9966, #ff5e62);
  display: flex;
  align-items: center;
  justify-content: center;
}

.input-section {
  width: min(960px, calc(100vw - 160px));
  margin-left: 120px;
  margin-top: 16px;
}

.container.conversation-started .input-section {
  width: calc(100vw - 140px);
  margin-left: 120px;
}

.input-section.centered {
  margin-top: 16px;
}

.input-section.with-left-sidebar,
.input-section.centered.with-left-sidebar {
  width: min(960px, calc(100vw - 320px));
  margin-left: 260px;
}

.container.conversation-started .input-section.with-left-sidebar,
.container.conversation-started .input-section.centered.with-left-sidebar {
  width: calc(100vw - 260px);
  margin-left: 260px;
}

.input-hero {
  text-align: center;
  max-width: 720px;
  margin: 150px auto 50px;
}

.input-hero h1 {
  font-size: 60px;
  line-height: 1.05;
  margin: 2px 0 10px;
}

.input-hero p {
  color: rgba(255, 255, 255, 0.65);
  font-size: 16px;
}

.input-section.with-left-sidebar,
.input-section.centered.with-left-sidebar {
  width: min(960px, calc(100vw - 320px));
  margin-left: 260px;
}

.input-container1,
.input-container {
  width: 100%;
  max-width: 1160px;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 24px;
  padding: 8px 16px 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 25px 60px rgba(5, 8, 18, 0.6);
  margin: 12px auto 0px auto;
}

.input-label {
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.24em;
  color: rgba(255, 255, 255, 0.45);
  margin-bottom: 8px;
}

.input-wrapper {
  position: relative;
}

.main-input {
  width: 100%;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.9);
  font-size: 16px;
  line-height: 1.7;
  resize: none;
  min-height: 50px;
  padding: 12px 48px 12px 0;
}

.main-input::-webkit-scrollbar {
  display: none;
}

.main-input::placeholder {
  color: rgba(255, 255, 255, 0.35);
}

.main-input:focus {
  outline: none;
}

.input-controls {
  margin-top: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.input-shortcut {
  display: flex;
  flex-direction: column;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.55);
  line-height: 1.2;
  text-align: right;
}

.input-shortcut span {
  white-space: nowrap;
}

.input-controls.secondary-controls {
  margin-top: 8px;
}

.control-right {
  display: inline-flex;
  align-items: flex-end;
  gap: 12px;
}

.control-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.feedback-view-btn {
  padding: 10px 18px;
  font-size: 14px; /* 匹配模型选择器 */
}

.input-controls.secondary-controls {
  justify-content: space-between; /* 确保左右分离 */
  margin-top: 12px;
  gap: 12px;
}
.model-selector-wrapper {
  position: relative;
}

.model-selector-trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.02);
  color: rgba(255, 255, 255, 0.85);
  padding: 10px 18px;
  cursor: pointer;
  transition: border 0.2s ease;
  font-family: inherit; /* 继承字体 */
  font-size: 14px; /* 统一样式 */
}

.model-selector-trigger .chevron-down {
  transition: transform 0.2s ease;
}

.model-selector-trigger[aria-expanded="true"] .chevron-down {
  transform: rotate(180deg);
}

.model-selector-trigger:hover {
  border-color: rgba(74, 108, 247, 0.6);
}

.model-dropdown-menu {
  position: absolute;
  bottom: calc(100% + 10px);
  right: 0;
  width: 320px;
  background: rgba(3, 5, 16, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 18px;
  padding: 16px;
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6);
  z-index: 20;
}

.dropdown-header {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.55);
  margin-bottom: 12px;
}

.model-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-radius: 14px;
  cursor: pointer;
  transition: background 0.2s ease, border 0.2s ease;
  border: 1px solid transparent;
}

.model-option:hover {
  background: rgba(255, 255, 255, 0.04);
  border-color: rgba(255, 255, 255, 0.08);
}

.model-option.selected {
  background: rgba(74, 108, 247, 0.12);
  border-color: rgba(74, 108, 247, 0.3);
}

.model-option-title {
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
}

.model-option-subtitle {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
}

.check-icon {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4a6cf7, #5d8bfd);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.08);
  margin: 12px 0;
}

.model-option-upgrade {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  cursor: pointer;
}

.upgrade-link {
  color: #5d8bfd;
}

.send-button {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.2s ease;
}

.send-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none;
}

.send-button.active,
.send-button:hover:not(:disabled) {
  background: linear-gradient(135deg, #4a6cf7, #5d8bfd);
  transform: translateY(-1px);
}

.prompt-run-button {
  width: auto; /* 自动宽度以适应文字 */
  height: 42px;
  border-radius: 14px;
  padding: 0 16px;
  background: #11c5a3; /* 醒目的颜色 */
  color: #05060f; /* 深色文字 */
  font-weight: 600;
  gap: 6px;
  display: inline-flex; /* 确保图标和文字能并排 */
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.prompt-run-button:hover:not(:disabled) {
  background: #15e0c5;
  transform: translateY(-1px);
}

.prompt-run-button:disabled {
  background: rgba(17, 197, 163, 0.4);
  color: rgba(5, 6, 15, 0.6);
  cursor: not-allowed;
}

.fade-dropdown-enter-active,
.fade-dropdown-leave-active,
.fade-move-enter-active,
.fade-move-leave-active,
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.fade-dropdown-enter-from,
.fade-dropdown-leave-to,
.fade-move-enter-from,
.fade-move-leave-to,
.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

.input-controls.secondary-controls {
  display: flex;
  justify-content: space-between;
  margin-top: 8px; /* 保持与 input-controls 一致的间距 */
  gap: 12px;
}

@keyframes bounce {
  0%,
  60%,
  100% {
    transform: translateY(0);
  }
  30% {
    transform: translateY(-4px);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pulse {
  from {
    opacity: 1;
    transform: scale(0.8);
  }
  to {
    opacity: 0;
    transform: scale(1.8);
  }
}

@media (max-width: 1200px) {
  .container {
    padding: 28px 24px 100px;
  }

  .chat-messages {
    width: 100%;
    margin: 20px auto 0;
    height: 60vh;
    padding: 24px;
  }

  .main-content,
  .main-content.with-left-sidebar {
    width: 100%;
    margin-left: 0;
    margin-right: 0;
  }

  .sidebar,
  .sidebar.expanded {
    position: relative;
    width: 100%;
    height: auto;
    max-height: none;
    flex-direction: row;
    justify-content: space-between;
    flex-wrap: wrap;
  }

  .input-section,
  .input-section.centered {
    width: 100%;
    margin-left: 0;
  }
}

@media (max-width: 768px) {
  .container {
    padding: 20px 16px 80px;
  }

  .chat-messages {
    padding: 24px 16px;
  }

  .messages-container,
  .message-content {
    max-width: 100%;
  }

  .empty-quick-list {
    flex-direction: column;
  }
}

/* --- 新增：从 chat.vue 移植的反馈样式 --- */

/* 高亮样式 (通用) */
:deep([class^="highlight-"]) {
  padding: 2px 0;
  position: relative;
  z-index: 1;
  line-height: 1.8;
}

:deep(.highlight-agree) {
  background: linear-gradient(
    to bottom,
    transparent 70%,
    rgba(103, 194, 58, 0.3) 70%
  );
}

:deep(.highlight-disagree) {
  background: linear-gradient(
    to bottom,
    transparent 70%,
    rgba(245, 108, 108, 0.3) 70%
  );
}

:deep(.highlight-feedback) {
  background: linear-gradient(
    to bottom,
    transparent 70%,
    rgba(255, 165, 0, 0.3) 70%
  );
}

/* 浮动操作按钮 (适配深色主题) */
.action-buttons {
  position: fixed;
  z-index: 1000;
  background: rgba(30, 30, 45, 0.95);
  backdrop-filter: blur(5px);
  padding: 8px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
}

/* 浮动反馈输入框 (适配深色主题) */
.feedback-input-box {
  background: rgba(20, 20, 30, 0.95);
  backdrop-filter: blur(5px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 16px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  animation: fadeInUp 0.3s ease;
  width: 300px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.feedback-input-box::-webkit-scrollbar {
  display: none;
}

.feedback-textarea {
  flex: 1;
  margin-bottom: 4px;
}

/* 覆盖 el-input 样式以适应深色主题 */
.feedback-input-box :deep(.el-textarea__inner) {
  resize: none;
  font-size: 14px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 8px;
  background: rgba(0, 0, 0, 0.2);
  min-height: 40px; /* 缩小最小高度 */
  max-height: 120px; /* 增加最大高度 */
  color: #f0f0f0;
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.feedback-input-box :deep(.el-textarea__inner):focus {
  border-color: #4a6cf7;
}

.feedback-input-box :deep(.el-textarea__inner::-webkit-scrollbar) {
  display: none;
}

.input-box-footer {
  display: flex;
  justify-content: flex-end;
  margin: 0;
  padding: 0;
}

/* 反馈对话框样式 */
:deep(.el-dialog) {
  background-color: #0d1117 !important;
  border: 1px solid rgba(48, 54, 61, 1);
}

:deep(.el-dialog__header) {
  padding: 16px 20px;
}

:deep(.el-dialog__title) {
  color: rgba(201, 209, 217, 1);
  font-size: 16px;
  font-weight: 600;
}

:deep(.el-dialog__headerbtn .el-dialog__close) {
  color: rgba(139, 148, 158, 1);
}

:deep(.el-dialog__headerbtn .el-dialog__close:hover) {
  color: rgba(201, 209, 217, 1);
}

:deep(.el-dialog__body) {
  background-color: #0d1117;
  color: rgba(201, 209, 217, 1);
  padding: 20px;
}

/* 反馈对话框样式 */
.feedback-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  -ms-overflow-style: none;
  scrollbar-width: none;
  max-height: 60vh;
  overflow-y: auto;
  padding: 0 10px; /* 增加内边距防止滚动条遮挡 */
}

.feedback-container::-webkit-scrollbar {
  display: none;
}

.feedback-section {
  border: 1px solid rgba(48, 54, 61, 1);
  border-radius: 8px;
  padding: 15px;
  background-color: #161b22;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.feedback-section::-webkit-scrollbar {
  display: none;
}

.feedback-section h4 {
  margin: 0 0 10px 0;
  color: #333;
  font-size: 18px;
  padding-bottom: 8px;
  border-bottom: 1px dashed rgba(48,54,61,1);
}

.feedback-section:nth-child(1) h4 {
  border-color: #67c23a; /* 认可 - 绿色 */
  color: #67c23a;
}

.feedback-section:nth-child(2) h4 {
  border-color: #f56c6c; /* 不认可 - 红色 */
  color: #f56c6c;
}

.feedback-section:nth-child(3) h4 {
  border-color: #e6a23c; /* 反馈 - 橙色 */
  color: #e6a23c;
}

.feedback-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border-bottom: 2px solid rgba(48,54,61,1);
  /* 确保长文本换行 */
  word-break: break-word;
}
.feedback-item:last-child {
  border-bottom: none;
}

.feedback-content {
  flex: 1;
  margin-right: 10px;
}

/* 确保对话框内的文本是深色的，以匹配浅色背景 */
.feedback-content span {
  font-weight: 500;
  color: #334155;
  white-space: pre-wrap; /* 保持换行 */
}

.feedback-reason {
  font-size: 0.9rem;
  color: #64748b;
  margin-top: 5px;
  padding-left: 10px;
  border-left: 2px solid rgba(48, 54, 61, 1);
  white-space: pre-wrap; /* 保持换行 */
}

.empty-tip {
  color: rgba(139, 148, 158, 1);
  font-size: 0.95rem;
  text-align: center;
  padding: 10px;
  font-style: italic;
}
</style>
