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
            <!-- <p class="chat-subline">
              描述业务上下文，Bossly 会即时理解并保持连贯的协同状态
            </p> -->
          </div>
          <div class="chat-header-meta">
            <span class="model-chip">{{ selectedModel }}</span>
          </div>
        </div>
        <div class="messages-container" ref="messagesContainer">
          <div
            v-for="(message, index) in messages"
            :key="index"
            :class="[
              'message',
              message.role === 'user' ? 'user-message' : 'assistant-message',
            ]"
          >
            <div class="message-content">
              <div class="message-text" v-html="message.content"></div>
              <div class="message-time">
                {{ formatTime(message.timestamp) }}
              </div>
            </div>
          </div>

          <div v-if="isLoading" class="message assistant-message">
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
        <h1>Bossly Copilot Studio</h1>
        <p>一句话讲清任务，实时对话随即展开</p>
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
              v-model="askText"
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
                <span class="live-indicator inline">
                  <span class="dot"></span>
                  服务已就绪
                </span>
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
          :style="{ height: containerHeight }"
        >
          <div class="input-wrapper">
            <textarea
              class="main-input"
              placeholder="请看看：任务指令是否符合您的预期。"
              v-model="askText2"
              ref="textareaRef2"
              @input="adjustHeight2"
              @keydown.ctrl.enter.prevent="handleSubmit2"
              rows="4"
            ></textarea>
            <div class="input-controls secondary-controls">
              <span class="live-indicator inline">
                <span class="dot"></span>
                服务已就绪
              </span>
              <div class="control-right">
                <div class="input-shortcut">
                  <span>Enter 换行</span>
                  <span>Ctrl + Enter 发送</span>
                </div>
                <button
                  class="send-button"
                  :class="{ active: isSecondButtonActive }"
                  @click="handleSubmit2"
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
    </div>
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
import { ElMessage } from "element-plus";
import { parseMarkdown } from "../util/markdownUtils";
import { Position } from "@element-plus/icons-vue";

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

const quickPrompts = ref([
  {
    title: "整理周报",
    description: "提炼亮点 + 下一步",
    prompt:
      "请帮我整理一份结构清晰的周报，包含【本周成果】【数据亮点】【下周计划】三段内容：",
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
    prompt:
      "我有一个任务需要拆解，请根据描述输出【目标】【关键步骤】【风险提示】：",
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

const adjustHeight2 = () => {
  const textarea = textareaRef2.value;
  if (!textarea) return;

  const container =
    textarea.closest(".input-container") ||
    textarea.parentElement?.parentElement;
  if (!container) return;

  textarea.style.height = "auto";
  textarea.style.height = textarea.scrollHeight + "px";
  let newHeight = textarea.scrollHeight;
  if (newHeight > 60) newHeight = 60;
  textarea.style.height = `${newHeight}px`;

  // 修复：安全地获取元素，如果不存在则使用默认值0
  const headerEl = container.querySelector(".input-header");
  const footerEl = container.querySelector(".input-footer");
  const hintEl = container.querySelector(".input-hint");

  const headerHeight = headerEl ? headerEl.clientHeight : 0;
  const footerHeight = footerEl ? footerEl.clientHeight : 0;
  const hintHeight = hintEl ? hintEl.clientHeight : 0;

  const padding = 5;

  const totalHeight =
    newHeight + headerHeight + footerHeight + hintHeight + padding;
  containerHeight2.value = `${Math.max(80, Math.min(totalHeight, 100))}px`;
};

// 提交函数，添加对话功能
const handleSubmit = async () => {
  if (!askText.value.trim() || isLoading.value) return;
  const currentPrompt = askText.value.trim();
  submitted.value = true;
  isLoading.value = true;
  // 添加用户消息到对话
  addMessage(askText.value, "user");
  const historyPayload = messages.value.slice();
  // 添加助手消息占位符
  // 注意：我们先添加一个空的或带加载提示的助手消息作为流式输出的目标
  const assistantMessageIndex = messages.value.length;
  messages.value.push({
    content: "", // 初始内容为空
    role: "assistant",
    timestamp: new Date(),
  });
  scrollToBottom(); // 滚动到新消息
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
      messages.value.splice(assistantMessageIndex, 1); // 移除占位符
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
        await handleStreaming(assistantMessageIndex);
      }
    }
  } catch (e) {
    console.log("提交失败", e);
    ElMessage.error("提交失败");
    // 失败处理
    messages.value[assistantMessageIndex].content = "抱歉，网络错误，请重试。";
  } finally {
    askText.value = "";
    nextTick(() => {
      adjustHeight();
    });
  }
  if (bosslyTick.value) {
    console.log("bossly");
  } else {
    console.log("chat");
  }

  // 清空输入框但不改变submitted状态
  askText.value = "";

  nextTick(() => {
    adjustHeight();
  });
};

