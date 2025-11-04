<template>
  <div class="container">
    <div class="card">
      <div class="logo"><img src="/logo.jpg" alt="" /></div>
      <h1 class="brand-name">Prompt Lab</h1>
      <p style="font-size: 12px; color: #333333">
        创意，不止想出来，还能调出来
      </p>
      <h2>登录</h2>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label>用户名</label>
          <input
            v-model="loginForm.username"
            type="text"
            required
            @keydown="handleKeyDown"
          />
        </div>
        <div class="form-group">
          <label>密码</label>
          <input
            v-model="loginForm.password"
            type="password"
            required
            @keydown="handleKeyDown"
          />
        </div>
        <button style="background-color: black" type="submit">登录</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";

const router = useRouter();
const access_token = ref("");

// 登录表单
const loginForm = ref({
  username: "",
  password: "",
});

const errorMsg = ref('');

// 登录方法
const handleLogin = async () => {
  if (!loginForm.value.username || !loginForm.value.password) {
    alert("请输入用户名和密码！");
    return;
  }
  const formData = new URLSearchParams();
  formData.append("username", loginForm.value.username);
  formData.append("password", loginForm.value.password);

  try {
    const response = await axios.post("/api/v1/login/access-token", formData, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    if (response.status === 200 && response.data.access_token) {
      access_token.value = response.data.access_token;
      localStorage.setItem("access_token", access_token.value);
      router.push("/"); // 跳转到首页
    }
  } catch (error) {
    console.error(error);
    
    if (error.response) {
      const status = error.response.status;
      const detail = error.response.data?.detail || error.response.data?.error;
      if (status === 401) {
        errorMsg.value = "用户名或密码错误！";
      } else if (status === 400 || status === 422) {
        errorMsg.value = detail || "请求参数错误！";
        console.log(errorMsg.value)
      } else if (status === 429) {
        errorMsg.value = "请求太频繁，请稍后重试！";
      } else if (status >= 500) {
        errorMsg.value = "服务器错误，请稍后重试！";
      }
    }
    ElMessage.warning(errorMsg.value);
  }
};

// Ctrl + Enter 快捷提交
const handleKeyDown = (e) => {
  if (e.ctrlKey && e.key === "Enter") {
    handleLogin();
  }
};
</script>

<style scoped>
.container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #f5f5f5;
}

/* logo */
.logo {
  z-index: 999;
}
.logo img {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  margin-bottom: 0;
}

/* 品牌名样式 */
.brand-name {
  font-size: 30px;
  font-weight: 700;
  color: #000000; /* 高级灰色 */
  margin-bottom: 0.5rem;
  letter-spacing: 1px;
  margin-top: 0;
}

.card {
  width: 320px;
  padding: 2rem;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  text-align: center;
}

h2 {
  margin-bottom: 1.5rem;
  font-weight: 500;
  color: #333;
}

.form-group {
  text-align: left;
  margin-bottom: 1rem;
}

label {
  display: block;
  margin-bottom: 0.25rem;
  font-size: 14px;
  color: #555;
}

input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  transition: border 0.2s;
}

input:focus {
  border-color: #999;
}

button {
  width: 100%;
  padding: 0.6rem;
  margin-top: 0.5rem;
  border: none;
  border-radius: 6px;
  background: #4a5568;
  color: white;
  font-size: 15px;
  cursor: pointer;
  transition: background 0.2s;
}

button:hover {
  background: #2d3748;
}
</style>
