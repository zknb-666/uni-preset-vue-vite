<template>
  <view class="device-verify-page">
    <view class="device-verify-container">
      <!-- 标题 -->
      <view class="verify-header">
        <text class="verify-title">请输入密码</text>
        <text class="verify-subtitle">设备：{{ deviceName }}</text>
      </view>

      <!-- 密码输入框 -->
      <view class="password-section">
        <input
          class="password-input"
          type="password"
          v-model="password"
          placeholder="请输入设备密码"
          placeholder-class="placeholder"
        />
      </view>

      <!-- 剩余次数提示 -->
      <view class="attempts-info">
        <text class="attempts-text">剩余尝试次数：{{ remainingAttempts }} 次</text>
      </view>

      <!-- 确认按钮 -->
      <button class="verify-btn" @click="handleVerify" :loading="isLoading">
        {{ isLoading ? '验证中...' : '确认' }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { api } from '@/utils/api'

const password = ref('')
const deviceName = ref('')
const deviceId = ref('')
const remainingAttempts = ref(5)
const isLoading = ref(false)

const pages = getCurrentPages()
const currentPage = pages[pages.length - 1]
if (currentPage && currentPage.options) {
  deviceName.value = currentPage.options.deviceName || '未知设备'
  deviceId.value = currentPage.options.deviceId || ''
}

const handleVerify = async () => {
  if (!password.value) {
    uni.showToast({
      title: '请输入密码',
      icon: 'none'
    })
    return
  }

  isLoading.value = true

  try {
    const res = await api.device.verify({
      deviceId: deviceId.value,
      password: password.value
    })
    
    isLoading.value = false
    
    uni.setStorageSync('matchedDeviceName', deviceName.value)
    uni.setStorageSync('matchedDeviceId', deviceId.value)
    
    uni.showToast({
      title: '验证成功',
      icon: 'success'
    })

    setTimeout(() => {
      uni.navigateTo({
        url: '/pages/index/index'
      })
    }, 1500)
  } catch (error) {
    isLoading.value = false
    remainingAttempts.value--
    
    if (remainingAttempts.value > 0) {
      uni.showModal({
        title: '密码错误',
        content: `密码错误，请重试。还剩 ${remainingAttempts.value} 次机会`,
        showCancel: false,
        confirmText: '确定'
      })
      password.value = ''
    } else {
      uni.showModal({
        title: '验证失败',
        content: '5次密码输入都不正确，请联系商家',
        showCancel: false,
        confirmText: '确定',
        success: () => {
          remainingAttempts.value = 5
          password.value = ''
          uni.navigateBack()
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.device-verify-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  padding: 40rpx;
}

.device-verify-container {
  flex: 1;
  width: 100%;
  max-width: 600rpx;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 32rpx;
  padding: 80rpx 48rpx;
  box-shadow: 0 20rpx 40rpx rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.verify-header {
  text-align: center;
  margin-bottom: 60rpx;
}

.verify-title {
  display: block;
  font-size: 48rpx;
  font-weight: 700;
  color: #333333;
  margin-bottom: 20rpx;
}

.verify-subtitle {
  display: block;
  font-size: 32rpx;
  color: #666666;
}

.password-section {
  margin-bottom: 40rpx;
}

.password-input {
  width: calc(100% - 4rpx);
  height: 100rpx;
  background: #f5f5f5;
  border: 2rpx solid #e0e0e0;
  border-radius: 16rpx;
  padding: 0 32rpx;
  font-size: 32rpx;
  color: #333333;
  box-sizing: border-box;
}

.placeholder {
  color: #999999;
  font-size: 32rpx;
}

.attempts-info {
  text-align: center;
  margin-bottom: 60rpx;
}

.attempts-text {
  font-size: 28rpx;
  color: #ff6b6b;
  font-weight: 500;
}

.verify-btn {
  width: 100%;
  height: 100rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 16rpx;
  color: #ffffff;
  font-size: 36rpx;
  font-weight: 600;
  
  &::after {
    border: none;
  }
  
  &:active {
    opacity: 0.9;
    transform: translateY(2rpx);
  }
}
</style>
