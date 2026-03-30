<template>
  <view class="profile-detail-page">
    <view class="profile-detail-container">
      <!-- 头部区域 -->
      <view class="profile-header">
        <view class="header-left">
          <view class="back-button" @click="goBack">
            <text class="back-arrow">←</text>
          </view>
        </view>
        <view class="header-center">
          <text class="profile-title">个人资料</text>
        </view>
        <view class="header-right"></view>
      </view>

      <!-- 个人信息表单 -->
      <view class="profile-form">
        <view class="form-group">
          <text class="form-label">用户名</text>
          <input
            class="form-input"
            type="text"
            v-model="userInfo.username"
            placeholder="请输入用户名"
            placeholder-class="placeholder"
          />
        </view>

        <view class="form-group">
          <text class="form-label">邮箱</text>
          <input
            class="form-input"
            type="email"
            v-model="userInfo.email"
            placeholder="请输入邮箱"
            placeholder-class="placeholder"
          />
        </view>

        <view class="form-group">
          <text class="form-label">手机号</text>
          <input
            class="form-input"
            type="tel"
            v-model="userInfo.phone"
            placeholder="请输入手机号"
            placeholder-class="placeholder"
          />
        </view>

        <view class="form-group">
          <text class="form-label">地址</text>
          <input
            class="form-input"
            type="text"
            v-model="userInfo.address"
            placeholder="请输入地址"
            placeholder-class="placeholder"
          />
        </view>

        <!-- 保存按钮 -->
        <button class="save-btn" @click="handleSave" :loading="isLoading">
          {{ isLoading ? '保存中...' : '保存' }}
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '@/utils/api'

const userInfo = ref({
  username: '',
  email: '',
  phone: '',
  address: ''
})

const isLoading = ref(false)

onMounted(async () => {
  try {
    const res = await api.user.info()
    if (res.data.user) {
      userInfo.value = res.data.user
    } else if (res.data) {
      userInfo.value = res.data
    }
  } catch (error) {
    console.error('获取用户信息失败', error)
  }
})

const goBack = () => {
  uni.navigateBack()
}

const handleSave = async () => {
  isLoading.value = true
  
  try {
    await api.user.update(userInfo.value)
    isLoading.value = false
    uni.showToast({
      title: '保存成功',
      icon: 'success'
    })
  } catch (error) {
    isLoading.value = false
    console.error('保存失败', error)
  }
}
</script>

<style lang="scss" scoped>
.profile-detail-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  padding: 40rpx;
}

.profile-detail-container {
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

.profile-header {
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

.profile-title {
  font-size: 48rpx;
  font-weight: 700;
  color: #333333;
}

.profile-form {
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

.save-btn {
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
