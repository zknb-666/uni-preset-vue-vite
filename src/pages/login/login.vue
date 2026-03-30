<template>
  <view class="login-page">
    <view class="login-container">
      <view class="logo">
        <text class="logo-title">欢迎登录</text>
        <text class="logo-subtitle">请输入账号和密码</text>
      </view>

      <view class="login-form">
        <view class="form-group">
          <text class="form-label">账号</text>
          <input
            class="form-input"
            type="text"
            v-model="formData.username"
            placeholder="请输入账号"
            placeholder-class="placeholder"
          />
        </view>

        <view class="form-group">
          <text class="form-label">密码</text>
          <input
            class="form-input"
            type="password"
            v-model="formData.password"
            placeholder="请输入密码"
            placeholder-class="placeholder"
          />
        </view>

        <button class="login-btn" @click="handleLogin" :loading="isLoading">
          {{ isLoading ? '登录中...' : '登录' }}
        </button>

        <view class="register-link">
          <text class="register-text">还没有账号？</text>
          <text class="register-btn-text">立即注册</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
// 确保路径正确，建议加上 .js 后缀防止歧义
import localApi from '@/utils/localApi.js' 

const formData = ref({
  username: 'admin',
  password: '123'
})

const isLoading = ref(false)

onMounted(() => {
  // 页面加载时检查接口对象是否就绪
  if (!localApi || !localApi.auth) {
    console.error('❌ localApi 加载失败，请检查 @/utils/localApi.js 是否有 export default');
  } else {
    console.log('✅ localApi 已成功挂载');
  }
})

const handleLogin = async () => {
  const { username, password } = formData.value
  
  if (!username || !password) {
    uni.showToast({ title: '请输入账号密码', icon: 'none' })
    return
  }
  
  isLoading.value = true
  
  try {
    // 1. 安全校验
    if (localApi && localApi.auth) {
      // 2. 调用接口
      const res = await localApi.auth.login({ username, password })
      
      if (res.code === 200) {
        // 3. 存储数据
        uni.setStorageSync('token', res.data.token)
        uni.setStorageSync('userInfo', res.data.userInfo)
        
        uni.showToast({ title: '登录成功', icon: 'success' })
        
        // 4. 延迟跳转
        setTimeout(() => {
          // 注意：如果 device-match 是 Tabbar 页面，请改用 uni.switchTab
          uni.navigateTo({
            url: '/pages/device-match/device-match',
            fail: (err) => {
              console.error('跳转失败，请检查 pages.json 配置:', err)
              uni.showToast({ title: '目标页面不存在', icon: 'none' })
            }
          })
        }, 1000)
      } else {
        uni.showToast({ title: res.message || '登录失败', icon: 'none' })
      }
    } else {
      throw new Error('localApi 模块未定义')
    }
  } catch (error) {
    console.error('登录异常:', error)
    uni.showToast({ title: '系统错误，请检查控制台', icon: 'none' })
  } finally {
    isLoading.value = false
  }
}
</script>

<style lang="scss" scoped>
/* 样式部分保持你原来的即可，建议确保安装了 sass 插件 */
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
}

.login-container {
  width: 100%;
  background: #ffffff;
  border-radius: 32rpx;
  padding: 60rpx 40rpx;
  box-shadow: 0 20rpx 40rpx rgba(0, 0, 0, 0.1);
}

.logo {
  text-align: center;
  margin-bottom: 60rpx;
  .logo-title {
    display: block;
    font-size: 48rpx;
    font-weight: 700;
    color: #333333;
  }
  .logo-subtitle {
    display: block;
    font-size: 28rpx;
    color: #999999;
    margin-top: 10rpx;
  }
}

.form-group {
  margin-bottom: 30rpx;
  .form-label {
    display: block;
    font-size: 28rpx;
    margin-bottom: 10rpx;
    color: #666;
  }
  .form-input {
    width: 100%;
    height: 90rpx;
    border: 1rpx solid #ddd;
    border-radius: 12rpx;
    padding: 0 20rpx;
    box-sizing: border-box;
  }
}

.login-btn {
  width: 100%;
  height: 90rpx;
  background: #667eea;
  color: white;
  border-radius: 12rpx;
  margin-top: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
}

.register-link {
  margin-top: 30rpx;
  text-align: center;
  font-size: 26rpx;
  color: #999;
  .register-btn-text {
    color: #667eea;
    margin-left: 10rpx;
  }
}
</style>