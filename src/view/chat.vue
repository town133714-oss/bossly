<template>
  <div class="container">
    <!-- <el-button style="margin-left: 5%" plain @click="showHistory">
      view history
    </el-button> -->
    <el-dialog v-model="dialogVisible" title="History" width="80%" center>
      <div class="history-container">
        <!-- 新增复制按钮 -->
        <el-button
          type="primary"
          size="small"
          :icon="CopyDocument"
          @click="copyHistoryContent"
          style="position: absolute; top: 10px; right: 10px; z-index: 10"
        >
          复制全部历史
        </el-button>
        <el-timeline v-if="historyData.length > 0">
          <el-timeline-item
            v-for="(session, sessionIndex) in historyData"
            :key="sessionIndex"
            :timestamp="formatTimestamp(session.timestamp)"
            :color="getSessionColor(sessionIndex)"
          >
            <div class="session-header">
              <h4>
                {{ formatTimestamp(session.timestamp) }}
              </h4>
              <div
                v-if="session.messages && session.messages.length > 0"
                class="messages-section"
              >
                <el-timeline>
                  <el-timeline-item
                    v-for="(message, msgIndex) in session.messages"
                    :key="msgIndex"
                    :color="message.role === 'user' ? 'primary' : 'info'"
                  >
                    <div class="history-content">
                      <h6>{{ message.role }} message</h6>
                      <p v-html="parseContent(message.content)"></p>
                    </div>
                  </el-timeline-item>
                </el-timeline>
              </div>
              <div v-else class="empty-tip">No messages in this session.</div>
              <p v-if="session.outputs" class="session-output">
                <strong>Response:</strong>
              </p>
              <p v-html="parseContent(session.outputs)"></p>
            </div>
          </el-timeline-item>
        </el-timeline>
        <div v-else class="empty-tip">No history data available.</div>
      </div>
    </el-dialog>

    <div
      class="main-content"
      :class="{
        'with-sidebar': showRecommendedDialog,
        'with-left-sidebar': showLeftSidebar,
      }"
    >
      <div
        class="sidebar"
        :class="{ expanded: showLeftSidebar }"
        @click="handleSidebarClick"
      >
        <!-- 双箭头hover指示器 -->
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

        <!-- POP按钮 -->
        <div class="pop-button" @click.stop="toggleLeftSidebar">
          <span>BOSSLY</span>
        </div>

        <!-- 新建按钮 -->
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

        <!-- 优秀指令按钮 -->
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

        <!-- 用户头像 -->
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

      <div v-if="isThinking" class="thinking-indicator">
        <div class="thinking-dots">
          <span>正在思考</span>
          <span class="dot">.</span>
          <span class="dot">.</span>
          <span class="dot">.</span>
        </div>
      </div>

      <div class="task-card-container">
        <div
          v-if="!isLoading && originalUserTask.trim()"
          class="task-card-wrapper"
        >
          <div class="task-card">
            <!-- 卡片头部 -->
            <div class="task-card-header">
              <el-tooltip
                effect="dark"
                placement="top"
                :content="originalUserTask"
                :enterable="true"
              >
                <div class="task-title">{{ truncatedOriginalUserTask }}</div>
              </el-tooltip>
              <div class="header-actions">
                <el-button
                  size="small"
                  type="info"
                  :icon="CopyDocument"
                  @click="copyContent"
                  class="copy-btn"
                >
                  复制
                </el-button>
                <el-button
                  v-if="recommendedContent"
                  size="small"
                  type="primary"
                  @click="toggleRecommendedDialog"
                  class="view-recommend-btn"
                >
                  查看建议
                </el-button>
              </div>
            </div>

            <!-- 卡片内容区 -->
            <div
              class="task-card-content"
              ref="contentRef"
              @mouseup="handleTextSelection"
            >
              <div v-if="isThinking && thinkContent" class="think-content">
                <div
                  class="think-text"
                  ref="thinkContentRef"
                  v-html="thinkContentWithCursor"
                ></div>
              </div>
              <div v-if="!isThinking" v-html="highlightedContent"></div>

              <div v-if="isLoading && !isThinking" class="loading-overlay">
                <div class="loading-spinner">
                  <div class="spinner"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 高亮操作按钮 -->
      <div v-if="showButtons" class="action-buttons" :style="buttonStyle">
        <el-button size="small" type="warning" @click="handleFeedback"
          >反馈</el-button
        >
      </div>

      <!-- 主内容反馈输入框 -->
      <div
        v-if="showInputBoxMain"
        class="feedback-input-box"
        :style="inputBoxStyleMain"
        ref="feedbackInputBoxMain"
        @click.stop
      >
        <el-input
          ref="feedbackInputMain"
          v-model="inputReasonMain"
          type="textarea"
          :rows="1"
          placeholder="请输入反馈理由"
          class="feedback-textarea"
          @input="adjustFeedbackHeight('main')"
        />
        <div class="input-box-footer">
          <el-button type="info" size="small" @click="closeInputBoxMain"
            >取消</el-button
          >
          <el-button type="primary" size="small" @click="submitFeedbackMain"
            >发送</el-button
          >
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div
      class="input-section"
      :class="{
        'with-sidebar': showRecommendedDialog,
        'with-left-sidebar': showLeftSidebar,
        centered: !submitted,
      }"
    >
      <transition name="fade-move">
        <div v-if="!submitted" class="input-container1" ref="askInputRef">
          <div class="brainprompt-title">
            Brain<span style="color: #4a6cf7">Prompt</span>
          </div>
          <div class="brainprompt-subtitle">
            专治AI智障的暴力引擎，当你第17次向CHATGPT解释“不是这个意思”时…兄弟，该使用我们的产品了
          </div>
          <label class="input-label">Bossly:</label>
          <div class="input-wrapper">
            <textarea
              class="main-input"
              placeholder="你希望通过AI解决一个怎样的工作，请告诉我"
              v-model="askText"
              ref="textareaRef1"
              @input="adjustHeight"
              @keydown.enter.exact.prevent="handleNewline"
              rows="4"
            ></textarea>
            <button
              class="send-button"
              :class="{ active: isFirstButtonActive }"
              @click="handleSubmit"
            >
              <el-icon>
                <Position />
              </el-icon>
            </button>
          </div>
        </div>
      </transition>

      <transition name="slide-up">
        <div v-if="submitted" class="input-container" ref="askInputRef2">
          <div class="input-wrapper">
            <textarea
              class="main-input"
              placeholder="对生成的指令有什么想法？输入您的整体反馈..."
              v-model="askText2"
              ref="textareaRef2"
              @input="adjustHeight2"
              @keydown.enter.exact.prevent="handleNewline2"
              rows="1"
            ></textarea>
            <button
              class="send-button"
              :class="{ active: isSecondButtonActive }"
              style="margin-right: 40px"
              @click="showFeedbackDialog"
            >
              <svg
                t="1762911192264"
                class="icon"
                viewBox="0 0 1024 1024"
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                p-id="21983"
                width="200"
                height="200"
              >
                <path
                  d="M0 511.999744c0 282.777459 229.222285 511.999744 511.999744 511.999744s511.999744-229.222285 511.999744-511.999744S794.777203 0 511.999744 0 0 229.222285 0 511.999744z"
                  fill="#25C251"
                  p-id="21984"
                ></path>
                <path
                  d="M324.403038 655.001272A327.526236 327.526236 0 0 0 407.602996 10.649595 512.614144 512.614144 0 0 0 9.011195 415.999792a327.679836 327.679836 0 0 0 315.391843 239.00148z"
                  fill="#FFFFFF"
                  fill-opacity=".2"
                  p-id="21985"
                ></path>
                <path
                  d="M511.999744 1023.999488c282.777459 0 511.999744-229.222285 511.999744-511.999744 0-31.743984-2.867199-62.873569-8.447996-93.030353a486.655757 486.655757 0 0 0-335.718232-133.683134A488.345356 488.345356 0 0 0 191.487904 773.631613c0 54.937573 9.062395 107.775946 25.804787 157.081522A509.644545 509.644545 0 0 0 511.999744 1023.999488z"
                  fill="#FFFFFF"
                  fill-opacity=".15"
                  p-id="21986"
                ></path>
                <path
                  d="M732.518034 756.582022c36.403182 0 65.894367-29.491185 65.894367-65.894367 0 36.351982 29.491185 65.894367 65.894367 65.894367-17.049591 0-65.894367 29.491185-65.894367 65.894367 0-36.403182-29.491185-65.894367-65.894367-65.894367zM159.74392 247.295876a46.489577 46.489577 0 0 0 46.489577-46.540776c0 25.702387 20.83839 46.540777 46.540777 46.540776-12.031994 0-46.540777 20.78719-46.540777 46.489577a46.489577 46.489577 0 0 0-46.489577-46.489577z"
                  fill="#FFFFFF"
                  fill-opacity=".5"
                  p-id="21987"
                ></path>
                <path
                  d="M206.182297 333.311833a15.513592 15.513592 0 0 0 15.513592-15.513592c0 8.601596 6.963197 15.513592 15.513592 15.513592-4.044798 0-15.513592 6.963197-15.513592 15.513593a15.513592 15.513592 0 0 0-15.513592-15.513593z"
                  fill="#FFFFFF"
                  fill-opacity=".3"
                  p-id="21988"
                ></path>
                <path
                  d="M670.207665 262.758269c61.951969 0 112.332744 51.660774 112.332744 115.097542v199.7823c0 63.487968-50.380775 115.097542-112.383944 115.097543h-65.535967a2.406399 2.406399 0 0 0-1.843199 0.819199l-58.419171 60.00637a43.315178 43.315178 0 0 1-32.051184 14.796793h-0.4096a43.366378 43.366378 0 0 1-31.948784-14.182393l-54.835173-60.62077a2.457599 2.457599 0 0 0-1.791999-0.819199H357.324621c-61.951969 0-112.383944-51.660774-112.383943-115.097543V377.855811c0-63.487968 50.431975-115.097542 112.383943-115.097542h312.831844zM498.175751 455.423772a27.443186 27.443186 0 0 0-14.028793 23.859188c0 15.206392 12.595194 27.494386 28.159986 27.494387 15.564792 0 28.159986-12.287994 28.159986-27.494387a27.443186 27.443186 0 0 0-14.079993-23.859188 28.671986 28.671986 0 0 0-28.159986 0z m-123.903938-3.686398c-15.564792 0-28.159986 12.287994-28.159986 27.545586 0 9.830395 5.375997 18.943991 14.079993 23.807988a28.671986 28.671986 0 0 0 28.159986 0 27.443186 27.443186 0 0 0 14.079993-23.807988 27.852786 27.852786 0 0 0-28.159986-27.545586z m276.070262 0c-15.564792 0-28.159986 12.287994-28.159986 27.545586 0 15.206392 12.595194 27.494386 28.159986 27.494387 15.564792 0 28.159986-12.287994 28.159986-27.494387a27.852786 27.852786 0 0 0-28.159986-27.545586z"
                  fill="#FFFFFF"
                  p-id="21989"
                ></path>
              </svg>
            </button>
            <button
              class="send-button"
              :class="{ active: isSecondButtonActive }"
              @click="handleSubmit2"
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
      </transition>
    </div>

    <!-- 查看反馈对话框 -->
    <el-dialog
      v-model="feedbackDialogVisible"
      title="用户反馈"
      width="70%"
      center
    >
      <div class="feedback-container">
        <!-- 认可内容 -->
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

        <!-- 不认可内容 -->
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

        <!-- 反馈内容 -->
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

    <!-- 右侧推荐内容面板 -->
    <div v-if="showRecommendedDialog" class="right-sidebar">
      <div class="sidebar-header">
        <h3>BOSSLY增强式信息补全建议💻🎈</h3>
        <el-button
          type="text"
          @click="closeRecommendedDialog"
          class="close-btn"
          :icon="Close"
        >
        </el-button>
      </div>
      <div
        class="recommended-preview"
        ref="recommendedRef"
        @mouseup="handleTextSelectionRecommended"
      >
        <div v-html="highlightedRecommended"></div>
      </div>
      <!-- 推荐内容的高亮操作按钮 -->
      <div
        v-if="showButtonsRecommended"
        class="action-buttons"
        :style="buttonStyleRecommended"
      >
        <el-button size="small" type="success" @click="handleAgreeRecommended"
          >认可</el-button
        >
        <el-button size="small" type="danger" @click="handleDisagreeRecommended"
          >不认可</el-button
        >
        <el-button
          size="small"
          type="warning"
          @click="handleFeedbackRecommended"
          >反馈</el-button
        >
      </div>

      <!-- 推荐内容反馈输入框 -->
      <div
        v-if="showInputBoxRecommended"
        class="feedback-input-box"
        :style="inputBoxStyleRecommended"
        ref="feedbackInputBoxRecommended"
        @click.stop
      >
        <el-input
          ref="feedbackInputRecommended"
          v-model="inputReasonRecommended"
          type="textarea"
          :rows="1"
          placeholder="输入反馈理由"
          class="feedback-textarea"
          @input="adjustFeedbackHeight('recommended')"
          @click="handleRecommendedInputClick"
        />
        <div class="input-box-footer">
          <el-button type="info" size="small" @click="closeInputBoxRecommended"
            >取消</el-button
          >
          <el-button
            type="primary"
            size="small"
            @click="submitFeedbackRecommended"
            >发送</el-button
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, computed, watch } from "vue";
import { ElMessage } from "element-plus";
import { parseMarkdown } from "../util/markdownUtils";
import {
  Close,
  Position,
  View,
  CopyDocument,
  Select,
  CloseBold,
  ChatDotRound,
} from "@element-plus/icons-vue";
import axios from "axios";

