<template>
  <view class="device-settings-page">
    <view class="device-settings-container">
      <!-- 头部区域 -->
      <view class="settings-header">
        <view class="header-left">
          <view class="back-button" @click="goBack">
            <text class="back-arrow">←</text>
          </view>
        </view>
        <view class="header-center">
          <text class="settings-title">已配对的设备</text>
        </view>
        <view class="header-right"></view>
      </view>

      <!-- 设备信息卡片 -->
      <view class="device-card">
        <view class="device-item" @click="showRenameDialog">
          <view class="device-info">
            <text class="device-label">重命名</text>
            <text class="device-value">{{ deviceName }}</text>
          </view>
          <text class="device-arrow">→</text>
        </view>
        <view class="device-divider"></view>
        <view class="device-item" @click="handleUnpair">
          <view class="device-info">
            <text class="device-label unpair">取消配对</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '@/utils/api'

const deviceName = ref('')
const deviceId = ref('')

onMounted(async () => {
  try {
    const res = await api.device.matched()
    if (res.data.list && res.data.list.length > 0) {
      deviceName.value = res.data.list[0].name || '未配对设备'
      deviceId.value = res.data.list[0].id || ''
    } else {
      deviceName.value = '未配对设备'
      deviceId.value = ''
    }
  } catch (error) {
    console.error('获取设备信息失败', error)
    deviceName.value = '未配对设备'
    deviceId.value = ''
  }
})

const goBack = () => {
  uni.navigateBack()
}

const showRenameDialog = () => {
  uni.showModal({
    title: '重命名设备',
    editable: true,
    placeholderText: '请输入新名称',
    content: deviceName.value,
    success: async (res) => {
      if (res.confirm && res.content) {
        try {
          await api.device.rename({
            deviceId: deviceId.value,
            newName: res.content
          })
          deviceName.value = res.content
          uni.showToast({
            title: '重命名成功',
            icon: 'success'
          })
        } catch (error) {
          console.error('重命名失败', error)
        }
      }
    }
  })
}

const handleUnpair = () => {
  uni.showModal({
    title: '取消配对',
    content: '确定要取消配对吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await api.device.unpair({
            deviceId: deviceId.value
          })
          uni.showToast({
            title: '已取消配对',
            icon: 'success'
          })
          setTimeout(() => {
            uni.navigateBack()
          }, 1500)
        } catch (error) {
          console.error('取消配对失败', error)
        }
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.device-settings-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  padding: 40rpx;
}

.device-settings-container {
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

.device-card {
  background: #f8f8f8;
  border-radius: 20rpx;
  overflow: hidden;
}

.device-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx 40rpx;
  cursor: pointer;

  &:active {
    background: rgba(102, 126, 234, 0.05);
  }
}

.device-info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.device-label {
  font-size: 32rpx;
  font-weight: 500;
  color: #333333;

  &.unpair {
    color: #ff6b6b;
  }
}

.device-value {
  font-size: 28rpx;
  color: #666666;
}

.device-arrow {
  font-size: 36rpx;
  color: #999999;
}

.device-divider {
  height: 2rpx;
  background: #e0e0e0;
  margin: 0 40rpx;
}
</style>
