<template>
  <view class="password-settings-page">
    <view class="password-settings-container">
      <!-- 头部区域 -->
      <view class="settings-header">
        <view class="header-left">
          <view class="back-button" @click="goBack">
            <text class="back-arrow">←</text>
          </view>
        </view>
        <view class="header-center">
          <text class="settings-title">密码设置</text>
        </view>
        <view class="header-right"></view>
      </view>

      <!-- 密码设置选项 -->
      <view class="password-options">
        <view class="option-item" @click="goToUserPassword">
          <text class="option-text">用户密码设置</text>
          <text class="option-arrow">→</text>
        </view>
        <view class="option-divider"></view>
        <view class="option-item" @click="goToDevicePassword">
          <text class="option-text">设备密码设置</text>
          <text class="option-arrow">→</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
const goBack = () => {
  uni.navigateBack()
}

const goToUserPassword = () => {
  uni.navigateTo({
    url: '/pages/password-settings/user-password'
  })
}

const goToDevicePassword = () => {
  uni.navigateTo({
    url: '/pages/password-settings/device-password'
  })
}
</script>

<style lang="scss" scoped>
.password-settings-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  padding: 40rpx;
}

.password-settings-container {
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

.password-options {
  background: #f8f8f8;
  border-radius: 20rpx;
  overflow: hidden;
}

.option-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx 40rpx;
  cursor: pointer;

  &:active {
    background: rgba(102, 126, 234, 0.05);
  }
}

.option-text {
  font-size: 32rpx;
  font-weight: 500;
  color: #333333;
}

.option-arrow {
  font-size: 36rpx;
  color: #999999;
}

.option-divider {
  height: 2rpx;
  background: #e0e0e0;
  margin: 0 40rpx;
}
</style>
