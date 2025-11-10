<template>
  <div class="container">
    <div
      class="main-content"
      :class="{
        'with-left-sidebar': showLeftSidebar,
      }"
    >
      <div class="chat-messages" :class="{ 'with-sidebar': showLeftSidebar }">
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
      <div v-if="!submitted" class="brainprompt">
        <div class="brainprompt-title">
          Bossly Copilot Studio
        </div>
        <div class="brainprompt-subtitle" v-if="messages.length === 0">
          专治AI智障的暴力引擎，当你第17次向CHATGPT解释"不是这个意思"时…兄弟，该使用我们的产品了
        </div>
      </div>
      <transition name="fade-move">
        <div v-if="!submitted" class="input-container1" ref="askInputRef">
          <label class="input-label">Bossly:</label>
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
              @keydown.enter.exact.prevent="handleNewline"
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

              <button
                class="send-button deepseek-button"
                :class="{ active: isFirstButtonActive }"
                @click="handleSubmit"
                :disabled="isLoading"
              >
                <svg
                  t="1762756641465"
                  class="icon"
                  viewBox="0 0 1024 1024"
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  p-id="10787"
                  width="200"
                  height="200"
                >
                  <path
                    d="M512 1024c282.768 0 512-229.232 512-512C1024 229.232 794.768 0 512 0 229.232 0 0 229.232 0 512c0 282.768 229.232 512 512 512zM233.2 458.704l482.048-201.552a14.944 14.944 0 0 1 20.048 9.328 15.12 15.12 0 0 1 0.256 8.208l-120.064 481.92a15.04 15.04 0 0 1-17.36 11.12 14.976 14.976 0 0 1-6.768-3.2l-104.272-87.168a14.96 14.96 0 0 0-20.192 0.928l-53.472 53.632a14.976 14.976 0 0 1-25.568-10.608v-113.328a15.12 15.12 0 0 1 4.384-10.64l217.472-218.208-256.736 193.232a14.944 14.944 0 0 1-18.592-0.48l-105.008-87.76a15.04 15.04 0 0 1 3.84-25.44z"
                    fill="#4285f4"
                    p-id="10788"
                  ></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </transition>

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
              @keydown.enter.exact.prevent="handleNewline2"
              rows="4"
            ></textarea>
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
const App_id = ref("111111111");
// 对其需求聊天的appid
const chatAppid = ref("d2e48bf6-92b8-4cc3-bbe1-fd87cb6b52b5");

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

// ChatId
const ChatId = ref("");
// access_token
const access_token = ref("")

// 计算属性，用于在按钮上显示 "2.5 Pro"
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
    localStorage.setItem("selectedAppId", App_id.value);
    const a = localStorage.getItem("selectedAppId");
    console.log("切换模型的 AppID:", a);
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

const showHint = computed(() => inputText.value.length > 0);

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
  if (newHeight > 400) newHeight = 400;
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

  const padding = 60;

  const totalHeight =
    newHeight + headerHeight + footerHeight + hintHeight + padding;
  containerHeight.value = `${Math.max(150, Math.min(totalHeight, 450))}px`;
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
  if (newHeight > 80) newHeight = 80;
  textarea.style.height = `${newHeight}px`;

  // 修复：安全地获取元素，如果不存在则使用默认值0
  const headerEl = container.querySelector(".input-header");
  const footerEl = container.querySelector(".input-footer");
  const hintEl = container.querySelector(".input-hint");

  const headerHeight = headerEl ? headerEl.clientHeight : 0;
  const footerHeight = footerEl ? footerEl.clientHeight : 0;
  const hintHeight = hintEl ? hintEl.clientHeight : 0;

  const padding = 10;

  const totalHeight =
    newHeight + headerHeight + footerHeight + hintHeight + padding;
  containerHeight2.value = `${Math.max(120, Math.min(totalHeight, 150))}px`;
};

const handleNewline = () => {
  askText.value += "\n";
  setTimeout(adjustHeight, 0);
};

const handleNewline2 = () => {
  askText2.value += "\n";
  setTimeout(adjustHeight2, 0);
};