const thinkStartMarker = "[[ ## think ## ]]";
const thinkEndMarker = "[[ ## new_task_dec ## ]]";
// 思考状态相关变量
const isThinking = ref(false);
const thinkContent = ref("");
const thinkContentRef = ref(null);
const typingSpeed = 30; // 打字速度（毫秒/字符）
let typingInterval = null;
let currentTypingIndex = ref(0);
let currentTypingChunk = ref(""); // 当前正在处理的chunk
let pendingChunks = ref([]); // 等待处理的chunk队列
let isTyping = ref(false); // 是否正在打字

// 修改后的分段打字机函数 - 实时处理接收到的内容
const startSegmentedTyping = (content) => {
  // if (!content.trim()) return; // 允许空内容，用于清空
  const contentToType = content || ""; // 确保是字符串

  // 清空队列，因为我们总是处理最新的完整内容
  pendingChunks.value = [];
  pendingChunks.value.push(contentToType);

  // 如果当前没有在打字，开始处理队列
  if (!isTyping.value) {
    processNextChunk();
  }
};

const processNextChunk = () => {
  if (pendingChunks.value.length === 0) {
    isTyping.value = false;
    return;
  }

  isTyping.value = true;
  currentTypingChunk.value = pendingChunks.value.pop();
  pendingChunks.value = [];
  currentTypingIndex.value = 0;

  // 清空之前的打字机
  if (typingInterval) {
    clearInterval(typingInterval);
  }

  // 开始打字机效果
  typingInterval = setInterval(() => {
    if (currentTypingIndex.value < currentTypingChunk.value.length) {
      // 逐个字符添加到思考内容
      thinkContent.value += currentTypingChunk.value[currentTypingIndex.value];
      currentTypingIndex.value++;

      // 实时滚动到最新内容
      nextTick(() => {
        if (thinkContentRef.value) {
          const thinkContainer =
            thinkContentRef.value.closest(".think-content");
          if (thinkContainer) {
            thinkContainer.scrollTop = thinkContainer.scrollHeight;
          }
        }
      });
    } else {
      // 当前chunk完成，处理下一个
      clearInterval(typingInterval);
      processNextChunk();
    }
  }, typingSpeed);
};

const access_token = ref("");
const app_id = ref("c148e204-8d28-49bb-82b1-d48987433ed5");

// 原始用户任务描述
const originalUserTask = ref("");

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
const Content = ref("");
const ChatId = ref("");

// 高亮状态管理 (主内容)
const showButtons = ref(false);
const selectedText = ref("");
const buttonPosition = ref({ top: 0, left: 0 });
const savedRange = ref(null);
const contentRef = ref(null);
const contentHighlights = ref([]);
const highlightedContent = ref(""); // 存储高亮内容
const buttonRef = ref();

// 主内容输入框状态
const showInputBoxMain = ref(false);
const inputReasonMain = ref("");
const inputPositionMain = ref({ top: 0, left: 0, width: 0 });
const feedbackInputMain = ref(null); // 新增 ref 用于焦点
const feedbackInputBoxMain = ref(null); // 新增 ref 用于点击外部关闭

//  推荐内容高亮状态管理 (独立于主内容，但反馈共享)
const showButtonsRecommended = ref(false);
const selectedTextRecommended = ref("");
const buttonPositionRecommended = ref({ top: 0, left: 0 });
const savedRangeRecommended = ref(null);
const recommendedRef = ref(null);
const recommendedHighlights = ref([]); // 独立的高亮数组
const highlightedRecommended = ref(""); // 推荐高亮内容
const showRecommendedDialog = ref(false);
const recommendedContent = ref(""); // 提取的 [[ ## recommended ## ]] 内容

// 推荐内容输入框状态
const showInputBoxRecommended = ref(false);
const inputReasonRecommended = ref("");
const inputPositionRecommended = ref({ top: 0, left: 0, width: 0 });
const feedbackInputRecommended = ref(null); // 新增 ref 用于焦点
const feedbackInputBoxRecommended = ref(null); // 新增 ref 用于点击外部关闭

// 反馈数据结构
const feedbackData = ref({
  agree: [],
  disagree: [],
  feedback: [],
});

const currentSessionFeedback = ref({
  agree: [],
  disagree: [],
  feedback: [],
});

// 当前操作类型
const currentFeedbackType = ref("");
const feedbackHistory = ref([]);
// 反馈轮次历史，用于构建用户历史反馈
const feedbackRounds = ref([]);

// history历史记录
const dialogVisible = ref(false);
const historyId = ref("");
const streamId = ref("");
const historyData = ref([]);

// 辅助函数：构建最新一轮反馈数组
const buildFeedbackArray = () => {
  const arr = [];

  // 处理认可
  feedbackData.value.agree.forEach((item) => {
    const obj = { 框选的内容: item.content };
    obj["对框选内容的态度"] = "认可";
    if (item.reason) {
      obj["反馈"] = item.reason;
    }
    arr.push(obj);
  });

  // 处理不认可
  feedbackData.value.disagree.forEach((item) => {
    const obj = { 框选的内容: item.content };
    obj["对框选内容的态度"] = "不认可";
    if (item.reason) {
      obj["反馈"] = item.reason;
    }
    arr.push(obj);
  });

  // 处理反馈（有框选内容的情况）
  feedbackData.value.feedback.forEach((item) => {
    const obj = { 框选的内容: item.content };
    if (item.reason) {
      obj["反馈"] = item.reason;
    } else {
    }
    arr.push(obj);
  });

  // 处理输入框直接反馈（无框选）
  if (askText2.value.trim()) {
    arr.push({ 反馈: askText2.value });
  }

  return arr;
};

//轮询标记，防止多次启动
const isPolling = ref(false);

// 复制历史内容的方法
const copyHistoryContent = async () => {
  let contentElement;
  if (historyData.value.length > 0) {
    contentElement = document.querySelector(".history-container .el-timeline");
  } else {
    contentElement = document.querySelector(".history-container .empty-tip");
  }
  if (!contentElement) {
    ElMessage.warning("未找到历史内容");
    return;
  }
  // 获取纯文本内容（忽略 HTML 标签）
  const plainText = contentElement.textContent.trim();
  try {
    await navigator.clipboard.writeText(plainText);
    ElMessage.success("历史内容已复制到剪贴板");
  } catch (err) {
    // Fallback for older browsers
    const textArea = document.createElement("textarea");
    textArea.value = plainText;
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand("copy");
      ElMessage.success("历史内容已复制到剪贴板");
    } catch (fallbackErr) {
      ElMessage.error("复制失败，请手动复制");
    }
    document.body.removeChild(textArea);
  }
};

const parsePlainText = (content) => {
  content = String(content || "");
  // 仅替换换行符为 <br>，保留原始文本，不做其他 Markdown 解析
  return content.replace(/\n/g, "<br>");
};