// 流式输出
const handleStreaming = (messageIndex) => {
  return new Promise((resolve, reject) => {
    // 确保 URL 参数被正确编码
    const token = encodeURIComponent(access_token.value);
    const sseUrl = `/api/v1/chat/${ChatId.value}/message/stream?app_id=${chatAppid.value}&data_id=${data_id.value}&token=${token}`;

    // 检查浏览器是否支持 EventSource
    if (!window.EventSource) {
      console.error("浏览器不支持 EventSource。");
      messages.value[messageIndex].content = "您的浏览器不支持流式输出。";
      isLoading.value = false;
      return reject(new Error("EventSource not supported"));
    }

    const source = new EventSource(sseUrl);
    let fullResponse = "";
    // 用于保存最终返回的 prediction 数据
    let finalPrediction = null;

    source.onopen = () => {
      console.log("SSE 连接已建立");
    };

    source.onmessage = (event) => {
      const data = event.data;

      // 1. 处理 [DONE] 标志
      if (data === "[DONE]") {
        source.close();
        isLoading.value = false; // 关闭加载指示器

        // 确保最终内容被保存
        messages.value[messageIndex].content = fullResponse;
        localStorage.setItem("chatMessages", JSON.stringify(messages.value));

        // 打印最终结果
        if (finalPrediction) {
          console.log("--- 最终指令解析结果 ---");
          console.log("final:", finalPrediction.final);
          console.log(
            "full_task_description:",
            finalPrediction.full_task_description
          );
          // response_content 已经体现在对话框中，但也可以再次打印
          console.log(
            "response_content (最终):",
            finalPrediction.response_content
          );
          console.log("------------------------");
        }

        return resolve();
      }

      // 2. 处理 JSON 数据
      try {
        const json = JSON.parse(data);

        // 🌟 核心修复点：根据后端返回的结构解析数据
        if (json.chunk) {
          // 处理流式分块数据
          const chunkData = json.chunk;
          if (chunkData.response_content) {
            // 假设流中包含 response_content 字段
            fullResponse += chunkData.response_content;
          } else if (chunkData.text) {
            // 兼容之前假设的 text 字段
            fullResponse += chunkData.text;
          }

          // 实时更新消息内容
          messages.value[messageIndex].content = fullResponse;
          scrollToBottom();
        } else if (json.prediction) {
          // 处理最终的 prediction 数据
          finalPrediction = json.prediction;

          // 确保最终数据中的 response_content 包含所有内容（通常是完整的回复）
          if (finalPrediction.response_content) {
            fullResponse = finalPrediction.response_content;
            messages.value[messageIndex].content = fullResponse;
            scrollToBottom();
          }

          // 如果 prediction 已经包含 final: true，这里也可以关闭流
          if (finalPrediction.final === true) {
            // 如果后端逻辑是发完 prediction 紧接着发 [DONE]，则等待 [DONE] 处理
            // 如果没有 [DONE]，则在这里处理关闭和 resolve
            // 考虑到您图中有 [DONE]，我们等待 [DONE] 来统一结束流程。
          }
        }
      } catch (e) {
        console.error(
          "解析流式数据失败：数据非预期 JSON 或 [DONE]",
          e,
          "原始数据:",
          data
        );
        // 如果无法解析，忽略此条数据，继续等待下一条
      }
    };

    source.onerror = (error) => {
      console.error("SSE 发生错误", error);
      source.close();
      messages.value[messageIndex].content += "\n\n(流式传输中断，请刷新重试)";
      isLoading.value = false; // 关闭加载指示器
      localStorage.setItem("chatMessages", JSON.stringify(messages.value));
      reject(error);
    };
  });
};

