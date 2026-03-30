<template>
  <view class="register-page">
    <view class="register-container">
      <view class="logo">
        <text class="logo-title">欢迎注册</text>
        <text class="logo-subtitle">创建您的新账号</text>
      </view>

      <form class="register-form" @submit.prevent="handleRegister">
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

        <view class="form-group">
          <text class="form-label">确认密码</text>
          <input
            class="form-input"
            type="password"
            v-model="formData.confirmPassword"
            placeholder="请再次输入密码"
            placeholder-class="placeholder"
          />
        </view>

        <view class="form-actions">
          <view class="agreement">
            <checkbox-group @change="handleAgreementChange">
              <label class="checkbox-label">
                <checkbox :checked="formData.agreement" color="#667eea" />
                <text class="checkbox-text">我已阅读并同意</text>
                <text class="agreement-link" @click="handleAgreement">用户协议</text>
              </label>
            </checkbox-group>
          </view>
        </view>

        <button class="register-btn" form-type="submit" :loading="isLoading">
          {{ isLoading ? '注册中...' : '注册' }}
        </button>

        <view class="login-link">
          <text class="login-text">已有账号？</text>
          <text class="login-btn-text" @click="goToLogin">立即登录</text>
        </view>
      </form>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { api } from '@/utils/api'

const formData = ref({
  username: '',
  password: '',
  confirmPassword: '',
  agreement: false
})

const isLoading = ref(false)

const handleRegister = async () => {
  const { username, password, confirmPassword, agreement } = formData.value
  
  if (!username) {
    uni.showToast({
      title: '请输入账号',
      icon: 'none'
    })
    return
  }
  
  if (!password) {
    uni.showToast({
      title: '请输入密码',
      icon: 'none'
    })
    return
  }
  
  if (password.length < 6) {
    uni.showToast({
      title: '密码长度不能少于6位',
      icon: 'none'
    })
    return
  }
  
  if (!confirmPassword) {
    uni.showToast({
      title: '请确认密码',
      icon: 'none'
    })
    return
  }
  
  if (password !== confirmPassword) {
    uni.showToast({
      title: '两次输入的密码不一致',
      icon: 'none'
    })
    return
  }
  
  if (!agreement) {
    uni.showToast({
      title: '请同意用户协议',
      icon: 'none'
    })
    return
  }
  
  isLoading.value = true
  
  try {
    await api.auth.register({
      username,
      password,
      confirmPassword
    })
    
    isLoading.value = false
    uni.showToast({
      title: '注册成功',
      icon: 'success'
    })
    
    setTimeout(() => {
      uni.navigateTo({
        url: '/pages/login/login'
      })
    }, 1500)
  } catch (error) {
    isLoading.value = false
  }
}

const handleAgreementChange = (e) => {
  formData.value.agreement = e.detail.value.length > 0
}

const handleAgreement = () => {
  uni.showToast({
    title: '用户协议',
    icon: 'none'
  })
}

const goToLogin = () => {
  uni.navigateTo({
    url: '/pages/login/login'
  })
}
</script>

<style lang="scss" scoped>
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
}

.register-container {
  width: 100%;
  max-width: 600rpx;
  background: #ffffff;
  border-radius: 32rpx;
  padding: 60rpx 40rpx;
  box-shadow: 0 20rpx 40rpx rgba(0, 0, 0, 0.1);
}

.logo {
  text-align: center;
  margin-bottom: 60rpx;
}

.logo-title {
  display: block;
  font-size: 48rpx;
  font-weight: 700;
  color: #333333;
  margin-bottom: 16rpx;
}

.logo-subtitle {
  display: block;
  font-size: 28rpx;
  color: #999999;
}

.register-form {
  width: 100%;
}

.form-group {
  margin-bottom: 40rpx;
}

.form-label {
  display: block;
  font-size: 28rpx;
  font-weight: 500;
  color: #333333;
  margin-bottom: 12rpx;
}

.form-input {
  width: calc(100% - 4rpx);
  height: 88rpx;
  padding: 0 32rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 16rpx;
  font-size: 30rpx;
  line-height: 88rpx;
  background-color: #ffffff;
  box-sizing: border-box;
  
  &:focus {
    border-color: #667eea;
  }
}

.placeholder {
  color: #cccccc;
}

.form-actions {
  margin-bottom: 48rpx;
}

.agreement {
  display: flex;
  align-items: center;
}

.checkbox-label {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.checkbox-text {
  font-size: 28rpx;
  color: #666666;
  margin-left: 8rpx;
}

.agreement-link {
  font-size: 28rpx;
  color: #667eea;
  margin-left: 8rpx;
}

.register-btn {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 16rpx;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 40rpx;
  
  &::after {
    border: none;
  }
  
  &:active {
    opacity: 0.9;
    transform: translateY(2rpx);
  }
}

.login-link {
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-text {
  font-size: 28rpx;
  color: #666666;
}

.login-btn-text {
  font-size: 28rpx;
  color: #667eea;
  margin-left: 8rpx;
}
</style>