// 解析 content 的函数（处理 Markdown 或 HTML）
const parseContent = (content) => {
  content = String(content || "");
  return content.replace(/\n/g, "<br>").replace(/```/g, "<code>");
};

// 格式化时间戳函数（假设 timestamp 是 ISO 字符串或数字时间戳）
const formatTimestamp = (timestamp) => {
  if (!timestamp) return "Unknown Time";
  const date = new Date(timestamp);
  return date.toLocaleString(); // 或自定义格式，如 date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
};

// 获取会话颜色的函数（交替颜色）
const getSessionColor = (index) => {
  return index % 2 === 0 ? "primary" : "success";
};

const showHistory = () => {
  if (isPolling.value) {
    console.log("轮询正在进行中，请稍后");
    return;
  }
  historyMessage();
};

const historyMessage = async () => {
  if (isPolling.value) {
    return;
  }
  // 先检查本地存储缓存
  const cachedHistoryData = localStorage.getItem("chatHistoryData");
  if (cachedHistoryData) {
    try {
      historyData.value = JSON.parse(cachedHistoryData);
      dialogVisible.value = true; // 直接打开对话框
      isPolling.value = false; // 无需轮询
      return; // 直接返回，避免 API 调用
    } catch (e) {
      localStorage.removeItem("chatHistoryData"); // 无效缓存时清除
    }
  }
  try {
    const response = await axios.get("/api/v1/chat/llm/history", {
      headers: { Authorization: `Bearer ${access_token.value}` },
    });
    if (response.status === 200) {
      historyId.value = response.data[0].response.id;
      console.log("1", historyId.value);
      console.log("2", streamId.value);
      // 直接使用API返回的结构化数据
      historyData.value = response.data.map((item) => ({
        timestamp: item.timestamp,
        messages: item.messages || [],
        outputs: item.outputs || "",
      }));
      if (historyId.value === streamId.value) {
        console.log("历史记录匹配成功");
        localStorage.setItem(
          "chatHistoryData",
          JSON.stringify(historyData.value)
        );
        dialogVisible.value = true; // 匹配成功后打开对话框并展示数据
        isPolling.value = false; // 停止轮询
        return;
      } else {
        console.log("历史记录未匹配，继续轮询...");
        // 未匹配，继续轮询（每2秒检查一次）
        setTimeout(() => {
          historyMessage();
        }, 1000);
      }
    }
  } catch (e) {
    console.log("历史信息展示失败", e);
    isPolling.value = false; // 错误时停止轮询
    // 可选：显示错误提示
    ElMessage.error("获取历史记录失败，请稍后重试");
  }
};

// 右侧面板按钮处理函数
const handleAgreeRecommended = () => {
  currentFeedbackType.value = "agree";
  showFeedbackInputRecommended("认可这段内容");
};

const handleDisagreeRecommended = () => {
  currentFeedbackType.value = "disagree";
  showFeedbackInputRecommended("不认可这段内容");
};

const handleFeedbackRecommended = () => {
  currentFeedbackType.value = "feedback";
  showFeedbackInputRecommended();
};

// 统一的输入框显示函数
const showFeedbackInputRecommended = (defaultReason = "") => {
  showButtonsRecommended.value = false;
  const range = savedRangeRecommended.value;
  if (!range) return;

  const rect = range.getBoundingClientRect();
  const vw = window.innerWidth;
  inputPositionRecommended.value = {
    top: rect.bottom + 8,
    left: Math.max(10, Math.min(rect.left + rect.width / 2 - 150, vw - 300)),
    width: Math.min(rect.width, 300),
  };

  showInputBoxRecommended.value = true;
  inputReasonRecommended.value = defaultReason; // 设置默认理由

  // 只有反馈类型才自动聚焦
  if (currentFeedbackType.value === "feedback") {
    nextTick(() => {
      if (feedbackInputRecommended.value) {
        feedbackInputRecommended.value.focus();
      }
    });
  }

  setTimeout(() => {
    document.addEventListener("click", handleClickOutsideRecommended);
  }, 0);
};

// 处理推荐内容输入框点击事件
const handleRecommendedInputClick = () => {
  // 只有当输入框有默认内容时才清空
  if (
    inputReasonRecommended.value &&
    (inputReasonRecommended.value === "认可这段内容" ||
      inputReasonRecommended.value === "不认可这段内容")
  ) {
    inputReasonRecommended.value = "";
  }
};

// 历史建议结构（用于 bossly_suggest.history）
const suggestHistory = ref([]);

// 当前建议（用于 bossly_suggest.current）
const currentSuggest = ref({
  feedback: [],
  other: "",
});

// 查看反馈对话框
const feedbackDialogVisible = ref(false);

// dataid
const data_id = ref("");

// history
const history = ref([]);

// 等待状态
const isLoading = ref(false);

// 是否进行bossly生成
const bosslyTick = ref(false);

// 从历史记录中提取推荐内容
const extractRecommended = () => {
  if (!Content.value) return;

  const recommendedMarker = "[[ ## recommended ## ]]";
  const recommendedIndex = Content.value.indexOf(recommendedMarker);

  if (recommendedIndex !== -1) {
    // 分离主内容和推荐内容
    const mainContent = Content.value.substring(0, recommendedIndex).trim();
    const recommendedPart = Content.value
      .substring(recommendedIndex + recommendedMarker.length)
      .trim();

    // 清理推荐内容中的completed标记
    const completedIndex = recommendedPart.indexOf("[[ ## completed ## ]]");
    const finalRecommended =
      completedIndex !== -1
        ? recommendedPart.substring(0, completedIndex).trim()
        : recommendedPart;

    // 更新主内容
    Content.value = mainContent;
    highlightedContent.value = renderHighlightedText();

    // 更新推荐内容
    if (finalRecommended) {
      recommendedContent.value = finalRecommended;
      highlightedRecommended.value = renderHighlightedRecommended();
    } else {
      recommendedContent.value = "";
      highlightedRecommended.value = "";
      showRecommendedDialog.value = false;
    }

    // 清空高亮数据
    contentHighlights.value = [];
    recommendedHighlights.value = [];
  }
};

onMounted(() => {
  // 从本地存储中读取 App_id 并赋值
  const savedAppId = localStorage.getItem("selectedAppId");
  if (savedAppId) {
    app_id.value = savedAppId;
    console.log(`App_id 已从本地存储加载: ${app_id.value}`);
  }

  const savedFeedbackHistory = localStorage.getItem("feedbackHistory");
  if (savedFeedbackHistory) {
    feedbackHistory.value = JSON.parse(savedFeedbackHistory);
  }
  // 从本地存储中加载 originalUserTask（优先加载）
  const savedOriginalUserTask = localStorage.getItem("originalUserTask");
  if (savedOriginalUserTask) {
    originalUserTask.value = savedOriginalUserTask;
  }

  const savedSubmitted = localStorage.getItem("submitted");
  if (savedSubmitted !== null) {
    submitted.value = JSON.parse(savedSubmitted);
  }

  // 新增逻辑：处理来自 PromptRun 的任务跳转
  const fullTaskDescription = localStorage.getItem("full_task_description");

  // 检查是否存在任务描述且当前不是处于已提交状态（防止页面刷新重复提交新任务）
  if (fullTaskDescription && !submitted.value) {
    // 1. 将任务描述设置到首次问询输入框的变量中
    askText.value = fullTaskDescription;

    // 2. 移除本地存储中的任务描述，防止用户在当前任务完成后刷新页面时再次触发
    localStorage.removeItem("full_task_description");

    // 3. 延迟调用 handleSubmit，确保 Vue 实例和 DOM 准备就绪
    nextTick(() => {
      console.log("检测到 full_task_description，自动调用 handleSubmit");
      handleSubmit();
    });
  }

  // 从本地存储加载历史记录
  const savedHistory = localStorage.getItem("chatHistory");
  if (savedHistory === []) {
    submitted.value = true;
    history.value = JSON.parse(savedHistory);
    if (history.value.length > 0) {
      const lastprompt = history.value[history.value.length - 1].prompt;
      Content.value = lastprompt;
      // 设置原始用户任务
      if (history.value[0]?.task) {
        originalUserTask.value = history.value[0].task;
      }
      nextTick(() => {
        highlightedContent.value = renderHighlightedText();
        extractRecommended(); // 提取推荐内容
      });
    }
  } else {
    const savedPromptContent = localStorage.getItem("PromptContent");
    if (savedPromptContent) {
      Content.value = savedPromptContent;
      nextTick(() => {
        highlightedContent.value = renderHighlightedText();
        extractRecommended();
      });
    }
  }

  // 从本地存储中加载高亮数据
  const savedHighlights = localStorage.getItem("contentHighlights");
  if (savedHighlights) {
    contentHighlights.value = JSON.parse(savedHighlights);
  }
  // 从本地存储中加载推荐高亮数据
  const savedRecommendedHighlights = localStorage.getItem(
    "recommendedHighlights"
  );
  if (savedRecommendedHighlights) {
    recommendedHighlights.value = JSON.parse(savedRecommendedHighlights);
  }
  // 从本地存储中加载反馈数据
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
  // 从本地存储中加载 suggestHistory
  const savedSuggestHistory = localStorage.getItem("suggestHistory");
  if (savedSuggestHistory) {
    suggestHistory.value = JSON.parse(savedSuggestHistory);
  }
  // 从本地存储中加载chatid
  const savedChatId = localStorage.getItem("chatId");
  if (savedChatId) {
    ChatId.value = savedChatId;
  }

  // 从本地存储中加载右侧面板状态和内容
  const savedRecommendedContent = localStorage.getItem("recommendedContent");
  if (savedRecommendedContent) {
    recommendedContent.value = savedRecommendedContent;
    highlightedRecommended.value = renderHighlightedRecommended();
  }

  const savedShowRecommendedDialog = localStorage.getItem(
    "showRecommendedDialog"
  );
  if (savedShowRecommendedDialog !== null) {
    showRecommendedDialog.value = JSON.parse(savedShowRecommendedDialog);
  }

  // 使用 nextTick 确保 DOM 渲染完成
  nextTick(() => {
    if (textareaRef1.value && !submitted.value) {
      containerHeight.value = `${textareaRef1.value.parentElement.clientHeight}px`;
      adjustHeight();
    } else if (textareaRef2.value && submitted.value) {
      if (textareaRef2.value) {
        adjustHeight2(); // 初始化第二个容器
      }
    }
    highlightedContent.value = renderHighlightedText();
    highlightedRecommended.value = renderHighlightedRecommended();
  });
  access_token.value = localStorage.getItem("access_token");
  clearInterval(typingInterval);
});

// 侧边栏toggle逻辑
const toggleLeftSidebar = () => {
  showLeftSidebar.value = !showLeftSidebar.value;
  // 互斥：关闭右侧面板
  if (showLeftSidebar.value) {
    showRecommendedDialog.value = false;
  }
};

// 处理侧边栏点击（空白处toggle）
const handleSidebarClick = (event) => {
  // 如果点击的是按钮内部，stopPropagation已处理，不toggle
  if (
    !event.target.closest(
      ".pop-button, .new-button, .history-button, .user-avatar"
    )
  ) {
    toggleLeftSidebar();
  }
};

// 复制内容方法
const copyContent = async () => {
  try {
    // 获取纯文本内容（忽略 HTML 高亮标签）
    const plainText = contentRef.value
      ? contentRef.value.textContent.trim()
      : Content.value;
    await navigator.clipboard.writeText(plainText);
    ElMessage.success("复制成功！");
  } catch (err) {
    // Fallback for older browsers
    const textArea = document.createElement("textarea");
    textArea.value = Content.value;
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand("copy");
      ElMessage.success("复制成功！");
    } catch (fallbackErr) {
      ElMessage.error("复制失败，请手动复制");
    }
    document.body.removeChild(textArea);
  }
};

// 反馈输入框高度自适应函数
const adjustFeedbackHeight = (type) => {
  const refKey =
    type === "main" ? "feedbackInputMain" : "feedbackInputRecommended";
  const textareaRef =
    type === "main" ? feedbackInputMain : feedbackInputRecommended;
  if (!textareaRef.value) return;

  const textarea = textareaRef.value.$el.querySelector(".el-textarea__inner");
  if (!textarea) return;

  // 重置高度为 auto 以获取准确 scrollHeight
  textarea.style.height = "auto";
  const scrollHeight = textarea.scrollHeight;
  const lineHeight = parseInt(getComputedStyle(textarea).lineHeight) || 20; // 假设行高 20px
  const maxRows = 5;
  const maxHeight = maxRows * lineHeight + 16; // +16 为 padding (8px top/bottom * 2)

  // 设置高度：不超过 maxHeight，开始滚动
  textarea.style.height = Math.min(scrollHeight, maxHeight) + "px";
  textarea.style.overflowY = scrollHeight > maxHeight ? "auto" : "hidden";
};

// 保存历史记录到本地存储的函数
const saveHistoryToLocalStorage = () => {
  localStorage.setItem("chatHistory", JSON.stringify(history.value));
};

// 保存高亮显示到本地存储的函数中
const saveHighlightsToLocalStorage = () => {
  localStorage.setItem(
    "feedbackHistory",
    JSON.stringify(feedbackHistory.value)
  );
  localStorage.setItem(
    "contentHighlights",
    JSON.stringify(contentHighlights.value)
  );
  localStorage.setItem(
    "recommendedHighlights",
    JSON.stringify(recommendedHighlights.value)
  );
  localStorage.setItem("feedbackData", JSON.stringify(feedbackData.value));
  localStorage.setItem("suggestHistory", JSON.stringify(suggestHistory.value));
  // 保存右侧面板内容
  localStorage.setItem("recommendedContent", recommendedContent.value);
  localStorage.setItem(
    "showRecommendedDialog",
    JSON.stringify(showRecommendedDialog.value)
  );
};

// 第一个容器的调整函数
const adjustHeight = () => {
  const textarea = textareaRef1.value;
  if (!textarea) return; // 保障textarea存在
  textarea.style.height = "auto";
  let newHeight = textarea.scrollHeight;
  if (newHeight > 400) newHeight = 400;
  textarea.style.height = `${newHeight}px`;

  // 分别防御性处理 header/footer/hint 获取
  const container =
    textarea.closest(".input-container1") ||
    textarea.parentElement.parentElement;
  const headerEl = container?.querySelector(".input-header") || null;
  const footerEl = container?.querySelector(".input-footer") || null;
  const hintEl = container?.querySelector(".input-hint") || null;

  const headerHeight = headerEl?.headerEl.clientHeight || 0;
  const footerHeight = footerEl?.footerEl.clientHeight || 0;
  const hintHeight = hintEl?.hintEl.clientHeight || 0;
  const padding = 60;

  const totalHeight =
    newHeight + headerHeight + footerHeight + hintHeight + padding;
  containerHeight.value = `${Math.max(150, Math.min(totalHeight, 450))}px`;
};

// 第二个容器的调整函数
const adjustHeight2 = () => {
  const textarea = textareaRef2.value;
  if (!textarea) return;

  textarea.style.height = "auto";
  const lineHeight = 24; // 行高（与CSS保持一致）
  const padding = 16; // 上下padding总和 (8px * 2)
  const maxLines = 3; // 最大行数
  
  const minHeight = lineHeight + padding; // 40px (1行)
  const maxHeight = lineHeight * maxLines + padding; // 88px (3行)
  
  // 获取内容实际需要的高度
  const scrollHeight = textarea.scrollHeight;

  // 根据内容设置高度
  if (scrollHeight <= minHeight) {
    // 内容不足1行
    textarea.style.height = `${minHeight}px`;
    textarea.style.overflowY = 'hidden';
  } else if (scrollHeight >= maxHeight) {
    // 内容超过3行
    textarea.style.height = `${maxHeight}px`;
    textarea.style.overflowY = 'auto'; // 显示滚动（但滚动条已隐藏）
  } else {
    // 内容在1-3行之间
    textarea.style.height = `${scrollHeight}px`;
    textarea.style.overflowY = 'hidden';
  }
   // 同时调整容器高度
  const container = textarea.closest('.input-container');
  if (container) {
    const containerHeight = parseInt(textarea.style.height) + 16; // 加上容器的padding
    container.style.height = `${Math.min(containerHeight, 104)}px`;
  }
};

const handleNewline = () => {
  askText.value += "\n";
  setTimeout(adjustHeight, 0);
};
const handleNewline2 = () => {
  askText2.value += "\n";
  setTimeout(adjustHeight2, 0);
};

// 首次提交
const handleSubmit = async () => {
  // if (bosslyTick.value) {

  // } else {
  //   console.log("5546");
  // }
  if (askText.value.trim()) {
    const userTask = askText.value.trim();
    originalUserTask.value = userTask;

    // 清空所有状态
    contentHighlights.value = [];
    recommendedHighlights.value = [];
    feedbackData.value = { agree: [], disagree: [], feedback: [] }; // 修改：使用完整结构
    currentSessionFeedback.value = { agree: [], disagree: [], feedback: [] };
    suggestHistory.value = [];
    saveHighlightsToLocalStorage();
    highlightedContent.value = "";
    highlightedRecommended.value = "";
    recommendedContent.value = ""; // 清空推荐内容
    showRecommendedDialog.value = false; // 关闭右侧面板
    submitted.value = true;
    // 清除历史缓存，确保下次 view history 重新匹配
    localStorage.removeItem("chatHistoryData");
    nextTick(() => {
      if (textareaRef2.value) {
        adjustHeight2();
      }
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
        return;
      }
    }

    try {
      if (ChatId.value) {
        const bosslyHistoryStr = JSON.stringify({
          bossly_task: userTask,
          bossly_prompt: "",
          bossly_suggest: {
            history: [],
            current: { feedback: [], other: "" },
          },
        });

        const payload = { user_task_dec: userTask, bossly_history: "" };

        const Response = await axios.post(
          `/api/v1/chat/${ChatId.value}/message/data`,
          payload,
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
          history.value.push({
            task: userTask,
            subject: payload,
            prompt: Content.value,
          });
          saveHistoryToLocalStorage();
          // 存储promptContent内容
          localStorage.setItem("PromptContent", Content.value);
        }
      }
    } catch (e) {
      console.log("提交失败", e);
      ElMessage.error("提交失败");
    } finally {
      askText.value = "";
    }
  }
};

// 高亮渲染 (主内容)
const renderHighlightedText = () => {
  if (!Content.value) return "";
  try {
    const container = document.createElement("div");
    container.innerHTML = parsePlainText(Content.value);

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

    if (!contentHighlights.value || contentHighlights.value.length === 0) {
      return container.innerHTML;
    }

    const sortedHighlights = [...contentHighlights.value].sort(
      (a, b) => b.startOffset - a.startOffset
    );

    for (const hl of sortedHighlights) {
      const startIndex = offsets.findIndex(
        (o) => hl.startOffset >= o.start && hl.startOffset < o.end
      );
      const endIndex = offsets.findIndex(
        (o) => hl.endOffset > o.start && hl.endOffset <= o.end
      );

      if (startIndex === -1 || endIndex === -1) continue;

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

        if (after.length > 0) frag.appendChild(document.createTextNode(after));

        parent.replaceChild(frag, node);
      }
    }

    return container.innerHTML;
  } catch (e) {
    console.error("渲染失败", e);
    return parseMarkdown(Content.value);
  }
};

//  高亮渲染 (推荐内容)
const renderHighlightedRecommended = () => {
  if (!recommendedContent.value) return "";
  try {
    const container = document.createElement("div");
    container.innerHTML = parseMarkdown(recommendedContent.value);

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

    if (
      !recommendedHighlights.value ||
      recommendedHighlights.value.length === 0
    ) {
      return container.innerHTML;
    }

    const sortedHighlights = [...recommendedHighlights.value].sort(
      (a, b) => b.startOffset - a.startOffset
    );

    for (const hl of sortedHighlights) {
      const startIndex = offsets.findIndex(
        (o) => hl.startOffset >= o.start && hl.startOffset < o.end
      );
      const endIndex = offsets.findIndex(
        (o) => hl.endOffset > o.start && hl.endOffset <= o.end
      );

      if (startIndex === -1 || endIndex === -1) continue;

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

        if (after.length > 0) frag.appendChild(document.createTextNode(after));

        parent.replaceChild(frag, node);
      }
    }

    return container.innerHTML;
  } catch (e) {
    console.error("推荐渲染失败", e);
    return parseMarkdown(recommendedContent.value);
  }
};

// 文本选择处理 (主内容)
const handleTextSelection = async () => {
  const selection = window.getSelection();
  if (!selection.toString().trim()) {
    showButtons.value = false;
    return;
  }
  const range = selection.getRangeAt(0);
  const container = contentRef.value;
  if (
    !container.contains(range.startContainer) ||
    !container.contains(range.endContainer)
  ) {
    showButtons.value = false;
    return;
  }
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
  const isOverlap = contentHighlights.value.some(
    (hl) =>
      (globalStart >= hl.startOffset && globalStart < hl.endOffset) ||
      (globalEnd > hl.startOffset && globalEnd <= hl.endOffset) ||
      (globalStart <= hl.startOffset && globalEnd >= hl.endOffset)
  );
  if (isOverlap) {
    selection.removeAllRanges();
    ElMessage.warning("该区域已被标注，不可重复选择");
    showButtons.value = false;
    return;
  }
  const clientRects = Array.from(range.getClientRects()).filter(
    (r) => r.width > 0 && r.height > 0
  );
  const bestRest = clientRects.length
    ? clientRects.reduce((a, b) => (a.top < b.top ? a : b))
    : range.getBoundingClientRect();
  savedRange.value = range.cloneRange();
  showButtons.value = true;
  await nextTick();
  const btn = buttonRef.value;
  const btnW = btn ? btn.offsetWidth : 0;
  const btnH = btn ? btn.offsetHeight : 0;
  const MARGIN = 8;
  let left = bestRest.left + bestRest.width / 2 - btnW / 2;
  let top = bestRest.top - btnH - MARGIN;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const PAD = 6;
  left = Math.max(PAD, Math.min(left, vw - btnW - PAD));
  if (top < PAD) {
    top = bestRest.bottom + MARGIN;
    if (top + btnH > vh - PAD) {
      top = Math.max(PAD, vh - btnH - PAD);
    }
  }
  buttonPosition.value = { top, left };
  selectedText.value = {
    text: selection.toString(),
    startOffset: globalStart,
    endOffset: globalEnd,
  };
  showButtons.value = true;
};

//  文本选择处理 (推荐内容)
const handleTextSelectionRecommended = async () => {
  const selection = window.getSelection();
  if (!selection.toString().trim()) {
    showButtonsRecommended.value = false;
    return;
  }
  const range = selection.getRangeAt(0);
  const container = recommendedRef.value;
  if (
    !container.contains(range.startContainer) ||
    !container.contains(range.endContainer)
  ) {
    showButtonsRecommended.value = false;
    return;
  }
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
  const isOverlap = recommendedHighlights.value.some(
    (hl) =>
      (globalStart >= hl.startOffset && globalStart < hl.endOffset) ||
      (globalEnd > hl.startOffset && globalEnd <= hl.endOffset) ||
      (globalStart <= hl.startOffset && globalEnd >= hl.endOffset)
  );
  if (isOverlap) {
    selection.removeAllRanges();
    ElMessage.warning("该区域已被标注，不可重复选择");
    showButtonsRecommended.value = false;
    return;
  }
  const clientRects = Array.from(range.getClientRects()).filter(
    (r) => r.width > 0 && r.height > 0
  );
  const bestRest = clientRects.length
    ? clientRects.reduce((a, b) => (a.top < b.top ? a : b))
    : range.getBoundingClientRect();
  savedRangeRecommended.value = range.cloneRange();
  showButtonsRecommended.value = true;
  await nextTick();
  const btnW = 150; // 估算按钮宽度
  const btnH = 32; // 估算按钮高度
  const MARGIN = 8;
  let left = bestRest.left + bestRest.width / 2 - btnW / 2;
  let top = bestRest.top - btnH - MARGIN;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const PAD = 6;
  left = Math.max(PAD, Math.min(left, vw - btnW - PAD));
  if (top < PAD) {
    top = bestRest.bottom + MARGIN;
    if (top + btnH > vh - PAD) {
      top = Math.max(PAD, vh - btnH - PAD);
    }
  }
  buttonPositionRecommended.value = { top, left };
  selectedTextRecommended.value = {
    text: selection.toString(),
    startOffset: globalStart,
    endOffset: globalEnd,
  };
  showButtonsRecommended.value = true;
};

// 按钮处理函数 (主内容)
const handleFeedback = () => {
  showButtons.value = false;
  const range = savedRange.value;
  if (!range) return;
  const rect = range.getBoundingClientRect();
  const vw = window.innerWidth;
  inputPositionMain.value = {
    top: rect.bottom + 8, // 正下方，带间距
    left: Math.max(10, Math.min(rect.left + rect.width / 2 - 150, vw - 300)), // 居中，宽度300px
    width: Math.min(rect.width, 300), // 适配选中宽度，最多300px
  };
  showInputBoxMain.value = true;
  // 添加点击外部关闭监听
  setTimeout(() => {
    document.addEventListener("click", handleClickOutsideMain);
  }, 0);
  nextTick(() => {
    inputReasonMain.value = ""; // 清空输入
    if (feedbackInputMain.value) {
      feedbackInputMain.value.focus(); // 焦点到输入框
    }
  });
};

// 处理点击外部关闭 (主内容)
const handleClickOutsideMain = (event) => {
  if (
    feedbackInputBoxMain.value &&
    !feedbackInputBoxMain.value.contains(event.target)
  ) {
    closeInputBoxMain();
  }
};

// 处理点击外部关闭 (推荐内容)
const handleClickOutsideRecommended = (event) => {
  if (
    feedbackInputBoxRecommended.value &&
    !feedbackInputBoxRecommended.value.contains(event.target)
  ) {
    closeInputBoxRecommended();
  }
};

// 计算按钮样式 (主内容)
const buttonStyle = computed(() => ({
  top: `${buttonPosition.value.top}px`,
  left: `${buttonPosition.value.left}px`,
  position: "fixed",
}));

//  计算按钮样式 (推荐内容)
const buttonStyleRecommended = computed(() => ({
  top: `${buttonPositionRecommended.value.top}px`,
  left: `${buttonPositionRecommended.value.left}px`,
  position: "fixed",
}));

// 计算输入框样式 (主内容)
const inputBoxStyleMain = computed(() => ({
  top: `${inputPositionMain.value.top}px`,
  left: `${inputPositionMain.value.left}px`,
  position: "fixed",
  zIndex: 1001,
}));

// 计算输入框样式 (推荐内容)
const inputBoxStyleRecommended = computed(() => ({
  top: `${inputPositionRecommended.value.top}px`,
  left: `${inputPositionRecommended.value.left}px`,
  position: "fixed",
  zIndex: 1001,
}));

// 关闭主内容输入框
const closeInputBoxMain = () => {
  showInputBoxMain.value = false;
  inputReasonMain.value = "";
  savedRange.value = null;
  document.removeEventListener("click", handleClickOutsideMain); // 移除监听
};

// 关闭推荐内容输入框
const closeInputBoxRecommended = () => {
  showInputBoxRecommended.value = false;
  inputReasonRecommended.value = "";
  savedRangeRecommended.value = null;
  currentFeedbackType.value = "";
  document.removeEventListener("click", handleClickOutsideRecommended); // 移除监听
};

// 提交反馈函数 (主内容)
const submitFeedbackMain = () => {
  if (!inputReasonMain.value || inputReasonMain.value.trim() === "") {
    // 没有输入内容，可以给用户提示
    ElMessage.warning("请输入反馈内容");
    feedbackInputMain.value?.focus();
    return;
  }
  const highlightId =
    Date.now().toString() + Math.random().toString(36).substring(2, 5);
  const newHighlight = {
    id: highlightId,
    type: "feedback",
    text: selectedText.value.text,
    reason: inputReasonMain.value || "", // 支持空值
    startOffset: selectedText.value.startOffset,
    endOffset: selectedText.value.endOffset,
    timestamp: new Date().toLocaleString(),
  };

  contentHighlights.value.push(newHighlight);
  highlightedContent.value = renderHighlightedText();

  const feedbackItem = {
    id: highlightId,
    content: newHighlight.text,
    reason: newHighlight.reason,
  };

  currentSessionFeedback.value.feedback.push(feedbackItem);
  feedbackData.value.feedback.push(feedbackItem);

  closeInputBoxMain();
  ElMessage.success("反馈提交成功");
  saveHighlightsToLocalStorage();
};

// 提交反馈函数 (推荐内容)
const submitFeedbackRecommended = () => {
  if (!currentFeedbackType.value) {
    ElMessage.warning("请先选择反馈类型");
    return;
  }

  // 如果是反馈类型，必须输入内容
  if (currentFeedbackType.value === "feedback") {
    if (
      !inputReasonRecommended.value ||
      inputReasonRecommended.value.trim() === ""
    ) {
      ElMessage.warning("请输入反馈内容");

      // 确保输入框存在并聚焦
      nextTick(() => {
        if (
          feedbackInputRecommended.value &&
          feedbackInputRecommended.value.focus
        ) {
          feedbackInputRecommended.value.focus();
        }
      });
      return;
    }
  }

  // 确保 currentSessionFeedback 有对应的属性
  if (!currentSessionFeedback.value[currentFeedbackType.value]) {
    currentSessionFeedback.value[currentFeedbackType.value] = [];
  }

  // 确保 feedbackData 有对应的属性
  if (!feedbackData.value[currentFeedbackType.value]) {
    feedbackData.value[currentFeedbackType.value] = [];
  }
  const highlightId =
    Date.now().toString() + Math.random().toString(36).substring(2, 5);
  const newHighlight = {
    id: highlightId,
    type: currentFeedbackType.value,
    text: selectedTextRecommended.value.text,
    reason: inputReasonRecommended.value || "",
    startOffset: selectedTextRecommended.value.startOffset,
    endOffset: selectedTextRecommended.value.endOffset,
    timestamp: new Date().toLocaleString(),
  };

  recommendedHighlights.value.push(newHighlight);
  highlightedRecommended.value = renderHighlightedRecommended();

  const feedbackItem = {
    id: highlightId,
    content: newHighlight.text,
    reason: newHighlight.reason,
  };

  // 根据类型添加到对应的反馈数组
  currentSessionFeedback.value[currentFeedbackType.value].push(feedbackItem);
  feedbackData.value[currentFeedbackType.value].push(feedbackItem);

  closeInputBoxRecommended();
  ElMessage.success("反馈提交成功");
  saveHighlightsToLocalStorage();
  currentFeedbackType.value = "";
};

// 第二轮提交（迭代优化）
const handleSubmit2 = async () => {
  // 重置思考状态
  isThinking.value = false;
  thinkContent.value = "";
  showRecommendedDialog.value = false;
  recommendedContent.value = "";
  highlightedRecommended.value = "";
  recommendedHighlights.value = [];
  // 立即清空本地存储中右侧面板相关数据
  localStorage.removeItem("recommendedContent");
  localStorage.setItem("showRecommendedDialog", JSON.stringify(false));
  // 强制清空
  await nextTick();

  const latestFeedback = buildFeedbackArray();

  clearInterval(typingInterval);
  if (askText2.value.trim() || latestFeedback.length > 0) {
    textareaRef2.value.blur();
    feedbackData.value = { agree: [], disagree: [], feedback: [] };
    currentSessionFeedback.value = {
      agree: [],
      disagree: [],
      feedback: [],
    };
    const currentOther = askText2.value.trim(); // 捕获本次用户输入（可能为空）

    // 1. 构建当前建议（current 包含本次 askText2）
    const currentSuggest = {
      iteration: suggestHistory.value.length + 1,
      feedback: currentSessionFeedback.value.feedback.map((i) => ({
        content: i.content,
        reason: i.reason,
      })),
      other: currentOther, // 本轮用户自由输入（允许为空）
    };

    // 2. 构建完整的 bossly_suggest
    const bosslySuggest = {
      history: [...suggestHistory.value],
      current: currentSuggest,
    };

    // 3. 推入历史（为下一轮做准备）
    suggestHistory.value.push(currentSuggest);

    // 4. 在构建 bossly_history 前，确保 Content.value 只包含 [[ ## new_task_dec ## ]] 后的主任务描述（分离 recommended）
    extractRecommended();

    const payload = {
      user_task_dec: originalUserTask.value,
      bossly_history: {
        "上一轮迭代:LLM优化的任务描述": Content.value, // 使用当前Content作为上一轮优化描述
        用户最新一轮的反馈: latestFeedback,
        用户历史的反馈: feedbackHistory.value, // 历史轮次
      },
    };

    // 6. 备份高亮，准备清空
    const originalHighlights = [...contentHighlights.value];
    const originalRecommendedHighlights = [...recommendedHighlights.value];
    contentHighlights.value = [];
    recommendedHighlights.value = [];
    highlightedContent.value = "";
    highlightedRecommended.value = "";
    recommendedContent.value = "";
    showRecommendedDialog.value = false; // 关闭右侧面板
    currentSessionFeedback.value = { feedback: [] };
    askText2.value = "";
    saveHighlightsToLocalStorage();
    localStorage.removeItem("chatHistoryData");
    nextTick(() => {
      adjustHeight2();
    });

    try {
      if (ChatId.value) {
        const Response = await axios.post(
          `/api/v1/chat/${ChatId.value}/message/data`,
          payload,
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
          if (latestFeedback.length > 0) {
            feedbackHistory.value.push(latestFeedback);
          }
          saveHistoryToLocalStorage();

          feedbackData.value = { agree: [], disagree: [], feedback: [] };
          currentSessionFeedback.value = {
            agree: [],
            disagree: [],
            feedback: [],
          };
          localStorage.setItem(
            "feedbackHistory",
            JSON.stringify(feedbackHistory.value)
          ); // 假设你有这个保存逻辑，或整合到 saveHighlightsToLocalStorage
          saveHighlightsToLocalStorage();
        }
      }
    } catch (e) {
      console.log("提交失败", e);
      // 失败回滚
      contentHighlights.value = originalHighlights;
      recommendedHighlights.value = originalRecommendedHighlights;
      highlightedContent.value = renderHighlightedText();
      highlightedRecommended.value = renderHighlightedRecommended();
      // 回滚推荐内容状态
      if (recommendedContent.value) {
        showRecommendedDialog.value = true;
      }
    } finally {
      saveHighlightsToLocalStorage();
    }
  }
};

// 修改显示对话框函数
const showFeedbackDialog = () => {
  const hasFeedback =
    feedbackData.value.agree.length > 0 ||
    feedbackData.value.disagree.length > 0 ||
    feedbackData.value.feedback.length > 0;

  if (hasFeedback) {
    feedbackDialogVisible.value = true;
  } else {
    ElMessage.info("暂无反馈内容");
  }
};

// 计算全局偏移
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

// 删除反馈
const removeFeedback = (id, type) => {
  if (feedbackData.value[type]) {
    feedbackData.value[type] = feedbackData.value[type].filter(
      (item) => item.id !== id
    );
  }

  if (currentSessionFeedback.value[type]) {
    currentSessionFeedback.value[type] = currentSessionFeedback.value[
      type
    ].filter((item) => item.id !== id);
  }

  // 从高亮数组中移除
  contentHighlights.value = contentHighlights.value.filter(
    (hl) => hl.id !== id
  );
  recommendedHighlights.value = recommendedHighlights.value.filter(
    (hl) => hl.id !== id
  );

  highlightedContent.value = renderHighlightedText();
  highlightedRecommended.value = renderHighlightedRecommended();

  ElMessage.success("反馈已删除");
  saveHighlightsToLocalStorage();
};

// 新一轮对话
const newChat = () => {
  feedbackHistory.value = [];
  localStorage.removeItem("originalUserTask");
  localStorage.removeItem("submitted");
  localStorage.removeItem("chatHistory");
  localStorage.removeItem("chatId");
  localStorage.removeItem("contentHighlights");
  localStorage.removeItem("recommendedHighlights");
  localStorage.removeItem("feedbackData");
  localStorage.removeItem("suggestHistory");
  // 清除历史缓存
  localStorage.removeItem("chatHistoryData");
  // 清空右侧面板相关数据
  localStorage.removeItem("recommendedContent");
  localStorage.removeItem("showRecommendedDialog");
  localStorage.removeItem("PromptContent");
  history.value = [];
  Content.value = "";
  ChatId.value = "";
  askText.value = "";
  askText2.value = "";
  originalUserTask.value = "";
  submitted.value = false;
  contentHighlights.value = [];
  recommendedHighlights.value = [];
  highlightedContent.value = "";
  highlightedRecommended.value = "";
  recommendedContent.value = "";
  showRecommendedDialog.value = false; // 关闭右侧面板
  feedbackData.value = { agree: [], disagree: [], feedback: [] }; // 修改：使用完整结构
  currentSessionFeedback.value = { agree: [], disagree: [], feedback: [] };
  suggestHistory.value = [];
  window.location.reload();
};

const handleStreaming = async () => {
  isLoading.value = true;
  isThinking.value = true;

  // 重置打字机状态
  thinkContent.value = "";
  currentTypingIndex.value = 0;
  currentTypingChunk.value = "";
  pendingChunks.value = [];
  isTyping.value = false;
  if (typingInterval) {
    clearInterval(typingInterval);
    typingInterval = null;
  }
  // 每次开始流式处理时，先清空推荐内容
  recommendedContent.value = "";
  highlightedRecommended.value = "";
  showRecommendedDialog.value = false;
  const token = encodeURIComponent(access_token.value);
  const sseUrl = `/api/v1/chat/${ChatId.value}/message/stream?app_id=${app_id.value}&data_id=${data_id.value}&token=${token}`;
  const eventSourceInitDict = { withCredentials: true };

  let rawBuffer = "";
  let isInThinkSection = false;
  let thinkSectionStarted = false;
  let thinkCompleted = false;
  let mainContentStarted = false;
  let inRecommendedSection = false;

  // 清空内容
  Content.value = "";
  highlightedContent.value = "";
  recommendedContent.value = "";
  highlightedRecommended.value = "";

  return new Promise((resolve, reject) => {
    let eventSource;
    let timeoutId;

    const cleanup = () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (eventSource && eventSource.readyState !== EventSource.CLOSED) {
        eventSource.close();
      }
      if (typingInterval) {
        clearInterval(typingInterval);
        typingInterval = null;
      }
    };

    // 创建SSE连接
    eventSource = new EventSource(sseUrl, eventSourceInitDict);

    eventSource.onopen = () => {
      timeoutId = setTimeout(() => {
        cleanup();
        isLoading.value = false;
        isThinking.value = false;
        ElMessage.warning("请求超时，请稍后重试");
        reject(new Error("SSE连接超时"));
      }, 600000);
    };

    eventSource.onmessage = (event) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          cleanup();
          isLoading.value = false;
          isThinking.value = false;
          ElMessage.warning("请求超时，请稍后重试");
          reject(new Error("SSE连接超时"));
        }, 600000);
      }

      if (event.data === "[DONE]") {
        cleanup();
        isLoading.value = false;
        isThinking.value = false;

        // 等待打字机完成
        const checkTypingComplete = () => {
          if (!isTyping.value) {
            // 最终内容处理
            processFinalContent();

            resolve(Content.value);
          } else {
            setTimeout(checkTypingComplete, 100);
          }
        };

        checkTypingComplete();
        localStorage.setItem("PromptContent", Content.value);
        return;
      }

      try {
        const jsonData = JSON.parse(event.data);
        const contentChunk = jsonData.chunk?.choices?.[0]?.delta?.content || "";
        if (jsonData.chunk && jsonData.chunk.id && !streamId.value) {
          streamId.value = jsonData.chunk.id;
        }
        if (contentChunk) {
          rawBuffer += contentChunk;

          // 检测think部分开始
          if (!isInThinkSection && rawBuffer.includes(thinkStartMarker)) {
            isInThinkSection = true;
            thinkSectionStarted = true;
            thinkContent.value = "";
            isThinking.value = true;
          }

          if (isInThinkSection) {
            // 检测think部分结束
            if (rawBuffer.includes(thinkEndMarker)) {
              isInThinkSection = false;
              thinkCompleted = true;
              mainContentStarted = true;

              // 提取think内容
              const thinkStartIdx = rawBuffer.indexOf(thinkStartMarker);
              const thinkEndIdx = rawBuffer.indexOf(thinkEndMarker);

              if (thinkStartIdx !== -1 && thinkEndIdx !== -1) {
                const extractedThinkContent = rawBuffer
                  .substring(
                    thinkStartIdx + thinkStartMarker.length,
                    thinkEndIdx
                  )
                  .trim();

                // 使用分段打字机显示think内容
                if (extractedThinkContent) {
                  startSegmentedTyping(extractedThinkContent);
                }

                // 处理think之后的内容
                const remainingAfterThink = rawBuffer.substring(
                  thinkEndIdx + thinkEndMarker.length
                );

                if (remainingAfterThink) {
                  // 处理主内容
                  processMainContent(remainingAfterThink);
                }
              }
            } else if (thinkSectionStarted) {
              // 如果还在think部分，提取think内容进行显示
              const thinkStartIdx = rawBuffer.indexOf(thinkStartMarker);
              if (thinkStartIdx !== -1) {
                const currentThinkContent = rawBuffer
                  .substring(thinkStartIdx + thinkStartMarker.length)
                  .trim();

                // 如果还没有开始打字，或者有新的内容，更新打字机
                if (currentThinkContent) {
                  startSegmentedTyping(currentThinkContent);
                }
              }
            }
          } else if (mainContentStarted) {
            // 不在think部分且主内容已开始，直接处理主内容
            processMainContent(rawBuffer);
          }
        }
      } catch (e) {
        console.error("SSE解析错误：", e, event.data);
      }
    };

    // 处理主内容的函数（移除 required_fields 并分离 recommended）
    const processMainContent = (content) => {
      let mainContent = content;

      // 移除 required_fields 部分
      const requiredStart = mainContent.indexOf("[[ ## required_fields ## ]]");
      if (requiredStart !== -1) {
        const requiredEnd = mainContent.indexOf("[[", requiredStart + 1);
        if (requiredEnd !== -1) {
          mainContent =
            mainContent.substring(0, requiredStart) +
            mainContent.substring(requiredEnd);
        } else {
          mainContent = mainContent.substring(0, requiredStart);
        }
      }

      // 分离 recommended 内容
      const recommendedMarker = "[[ ## recommended ## ]]";
      const recommendedStart = mainContent.indexOf(recommendedMarker);

      if (recommendedStart !== -1 && !inRecommendedSection) {
        // 第一次检测到推荐内容标记
        inRecommendedSection = true;

        // 分离主内容和推荐内容
        const beforeRecommended = mainContent.substring(0, recommendedStart);
        let afterRecommended = mainContent.substring(
          recommendedStart + recommendedMarker.length
        );

        // 移除推荐内容中的 completed 标记
        const recommendedCompletedIndex = afterRecommended.indexOf(
          "[[ ## completed ## ]]"
        );
        if (recommendedCompletedIndex !== -1) {
          afterRecommended = afterRecommended.substring(
            0,
            recommendedCompletedIndex
          );
        }

        // 更新主内容
        Content.value = beforeRecommended.trim();
        highlightedContent.value = renderHighlightedText();

        // 开始流式输出推荐内容到右侧面板
        if (afterRecommended.trim()) {
          recommendedContent.value = afterRecommended;
          highlightedRecommended.value = renderHighlightedRecommended();
          showRecommendedDialog.value = true;
        }
      } else if (inRecommendedSection) {
        // 已经在推荐内容部分，只更新推荐内容
        const recommendedMarkerIndex = mainContent.indexOf(recommendedMarker);
        if (recommendedMarkerIndex !== -1) {
          let recommendedPart = mainContent.substring(
            recommendedMarkerIndex + recommendedMarker.length
          );

          // 移除推荐内容中的 completed 标记
          const completedIndex = recommendedPart.indexOf(
            "[[ ## completed ## ]]"
          );
          if (completedIndex !== -1) {
            recommendedPart = recommendedPart.substring(0, completedIndex);
          }

          recommendedContent.value = recommendedPart;
          highlightedRecommended.value = renderHighlightedRecommended();
          saveHistoryToLocalStorage();
        }
      } else {
        // 还没有推荐内容，直接更新主内容
        Content.value = mainContent;
        highlightedContent.value = renderHighlightedText();
      }
    };

    // 最终内容处理函数
    const processFinalContent = () => {
      let finalMainContent = rawBuffer;

      // 清理 think 部分
      const thinkStartIdx = finalMainContent.indexOf(thinkStartMarker);
      const thinkEndIdx = finalMainContent.indexOf(thinkEndMarker);
      if (thinkStartIdx !== -1 && thinkEndIdx !== -1) {
        finalMainContent =
          finalMainContent.substring(0, thinkStartIdx) +
          finalMainContent.substring(thinkEndIdx + thinkEndMarker.length);
      }

      // 清理 required_fields
      const requiredStart = finalMainContent.indexOf(
        "[[ ## required_fields ## ]]"
      );
      if (requiredStart !== -1) {
        const requiredEnd = finalMainContent.indexOf("[[", requiredStart + 1);
        if (requiredEnd !== -1) {
          finalMainContent =
            finalMainContent.substring(0, requiredStart) +
            finalMainContent.substring(requiredEnd);
        } else {
          finalMainContent = finalMainContent.substring(0, requiredStart);
        }
      }

      // 清理 completed 标记
      const completedIndex = finalMainContent.indexOf("[[ ## completed ## ]]");
      if (completedIndex !== -1) {
        finalMainContent = finalMainContent.substring(0, completedIndex);
      }

      // 分离推荐内容
      const recommendedMarker = "[[ ## recommended ## ]]";
      const recommendedStart = finalMainContent.indexOf(recommendedMarker);

      if (recommendedStart !== -1) {
        // 分离主内容和推荐内容
        const beforeRecommended = finalMainContent.substring(
          0,
          recommendedStart
        );
        let afterRecommended = finalMainContent.substring(
          recommendedStart + recommendedMarker.length
        );

        // 在推荐内容中也移除 completed 标记
        const recommendedCompletedIndex = afterRecommended.indexOf(
          "[[ ## completed ## ]]"
        );
        if (recommendedCompletedIndex !== -1) {
          afterRecommended = afterRecommended.substring(
            0,
            recommendedCompletedIndex
          );
        }

        // 更新主内容
        Content.value = beforeRecommended.trim();
        highlightedContent.value = renderHighlightedText();

        // 更新推荐内容
        if (afterRecommended.trim()) {
          recommendedContent.value = afterRecommended;
          highlightedRecommended.value = renderHighlightedRecommended();
          showRecommendedDialog.value = true;
        } else {
          showRecommendedDialog.value = false;
        }
      } else {
        // 没有推荐内容，直接更新主内容
        Content.value = finalMainContent.trim();
        highlightedContent.value = renderHighlightedText();
      }
    };
    saveHighlightsToLocalStorage();
    eventSource.onerror = (error) => {
      cleanup();
      isLoading.value = false;
      isThinking.value = false;
      ElMessage.error("连接错误，请稍后重试");
      reject(error);
    };
  });
};

// 修改思考内容显示部分，添加打字机光标
const thinkContentWithCursor = computed(() => {
  if (isThinking.value && thinkContent.value) {
    return thinkContent.value + '<span class="typing-cursor">|</span>';
  }
  return thinkContent.value;
});

// 右侧面板互斥逻辑
const toggleRecommendedDialog = () => {
  showRecommendedDialog.value = !showRecommendedDialog.value;
  if (showRecommendedDialog.value) {
    showLeftSidebar.value = false;
  }
  saveHighlightsToLocalStorage();
};

const closeRecommendedDialog = () => {
  showRecommendedDialog.value = false;
  saveHighlightsToLocalStorage();
};

// 互斥watch（确保一致性）
watch(showLeftSidebar, (newVal) => {
  if (newVal) {
    showRecommendedDialog.value = false;
  }
});

watch(showRecommendedDialog, (newVal) => {
  if (newVal) {
    showLeftSidebar.value = false;
  }
  // 状态变化时自动保存
  saveHighlightsToLocalStorage();
});

// 一个监听器，确保在思考内容变化时自动滚动
watch(thinkContent, () => {
  nextTick(() => {
    if (thinkContentRef.value && isThinking.value) {
      const thinkContainer = thinkContentRef.value.closest(".think-content");
      if (thinkContainer) {
        thinkContainer.scrollTop = thinkContainer.scrollHeight;
      }
    }
  });
});

// 监听推荐内容变化，自动保存
watch(recommendedContent, (newVal) => {
  if (newVal) {
    highlightedRecommended.value = renderHighlightedRecommended();
    // 内容变化时自动保存
    saveHighlightsToLocalStorage();
  }
});

// 监听 submitted 变化，自动保存到本地存储
watch(submitted, (newVal) => {
  localStorage.setItem("submitted", JSON.stringify(newVal));
});

// 监听 originalUserTask 变化，自动保存到本地存储
watch(originalUserTask, (newVal) => {
  localStorage.setItem("originalUserTask", newVal || ""); // 支持空值
});

// 用于展示截断的内容
const truncatedOriginalUserTask = computed(() => {
  if (!originalUserTask.value) return "";
  return originalUserTask.value.length > 50
    ? originalUserTask.value.substring(0, 50) + "..."
    : originalUserTask.value;
});

// 计算第一个按钮是否激活（有输入内容）
const isFirstButtonActive = computed(() => {
  return askText.value.trim() !== "";
});

// 计算第二个按钮是否激活（有输入内容或反馈数据）
const isSecondButtonActive = computed(() => {
  return (
    askText2.value.trim() !== "" ||
    feedbackData.value.agree.length > 0 ||
    feedbackData.value.disagree.length > 0 ||
    feedbackData.value.feedback.length > 0
  );
});
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  background: linear-gradient(135deg, #1a2a6c, #b21f1f, #fdbb2d);
  display: flex;
  justify-content: center;
  align-items: center;
  /* 全局隐藏滚动条 */
  -ms-overflow-style: none;
  /* IE and Edge */
  scrollbar-width: none;
  /* Firefox */
}

body::-webkit-scrollbar {
  display: none;
  /* Chrome, Safari */
}

p {
  margin: 0;
  color: #333333;
}

.container {
  display: block;
  width: 100vw;
  position: relative;
  transition: all 0.3s ease;
  /* 容器隐藏滚动条 */
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.container::-webkit-scrollbar {
  display: none;
}

/* 输入区域样式 */
.input-section {
  position: fixed;
  bottom: 0;
  left: calc(50vw + 70px);
  transform: translateX(-50%);
  width: 100%;
  z-index: 100;
  padding: 10px 0 5px 0;
  background: black;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.input-section::before {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 150px;
  background: linear-gradient(to top, 
    rgba(0, 0, 0, 0.95) 0%,
    rgba(0, 0, 0, 0.7) 40%,
    transparent 100%
  );
  pointer-events: none;
  z-index: -1;
}

.input-section::-webkit-scrollbar {
  display: none;
}

.input-section.with-sidebar {
  /* 面板打开时，居中于中间部分 */
  left: calc(120px + (50vw - 50px) / 2);
  max-width: calc(50vw - 100px);
  /* 匹配中间栏宽度 */
}

.input-section.with-left-sidebar {
  /* 左侧展开时，调整left偏移 */
  left: calc(80px + 50vw);
  /* 假设展开250px，收缩100px，平均125px */
  max-width: calc(100vw - 500px);
  transform: translateX(-50%);
}

.input-section.with-left-sidebar.with-sidebar {
  /* 左侧+右侧同时时，进一步调整 */
  left: calc(100px + (50vw - 50px) / 2 + 25px);
  max-width: calc(50vw - 300px);
  transform: translateX(-50%);
}

.input-section.centered {
  top: 50%;
  bottom: auto;
  left: calc(50vw + 50px);
  transform: translate(-50%, -50%);
}

.input-section.centered.with-sidebar {
  left: calc(100px + (50vw - 50px) / 2);
  transform: translate(-50%, -50%);
}

.input-section.centered.with-left-sidebar {
  left: calc(125px + 50vw);
  transform: translate(-50%, -50%);
}

.input-container {
  width: 100% !important;
  max-width: 1160px !important;
  background-color: #1c1c1e;
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  margin: 0 auto 20px auto !important;
  /* 隐藏滚动条 */
  -ms-overflow-style: none;
  scrollbar-width: none;
  max-width: 1230px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  transition: all 0.2s ease;
  height: auto !important;
  min-height: 56px;
  max-height: 104px;
}

.input-container::-webkit-scrollbar {
  display: none;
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
  /* 隐藏滚动条 */
  -ms-overflow-style: none;
  scrollbar-width: none;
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
  color: #999;
  resize: none;
  font-family: inherit;
  padding: 12px 50px 8px 12px !important;
  border-radius: 4px;
  overflow-y: auto;
  /* 隐藏滚动条 */
  -ms-overflow-style: none;
  scrollbar-width: none;
  box-sizing: border-box;
  background: transparent;
  min-height: 24px !important;
}

.main-input::-webkit-scrollbar {
  display: none;
}

.main-input::placeholder {
  color: #999;
  font-size: 16px;
}

.send-button {
  position: absolute;
  bottom: 10px;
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

/* 激活状态的按钮样式（与hover状态相同） */
.send-button.active {
  opacity: 1;
  transform: scale(0.95);
}

.send-button:hover {
  opacity: 1;
  transform: scale(0.95);
}

.submit-btn {
  padding: 8px 16px;
  background-color: #4285f4;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.submit-btn:hover {
  background-color: #3367d6;
}

.input-hint {
  color: #888;
  font-size: 13px;
}

/* 移除旧的输入框样式 */
.askInput,
.askInput2 {
  display: none;
}

/* 过渡动画 */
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

.main-content.with-sidebar .promptContent {
  max-width: calc(50vw - 120px);
  width: 100%;
  height: calc(100vh - 280px);
}

/* 左侧侧边栏动态宽度 */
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
  /* 平滑展开动画 */
  cursor: pointer;
  /* 默认可点击 */
  /* 隐藏滚动条 */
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
.user-avatar {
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
.user-avatar:hover {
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
}

.avatar-circle:hover {
  background-color: #5a5a5a;
  transform: scale(1.05);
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

.sidebar.expanded .user-avatar .avatar-circle {
  width: 40px;
  height: 40px;
}

.content-footer {
  padding: 5px 0;
  z-index: 10;
  margin-top: -1%;
}

.copy-button {
  background-color: rgba(255, 255, 255, 0.9);
  border: none;
  color: #666;
  transition: all 0.2s ease;
}

.copy-button :deep(.el-icon) {
  font-size: 20px;
  width: 16px;
  height: 16px;
}

.copy-button:hover {
  background-color: #dbdbdb;
  color: black;
  transform: translateY(-1px);
}

/* 高亮样式 */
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

.action-buttons {
  position: fixed;
  z-index: 1000;
  background: white;
  padding: 8px;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
}

/* 反馈输入框样式 */
.feedback-input-box {
  background: white;
  border: none;
  border-radius: 16px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  animation: fadeInUp 0.3s ease;
  width: 20%;
  padding: 8px;
  display: flex;
  flex-direction: column;
  /* 隐藏滚动条 */
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.feedback-input-box::-webkit-scrollbar {
  display: none;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.feedback-textarea {
  flex: 1;
  margin-bottom: 4px;
  /* textarea 和 footer 间最小间距 */
}

.feedback-textarea :deep(.el-textarea__inner) {
  resize: none;
  font-size: 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  padding: 8px;
  /* 减少 padding 以紧凑高度 */
  background: rgba(255, 255, 255, 0.8);
  min-height: 80px;
  /* 确保最小高度，但自适应 rows=3 */
  /* 隐藏滚动条 */
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.feedback-textarea :deep(.el-textarea__inner::-webkit-scrollbar) {
  display: none;
}

.input-box-footer {
  display: flex;
  justify-content: flex-end;
  margin: 0;
  /* 无额外 margin */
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

.feedback-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  /* 隐藏滚动条 */
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.feedback-container::-webkit-scrollbar {
  display: none;
}

.feedback-section {
  border: 1px solid rgba(48, 54, 61, 1);
  border-radius: 8px;
  padding: 15px;
  background-color: #161b22;
  /* 隐藏滚动条 */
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
}

.feedback-content span {
  font-weight: 500;
  color: rgba(201,209,217,1);
}

.feedback-reason {
  font-size: 0.9rem;
  color: rgba(139, 148, 158, 1);
  margin-top: 5px;
  padding-left: 10px;
  border-left: 2px solid rgba(48, 54, 61, 1);
}

.empty-tip {
  color: rgba(139, 148, 158, 1);
  font-size: 0.95rem;
  text-align: center;
  padding: 10px;
  font-style: italic;
}

/* 添加加载动画样式 */
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
  border-radius: 8px;
}

.loading-spinner {
  text-align: center;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 5px solid #f3f3f3;
  border-top: 5px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 15px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

.loading-spinner p {
  color: #666;
  font-size: 16px;
}

.toggle-recommended-btn {
  position: fixed;
  top: 140px;
  right: calc(17vw);
  width: 10px;
  height: 10px;
  border-radius: 5%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 99;
  transition: all 0.3s;
  border: 1px dashed #000000;
  width: 100px;
  height: 35px;
  color: #666;
}

.toggle-recommended-btn:hover {
  background-color: white;
  /* transform: scale(1.1); */
}

/* 当有 sidebar 时，调整按钮位置以匹配缩小后的 promptContent */
.main-content.with-sidebar .toggle-recommended-btn {
  right: calc((50vw + 50px) - 20px);
}

.recommended-section {
  margin-top: 30px;
  padding: 20px;
  background: rgba(240, 249, 255, 0.8);
  border: 1px dashed #91d5ff;
  border-radius: 12px;
  position: relative;
  /* 隐藏滚动条 */
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.recommended-section::-webkit-scrollbar {
  display: none;
}

.recommended-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  font-weight: 600;
  color: #1d4ed8;
}

.recommended-title {
  font-size: 16px;
  padding-left: 8px;
  border-left: 4px solid #3b82f6;
}

/* 推荐预览样式 */
.recommended-preview {
  padding: 20px;
  line-height: 1.6;
  padding-bottom: 100px;
  overflow-y: auto;
  /* 隐藏滚动条 */
  -ms-overflow-style: none;
  scrollbar-width: none;
  background-color: black;
  color: rgb(192, 192, 192);
}

.main-content {
  margin-left: 120px;
  width: calc(100vw - 100px);
  height: 100vh; 
  overflow-y: auto; 
  padding-bottom: 180px; 
  display: block;
  transition: all 0.3s ease;
  position: relative;
  /* 隐藏滚动条 */
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.main-content::-webkit-scrollbar {
  display: none;
}

.main-content.with-left-sidebar {
  margin-left: 200px;
  width: calc(100vw - 250px);
}

.main-content.with-sidebar {
  /* 面板打开时，中间部分宽度 */
  width: calc(50vw - 50px);
}

.main-content.with-left-sidebar.with-sidebar {
  width: calc(50vw - 300px);
  /* 左侧250 + 右侧50调整 */
  margin-left: 250px;
}

/* 右侧推荐内容面板 */
.right-sidebar {
  width: 45vw;
  height: 100vh;
  position: fixed;
  right: 0;
  top: 0;
  background: black;
  border-left: 1px solid #1b1b1b;
  box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  z-index: 100;
  /* 隐藏滚动条 */
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.right-sidebar::-webkit-scrollbar {
  display: none;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: rgba(0, 0, 0, 1);
}

.sidebar-header h3 {
  margin: 0;
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
}

.close-btn {
  font-size: 18px;
  color: #666;
}

.close-btn:hover {
  color: #333;
}

.recommended-preview::-webkit-scrollbar {
  display: none;
  /* 隐藏滚动条 */
}

/* 确保推荐内容中的所有文本都能正常换行 */
.recommended-preview :deep(*) {
  word-wrap: break-word;
  word-break: word-break;
  white-space: normal;
  overflow-wrap: break-word;
}

/* 特别处理代码块和预格式化文本 */
.recommended-preview :deep(pre),
.recommended-preview :deep(code) {
  white-space: pre-wrap;
  word-wrap: break-word;
  word-break: break-all;
}

/* 确保表格也能自动换行 */
.recommended-preview :deep(table) {
  table-layout: fixed;
  width: 100%;
  word-wrap: break-word;
}

.recommended-preview :deep(td),
.recommended-preview :deep(th) {
  word-wrap: break-word;
  word-break: word-break;
}

.thinking-indicator {
  text-align: center;
  padding: 20px;
  color: #666;
  font-size: 16px;
}

.thinking-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.dot {
  animation: dotPulse 1.5s infinite;
}

.dot:nth-child(2) {
  animation-delay: 0.2s;
}

.dot:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes dotPulse {
  0%,
  100% {
    opacity: 0.2;
  }

  50% {
    opacity: 1;
  }
}

.think-content {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-left: 4px solid #4a6cf7;
  padding: 12px 16px;
  margin: 15px auto;
  border-radius: 8px;
  font-style: normal;
  color: #2d3748;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  max-height: 3.2em;
  /* 大约两行的高度 */
  overflow-y: auto;
  position: relative;
  width: 80%;
  transition: all 0.3s ease;

  /* 隐藏滚动条 */
  -ms-overflow-style: none;
  /* IE and Edge */
  scrollbar-width: none;
  /* Firefox */
}

.think-content::-webkit-scrollbar {
  display: none;
  /* Chrome, Safari, Opera */
}

.think-text {
  position: relative;
  line-height: 1.5;
  min-height: 1.5em;
  font-size: 14px;
  font-family: "Monaco", "Menlo", "Ubuntu Mono", monospace;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.typing-cursor {
  animation: blink 1s infinite;
  color: #4a6cf7;
  font-weight: bold;
  margin-left: 2px;
}

/* 打字机效果的基础样式 */
.think-text::after {
  content: "";
  position: absolute;
  right: -8px;
  top: 0;
  height: 100%;
  width: 2px;
  background-color: #4a6cf7;
  animation: typingPulse 1.2s infinite;
}

@keyframes typingPulse {
  0%,
  100% {
    opacity: 0;
  }

  50% {
    opacity: 1;
  }
}

@keyframes blink {
  0%,
  50% {
    opacity: 1;
  }

  51%,
  100% {
    opacity: 0;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .container {
    width: 100vw;
  }

  .thinking-indicator {
    padding: 15px;
    font-size: 14px;
  }

  .chat-list-container {
    max-height: calc(100vh - 250px);
  }

  .chat-title {
    max-width: 120px;
  }

  .think-content {
    width: 95%;
    max-height: 3.5em;
    /* 移动端稍微增加高度 */
    padding: 10px 12px;
    margin: 10px auto;
  }

  .sidebar {
    width: 60px;
    padding: 15px 0;
  }

  .sidebar.expanded {
    width: 200px;
    /* 移动端展开稍窄 */
  }

  .main-content {
    margin-left: 60px !important;
    width: calc(100vw - 60px) !important;
  }

  .main-content.with-left-sidebar {
    margin-left: 200px !important;
    width: calc(100vw - 200px) !important;
  }

  .main-content.with-sidebar {
    width: calc(100vw - 60px) !important;
  }

  .input-section {
    left: calc(50vw + 30px) !important;
    width: 95%;
    padding: 10px;
  }

  .input-section.with-sidebar {
    left: calc(50vw + 30px) !important;
    width: 95%;
  }

  .promptContent {
    width: 95%;
    max-width: none;
    /* 移动端忽略 max-width */
    padding-bottom: 20px;
    /* 保持一致 */
    height: calc(100vh - 320px);
    /* 移动端输入区域稍高，调整高度 */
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

  .main-content.with-left-sidebar .send-button {
    right: 12px;
    bottom: 14px;
  }

  .main-content.with-sidebar .send-button {
    right: 10px;
  }

  .main-content.with-left-sidebar.with-sidebar .send-button {
    right: 8px;
    bottom: 16px;
  }

  .main-input {
    padding-right: 45px;
  }

  .main-input::-webkit-scrollbar {
    display: none;
    /* Chrome, Safari, Edge */
  }

  .right-sidebar {
    width: 100vw !important;
    left: 0 !important;
    right: auto !important;
  }

  .toggle-recommended-btn {
    top: 60px;
    right: 20px;
    /* 固定右边距，确保不溢出 */
    width: 36px;
    height: 36px;
  }

  .main-content.with-sidebar .toggle-recommended-btn {
    right: 20px;
  }

  .content-footer {
    right: 10px;
    bottom: -5px;
  }

  .copy-button {
    font-size: 12px;
    padding: 6px 12px;
  }

  .feedback-input-box {
    max-width: 90vw !important;
    padding: 8px;
    /* 保持最小 padding */
  }

  .feedback-textarea :deep(.el-textarea__inner) {
    padding: 6px;
    /* 移动端进一步减少 padding */
  }

  .sidebar-toggle-hint {
    display: none;
    /* 移动端隐藏hover提示 */
  }

  .input-section.with-left-sidebar {
    /* 移动端简化：右移补偿减半（空间小），left + 40px（(200-60)/2 ≈70/2=35≈40） */
    left: calc(50vw + 90px);
    /* 原30px +40px=70? 调整为90以匹配 */
    max-width: calc(100vw - 120px);
    /* 留展开宽200px边距 */
    transform: translateX(-50%);
  }

  .input-section.with-left-sidebar.with-sidebar {
    left: calc(60px + (50vw - 30px) / 2 + 20px);
    /* 净调整 */
    max-width: calc(50vw - 220px);
    transform: translateX(-50%);
  }

  .input-section.centered.with-left-sidebar {
    left: calc(50vw + 90px);
    transform: translate(-50%, -50%);
  }
}

.history-container {
  max-height: 60vh;
  overflow-y: auto;
  padding: 20px;
}

.session-header {
  margin-bottom: 15px;
}

.session-header h4 {
  margin: 0 0 10px 0;
  color: #409eff;
}

.session-output {
  margin: 5px 0;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 14px;
  color: #606266;
}

.messages-section h5 {
  margin: 15px 0 10px 0;
  color: #909399;
  font-size: 16px;
}

.history-content {
  margin-top: 10px;
}

.history-content h6 {
  margin-bottom: 8px;
  color: #67c23a;
  font-size: 14px;
}

.history-content p {
  white-space: pre-wrap;
  line-height: 1.6;
  color: #303133;
  margin: 0;
}

.empty-tip {
  text-align: center;
  color: #a6a9ad;
  font-style: italic;
  padding: 20px;
}

.el-timeline {
  padding: 0;
}

.dialog-footer {
  text-align: right;
}

/* 卡片样式 */
.task-card-container {
  overflow-y: visible;
  padding-bottom: 0px;
}

.task-card-wrapper {
  width: 80%;
  max-width: 1160px;
  margin: 2% auto;
  transition: all 0.3s ease;
}

.main-content.with-sidebar .task-card-wrapper {
  max-width: calc(50vw - 100px);
  width: 100%;
}

.task-card {
  background: #0d1117;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
  overflow: hidden;
  border: 1px solid rgba(48, 54, 61, 1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.task-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: #0d1117;
  border-bottom: 1px solid rgba(33, 38, 45, 1);
  font-weight: 600;
  font-size: 16px;
  color: rgba(201, 209, 217, 1);
  background-color: #161b22;
}

.task-title {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding-right: 20px;
  cursor: pointer;
  font-size: 13px;
}

.header-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.copy-btn,
.view-recommend-btn {
  font-size: 13px;
  padding: 6px 12px;
  height: 32px;
}

.copy-btn {
  background: #21262d;
  border: 1px solid rgba(48, 54, 61, 1);
}

.view-recommend-btn {
  background: #21262d;
  border: 1px solid rgba(48, 54, 61, 1);
}

/* 卡片内容区 */
.task-card-content {
  padding: 24px;
  line-height: 1.8;
  -ms-overflow-style: none;
  scrollbar-width: none;
  position: relative;
  color: rgba(201, 209, 217, 1);
  font-size: 14px;
}

.task-card-content::-webkit-scrollbar {
  display: none;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .task-card-wrapper {
    width: 95%;
    margin: 15px auto;
  }

  .task-card-header {
    padding: 12px 16px;
    font-size: 15px;
  }

  .task-title {
    font-size: 14px;
    padding-right: 10px;
  }

  .header-actions {
    gap: 6px;
  }

  .copy-btn,
  .view-recommend-btn {
    font-size: 12px;
    padding: 5px 10px;
    height: 30px;
  }

  .task-card-content {
    padding: 16px;
    max-height: calc(100vh - 420px);
  }
}
</style>
