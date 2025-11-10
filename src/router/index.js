import { createRouter,createWebHistory } from "vue-router";
import Index from '../view/index.vue'
import login from "../view/login.vue";
import Chat from "../view/chat.vue";
import Ui from "../view/ui.vue";
const routes = [
    {
        path: "/",
        name: "index",
        component: Index,
        meta: { requiresAuth: true } // 标记此路由需要认证
    },
    {
        path: "/login",
        name: "Login",
        component: login,
        meta: { requiresAuth: false } // 不需要认证
    },
    {
        path: "/chat",
        name: "Chat",
        component: Chat,
        meta: { requiresAuth: true } // 标记此路由需要认证
    },
    {
        path: "/ui",
        name: "UI",
        component: Ui,
        meta: { requiresAuth: false } // 不需要认证
    }
]
const router = createRouter({
    history: createWebHistory(), // 使用 createWebHistory
    routes,
});

// 全局错误处理
const handleApiError = (error) => {
    if (error?.response?.status === 422 || error?.response?.status === 403 || error?.response?.status === 401) { // 识别Token失效错误
        localStorage.removeItem('access_token');
        localStorage.removeItem('access_token_expiry');
        
        // 获取当前路由路径（排除登录页）
        const currentPath = router.currentRoute.value.path;
        const redirectPath = currentPath !== '/login' ? currentPath : '/';
        
        router.push({
            path: '/login',
            query: { 
                redirect: redirectPath,
                expired: "1"
            }
        });
        
        return true; // 错误已处理
    }
    return false; // 非常规错误
}

// 路由拦截器
router.beforeEach((to, from, next) => {
    const token = localStorage.getItem('access_token')
    const tokenExpiry = localStorage.getItem('access_token_expiry')
    // 检查token是否过期
    const isTokenExpired = tokenExpiry && Date.now() > parseInt(tokenExpiry)
    // 检查目标路由是否需要认证
    if (to.matched.some(record => record.meta.requiresAuth)) {
        if (!token || isTokenExpired) {
            //清除过期token
            if(isTokenExpired){
                localStorage.removeItem('access_token');
                localStorage.removeItem('access_token_expiry');
                // alert("登录状态已过期，请重新登录！")
            }
        // 没有token且访问需要认证的路由，重定向到登录页面
        next({
            path: '/login',
            query: {
                redirect: to.fullPath,
                expired: isTokenExpired ? "1" : "0" // 添加过期标记
            } // 记录要重定向的页面
        })
        } else {
            // 有token，允许访问
            next()
        }
    } else {
        // 不需要认证的路由，直接访问
        next()
    }
})

// 响应拦截器（新增） - 在API调用出使用
export const setupResponseInterceptor = (axiosInstance) => {
    axiosInstance.interceptors.response.use(
        response => response,
        error => {
            if(!handleApiError(error)){
                // 其他错误处理（可选）
                console.log("API错误",error)
            }
            return Promise.reject(error)
        }
    )
}

export default router;