// 修改提交函数，添加对话功能
const handleSubmit = async () => {
  if (!askText.value.trim() || isLoading.value) return;
  submitted.value = true;
  // 添加用户消息到对话
  addMessage(askText.value, "user");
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
      return;
    }
  }
  try {
    if (ChatId.value) {
      const Response = await axios.post(
        `/api/v1/chat/${ChatId.value}/message/data`,
        {
          headers: {
            Authorization: `Bearer ${access_token.value}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (Response.status === 200) {
        data_id.value = Response.data.data_id;
        await handleStreaming();
      }
    }
  } catch (e) {
    console.log("提交失败", e);
    ElMessage.error("提交失败");
  } finally {
    askText.value = "";
  }
  if (bosslyTick.value) {
    console.log("bossly");
  } else {
    console.log("chat");
  }

  // 模拟AI回复
  await simulateAIResponse(askText.value);

  // 清空输入框但不改变submitted状态
  askText.value = "";

  nextTick(() => {
    adjustHeight();
  });
};

// 流式输出
const handleStreaming = async () => {
  const token = encodeURIComponent(access_token.value);
  const sseUrl = `/api/v1/chat/${ChatId.value}/message/stream?app_id=${chatAppid.value}&data_id=${data_id.value}&token=${token}`;
};

const handleSubmit2 = async () => {
  if (!askText2.value.trim() || isLoading.value) return;

  // 添加用户消息到对话
  addMessage(askText2.value, "user");
  console.log("第二次提交");

  // 模拟AI回复
  await simulateAIResponse(askText2.value);

  askText2.value = "";
  nextTick(() => {
    adjustHeight2();
  });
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

// AI对话
const simulateAIResponse = async (userMessage) => {
  isLoading.value = true;

  try {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    let response = "";
    if (
      userMessage.toLowerCase().includes("你好") ||
      userMessage.includes("hello")
    ) {
      response =
        "你好！我是Bossly AI助手，很高兴为你服务！有什么具体的问题我可以帮你解决吗？";
    } else if (userMessage.includes("帮助") || userMessage.includes("help")) {
      response =
        "我可以帮你处理各种工作相关的问题，比如：\n- 文档编写和编辑\n- 代码问题解答\n- 业务流程优化\n- 数据分析建议\n\n请告诉我你需要什么帮助？";
    } else {
      response = `我理解你想了解：${userMessage}。这是一个很好的问题！基于我的知识，我可以为你提供详细的解答和建议。你能更具体地描述一下你的需求吗？`;
    }

    addMessage(response, "assistant");
  } catch (error) {
    addMessage("抱歉，我遇到了一些问题。请稍后再试。", "assistant");
  } finally {
    isLoading.value = false;
  }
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
  font-family: "Inter", "PingFang SC", "Microsoft YaHei", system-ui, -apple-system,
    BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #f5f7ff;
  background: radial-gradient(circle at 12% 20%, rgba(74, 108, 247, 0.25), transparent 45%),
    radial-gradient(circle at 80% 0%, rgba(255, 255, 255, 0.08), transparent 55%),
    #05060f;
  display: flex;
  justify-content: center;
  -ms-overflow-style: none;
  scrollbar-width: thin;
  overflow-x: hidden;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  display: flex;
  justify-content: center;
  align-items: center;
  -ms-overflow-style: none;
  scrollbar-width: none;
  
}

body::-webkit-scrollbar {
  display: none;
}

p {
  margin: 0;
}

.container {
  display: block;
  width: 100vw;
  position: relative;
  transition: all 0.3s ease;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.container::-webkit-scrollbar {
  display: none;
}

.input-section {
  width: 100%;
  max-width: 80%;
  margin: 0 auto;
  position: fixed;
  bottom: 0;
  left: calc(50vw + 50px);
  transform: translateX(-50%);
  z-index: 100;
  transition: all 0.3s ease;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.input-section::-webkit-scrollbar {
  display: none;
}

.input-section.with-left-sidebar {
  left: calc(125px + 50vw);
  max-width: calc(100vw - 500px);
  transform: translateX(-50%);
}

.input-section.centered {
  top: 50%;
  bottom: auto;
  left: calc(50vw + 50px);
  transform: translate(-50%, -50%);
}

.input-section.centered.with-left-sidebar {
  left: calc(125px + 50vw);
  transform: translate(-50%, -50%);
}

.input-container {
  background-color: white;
  border-radius: 12px;
  padding: 8px 16px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  width: 100%;
  max-width: 1200px;
  margin: 0 auto 30px auto; /* 居中显示 */
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.input-container::-webkit-scrollbar {
  display: none;
}

.brainprompt {
  margin-bottom: 30px;
}

.brainprompt-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  text-align: center;
  margin-bottom: 12px;
  padding-top: 12px;
  font-size: 30px;
}

.brainprompt-subtitle {
  font-size: 14px;
  text-align: center;
  margin-bottom: 12px;
  padding-top: 12px;
}

.input-container1 {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 12px 24px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  margin: 0 auto;
  width: 65%;
  -ms-overflow-style: none;
  scrollbar-width: none;
  border: 1px solid #e5e5e5;
}

.input-container1::-webkit-scrollbar {
  display: none;
}

.input-label {
  display: block;
  font-size: 14px;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.input-wrapper {
  position: relative;
  width: 100%;
}

.main-input {
  width: 100%;
  height: 106px;
  border: none;
  outline: none;
  font-size: 16px;
  line-height: 1.6;
  color: #374151;
  resize: none;
  font-family: inherit;
  padding: 10px 40px 10px 10px;
  border-radius: 4px;
  -ms-overflow-style: none;
  scrollbar-width: none;
  box-sizing: border-box;
}

.main-input::-webkit-scrollbar {
  display: none;
}

.main-input::placeholder {
  color: #9ca3af;
  font-size: 16px;
}

/* 控制区域样式 */
.input-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 12px;
  padding: 0 8px;
}

.model-selector-wrapper {
  position: relative;
  display: inline-block;
}

.model-selector-trigger {
  appearance: none;
  border: none;
  background-color: #ffffff;
  color: #333;
  border-radius: 25px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  outline: none;
}

.model-selector-trigger:hover {
  background-color: #e0e1e3;
}

.model-selector-trigger:active {
  background-color: #d0d3d6;
  background-image: radial-gradient(
    circle,
    rgba(28, 146, 214, 0.05) 0%,
    rgba(2, 100, 247, 0.15) 100%
  );
  transform: scale(0.98);
  transition: none;
}

.model-selector-trigger:focus {
  box-shadow: 0 0 0 3px rgba(74, 108, 247, 0.4);
}

.model-selector-trigger .chevron-down {
  transition: transform 0.2s ease;
}

.model-selector-trigger[aria-expanded="true"] .chevron-down {
  transform: rotate(180deg);
}

/* 浮动下拉菜单卡片 */
.model-dropdown-menu {
  position: absolute;
  bottom: calc(100% + 10px);
  right: 0;
  width: 300px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 12px;
  z-index: 1000;
  border: 1px solid #e0e0e0;
}

.dropdown-header {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  padding: 4px 8px;
  margin-bottom: 8px;
}

.model-option,
.model-option-upgrade {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.model-option:hover,
.model-option-upgrade:hover {
  background-color: #f7f7f7;
}

.model-option-text {
  display: flex;
  flex-direction: column;
}

.model-option-title {
  font-size: 15px;
  font-weight: 500;
  color: #202124;
}

.model-option-subtitle {
  font-size: 13px;
  color: #5f6368;
}

.check-icon {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 分割线 */
.divider {
  height: 1px;
  background-color: #e0e0e0;
  margin: 8px 0;
}

/* 升级链接 */
.upgrade-link {
  font-size: 14px;
  font-weight: 500;
  color: #4285f4;
  text-decoration: none;
  padding: 4px 8px;
}

/* 下拉菜单的淡入淡出动画 */
.fade-dropdown-enter-active,
.fade-dropdown-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-dropdown-enter-from,
.fade-dropdown-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

.send-button {
  position: absolute;
  bottom: 16px;
  right: 8px;
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  z-index: 10;
  opacity: 0.3;
}

.send-button.active {
  opacity: 1;
  transform: scale(0.95);
}

.send-button:hover:not(:disabled) {
  opacity: 1;
  transform: scale(0.95);
}

.send-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.input-controls .send-button {
  position: unset; /* 覆盖 'absolute' */
  bottom: unset;
  right: unset;
}

.fade-move-leave-active {
  transition: all 0.5s ease;
}

.fade-move-leave-to {
  opacity: 0;
  transform: translateY(50px);
}

.slide-up-enter-active {
  transition: all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.slide-up-enter-from {
  opacity: 0;
  transform: translateY(100%);
}

/* 对话消息区域样式 */
.chat-messages {
  height: calc(100vh - 200px);
  overflow-y: auto;
  padding: 20px;
  padding-bottom: 150px;
  transition: all 0.3s ease;
  margin: 50px auto 30px auto;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.chat-messages.with-sidebar {
  margin-left: 250px;
}

.messages-container {
  max-width: 1200px;
  margin: 0 auto;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.messages-container::-webkit-scrollbar {
  display: none;
}

.message {
  display: flex;
  margin-bottom: 24px;
  animation: fadeInUp 0.3s ease;
}

.user-message {
  flex-direction: row-reverse;
}

.message-avatar {
  margin: 0 12px;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.user-avatar-icon {
  background: #f7ac4a;
  color: white;
}

.assistant-avatar-icon {
  background: #10b981;
  color: white;
}

.message-content {
  max-width: 70%;
  position: relative;
}

.message-text {
  padding: 12px 16px;
  border-radius: 18px;
  line-height: 1.5;
  word-wrap: break-word;
  white-space: pre-wrap;
  font-size: 14px;
}

.user-message .message-text {
  background: #4a6cf7;
  color: white;
  border-bottom-right-radius: 4px;
}

.assistant-message .message-text {
  background: #f3f4f6;
  color: #374151;
  border-bottom-left-radius: 4px;
}

.message-time {
  font-size: 12px;
  color: #9ca3af;
  margin-top: 4px;
}

.user-message .message-time {
  text-align: right;
}

.assistant-message .message-time {
  text-align: left;
}

.typing-indicator {
  display: flex;
  align-items: center;
  padding: 12px 16px;
}

.typing-indicator span {
  height: 8px;
  width: 8px;
  background: #9ca3af;
  border-radius: 50%;
  display: inline-block;
  margin: 0 2px;
  animation: bounce 1.3s linear infinite;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.15s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.3s;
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
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.sidebar {
  width: 100px;
  background-color: #202123;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
  gap: 20px;
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  z-index: 200;
  overflow-y: auto;
  transition: width 0.3s ease;
  cursor: pointer;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.sidebar::-webkit-scrollbar {
  display: none;
}

.sidebar.expanded {
  width: 250px;
  align-items: flex-start;
  padding: 20px 20px;
  gap: 15px;
}

.sidebar-toggle-hint {
  position: absolute;
  right: -20px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 100vh;
  background: transparent;
  opacity: 0;
  transition: opacity 0.2s ease;
  pointer-events: none;
}

.sidebar:hover .sidebar-toggle-hint {
  opacity: 1;
}

.double-arrow {
  color: #a9aaad;
  position: absolute;
  right: 2px;
  top: 50%;
  transform: translateY(-50%);
}

.pop-button {
  background-color: #4285f4;
  color: white;
  padding: 12px 10px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: center;
  width: 100%;
}

.new-button,
.history-button,
.user-avatar,
.market-button {
  width: 50px;
  height: 50px;
  background-color: #272a31;
  border-radius: 12%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #a9aaad;
  padding: 10px;
}

.new-button {
  border: 1px dashed #666666;
}

.button-text {
  font-size: 12px;
  color: #a9aaad;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.sidebar.expanded .button-text {
  opacity: 1;
}

.new-button:hover,
.history-button:hover,
.market-button:hover {
  transform: scale(1.05);
}

.user-avatar {
  margin-top: auto;
  cursor: pointer;
  flex-direction: column;
}

.avatar-circle {
  width: 35px;
  height: 35px;
  border-radius: 25%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  transition: all 0.2s ease;
  background-color: #fa6400;
}

.sidebar.expanded .pop-button {
  border-radius: 8px;
}

.sidebar.expanded .new-button,
.sidebar.expanded .history-button,
.sidebar.expanded .user-avatar {
  width: 100%;
  height: auto;
  border-radius: 8px;
  padding: 8px;
  flex-direction: column;
  gap: 4px;
}

.main-content {
  margin-left: 100px;
  width: calc(100vw - 100px);
  display: block;
  transition: all 0.3s ease;
  position: relative;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.main-content::-webkit-scrollbar {
  display: none;
}

.main-content.with-left-sidebar {
  margin-left: 250px;
  width: calc(100vw - 250px);
}

@media (max-width: 768px) {
  .container {
    width: 100vw;
  }

  .sidebar {
    width: 60px;
    padding: 15px 0;
  }

  .sidebar.expanded {
    width: 200px;
  }

  .main-content {
    margin-left: 60px !important;
    width: calc(100vw - 60px) !important;
  }

  .main-content.with-left-sidebar {
    margin-left: 200px !important;
    width: calc(100vw - 200px) !important;
  }

  .input-section {
    left: calc(50vw + 30px) !important;
    width: 95%;
    padding: 10px;
  }

  .promptContent {
    width: 95%;
    max-width: none;
    height: calc(100vh - 320px);
  }

  .send-button {
    bottom: 14px;
    right: 12px;
    width: 28px;
    height: 28px;
    opacity: 0.3;
  }

  .send-button.active {
    opacity: 1;
    transform: scale(0.92);
  }

  .send-button:hover {
    opacity: 1;
    transform: scale(0.92);
  }

  .main-input {
    padding-right: 45px;
  }

  .main-input::-webkit-scrollbar {
    display: none;
  }

  .sidebar-toggle-hint {
    display: none;
  }

  .input-section.with-left-sidebar {
    left: calc(50vw + 90px);
    max-width: calc(100vw - 120px);
    transform: translateX(-50%);
  }

  .input-section.centered.with-left-sidebar {
    left: calc(50vw + 90px);
    transform: translate(-50%, -50%);
  }

  /* 移动端调整菜单 */
  .model-dropdown-menu {
    width: 250px; /* 移动端菜单可以窄一点 */
  }
}
</style>