// 第二次提交（追问/指令确认）
const handleSubmit2 = async () => {
  if (!askText2.value.trim() || isLoading.value) return;

  const currentPrompt = askText2.value.trim(); // 1. 捕获当前用户输入

  isLoading.value = true; // 开启加载状态
  // 添加用户消息到对话
  addMessage(currentPrompt, "user"); // 2. 添加用户消息

  // 3. 创建历史副本
  const historyPayload = messages.value.slice();

  // 4. 添加助手消息占位符
  const assistantMessageIndex = messages.value.length;
  messages.value.push({
    content: "", // 初始内容为空
    role: "assistant",
    timestamp: new Date(),
  });
  scrollToBottom(); // 滚动到新消息

  try {
    if (ChatId.value) {
      // 5. POST message/data
      const Response = await axios.post(
        `/api/v1/chat/${ChatId.value}/message/data`,
        {
          // 请求体
          user_message: currentPrompt,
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
        // 6. 开始流式输出
        await handleStreaming(assistantMessageIndex);
      }
    }
  } catch (e) {
    console.log("提交失败", e);
    ElMessage.error("追问提交失败");
    messages.value[assistantMessageIndex].content = "抱歉，网络错误，请重试。";
  } finally {
    isLoading.value = false; // 确保加载状态关闭
    askText2.value = "";
    nextTick(() => {
      adjustHeight2();
    });
  }
};

// 对话功能函数
const addMessage = (content, role) => {
  messages.value.push({
    content,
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
  askText.value = "";
  askText2.value = "";
  submitted.value = false;
  messages.value = [];
  window.location.reload();
};

// 打开指令商城的方法
const openPromptMarket = () => {
  console.log("指令商城");
  // 可以在这里添加跳转逻辑
};

// 计算属性
const isFirstButtonActive = computed(() => {
  return askText.value.trim() !== "" && !isLoading.value;
});

const isSecondButtonActive = computed(() => {
  return askText2.value.trim() !== "" && !isLoading.value;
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
  background: radial-gradient(
      circle at 12% 20%,
      rgba(74, 108, 247, 0.25),
      transparent 45%
    ),
    radial-gradient(
      circle at 80% 0%,
      rgba(255, 255, 255, 0.08),
      transparent 55%
    ),
    #05060f;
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
  padding: 32px 0 72px;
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
  max-width: 1360px;
  height: 68vh;
  background: linear-gradient(
    145deg,
    rgba(11, 16, 36, 0.95),
    rgba(9, 12, 24, 0.85)
  );
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 28px;
  padding: 32px;
  box-shadow: 0 25px 60px rgba(6, 8, 19, 0.6);
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin: 30px auto 0 auto;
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

.live-indicator {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
}

.live-indicator.inline {
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid rgba(74, 108, 247, 0.4);
  background: rgba(74, 108, 247, 0.15);
  font-size: 11px;
  margin-left: 10px;
}

.live-indicator .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #11c5a3;
  position: relative;
}

.live-indicator .dot::after {
  content: "";
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 1px solid rgba(17, 197, 163, 0.5);
  animation: pulse 1.6s infinite;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding-right: 8px;
  /*  隐藏滚动条 (IE and Edge / Firefox) */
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

.message-avatar {
  display: flex;
  align-items: flex-end;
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

.message-content {
  max-width: 70%;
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
  background: rgba(5, 7, 18, 0.85);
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
  margin: 0 auto 150px;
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
  max-width: 1360px;
  background: rgba(5, 7, 18, 0.9);
  border-radius: 24px;
  padding: 8px 16px 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 25px 60px rgba(5, 8, 18, 0.6);
  margin: 12px auto 0 auto;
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

.input-controls.secondary-controls {
  justify-content: flex-end;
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
.send-button:hover {
  background: linear-gradient(135deg, #4a6cf7, #5d8bfd);
  transform: translateY(-1px);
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

  .main-content,
  .main-content.with-left-sidebar {
    width: 100%;
    margin-left: 0;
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
</style>
