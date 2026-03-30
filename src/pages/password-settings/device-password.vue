<template>
  <view class="device-password-page">
    <view class="device-password-container">
      <!-- 头部区域 -->
      <view class="settings-header">
        <view class="header-left">
          <view class="back-button" @click="goBack">
            <text class="back-arrow">←</text>
          </view>
        </view>
        <view class="header-center">
          <text class="settings-title">设备密码设置</text>
        </view>
        <view class="header-right"></view>
      </view>

      <!-- 密码输入表单 -->
      <view class="password-form">
        <view class="form-group">
          <text class="form-label">原密码</text>
          <input
            class="form-input"
            type="password"
            v-model="oldPassword"
            placeholder="请输入原设备密码"
            placeholder-class="placeholder"
          />
        </view>

        <view class="form-group">
          <text class="form-label">新密码</text>
          <input
            class="form-input"
            type="password"
            v-model="newPassword"
            placeholder="请输入新设备密码"
            placeholder-class="placeholder"
          />
        </view>

        <view class="form-group">
          <text class="form-label">确认新密码</text>
          <input
            class="form-input"
            type="password"
            v-model="confirmPassword"
            placeholder="请确认新设备密码"
            placeholder-class="placeholder"
          />
        </view>

        <!-- 确认修改按钮 -->
        <button class="confirm-btn" @click="handleConfirm" :loading="isLoading">
          {{ isLoading ? '修改中...' : '确认修改' }}
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '@/utils/api'

const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const deviceId = ref('')
const isLoading = ref(false)

onMounted(async () => {
  try {
    const res = await api.device.matched()
    deviceId.value = res.data.deviceId
  } catch (error) {
    console.error('获取设备信息失败', error)
  }
})

const goBack = () => {
  uni.navigateBack()
}

const handleConfirm = () => {
  if (!oldPassword.value) {
    uni.showToast({ title: '请输入原密码', icon: 'none' })
    return
  }
  
  if (!newPassword.value) {
    uni.showToast({ title: '请输入新密码', icon: 'none' })
    return
  }
  
  if (newPassword.value !== confirmPassword.value) {
    uni.showToast({ title: '两次输入的密码不一致', icon: 'none' })
    return
  }
  
  uni.showModal({
    title: '确认修改',
    content: '确定要修改设备密码吗？',
    success: async (res) => {
      if (res.confirm) {
        isLoading.value = true
        try {
          await api.device.changePassword({
            deviceId: deviceId.value,
            oldPassword: oldPassword.value,
            newPassword: newPassword.value
          })
          isLoading.value = false
          uni.showToast({ title: '密码修改成功', icon: 'success' })
          oldPassword.value = ''
          newPassword.value = ''
          confirmPassword.value = ''
        } catch (error) {
          isLoading.value = false
          console.error('密码修改失败', error)
        }
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.device-password-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  padding: 40rpx;
}

.device-password-container {
  flex: 1;
  width: 100%;
  max-width: 600rpx;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 32rpx;
  padding: 60rpx 40rpx;
  box-shadow: 0 20rpx 40rpx rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
}

.settings-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 60rpx;
}

.header-left {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  z-index: 10;
}

.header-center {
  flex: 1;
  text-align: center;
}

.header-right {
  width: 60rpx;
  height: 60rpx;
}

.back-button {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(102, 126, 234, 0.1);
  cursor: pointer;

  &:active {
    background: rgba(102, 126, 234, 0.2);
    transform: scale(0.95);
  }
}

.back-arrow {
  font-size: 48rpx;
  color: #667eea;
  font-weight: 700;
}

.settings-title {
  font-size: 48rpx;
  font-weight: 700;
  color: #333333;
}

.password-form {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.form-label {
  font-size: 28rpx;
  font-weight: 500;
  color: #333333;
}

.form-input {
  width: calc(100% - 4rpx);
  height: 96rpx;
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

.confirm-btn {
  width: 100%;
  height: 100rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 16rpx;
  color: #ffffff;
  font-size: 36rpx;
  font-weight: 600;
  margin-top: 40rpx;
  
  &::after {
    border: none;
  }
  
  &:active {
    opacity: 0.9;
    transform: translateY(2rpx);
  }
}
</style>
