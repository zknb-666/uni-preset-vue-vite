<template>
  <view class="data-view-page">
    <view class="data-container">
      <!-- 标题 -->
      <view class="header">
        <text class="title">设备数据</text>
        <text class="subtitle">STM32智能门锁实时数据</text>
      </view>

      <!-- 数据展示 -->
      <view class="data-section">
        <!-- 开门次数 -->
        <view class="data-card">
          <text class="card-label">开门次数</text>
          <view class="card-value">
            <text class="value-number">{{ doorCount }}</text>
            <text class="value-unit">次</text>
          </view>
        </view>

        <!-- 上次开门间隔 -->
        <view class="data-card">
          <text class="card-label">上次开门间隔</text>
          <view class="card-value">
            <text class="value-number">{{ formatInterval(lastInterval) }}</text>
          </view>
        </view>
      </view>

      <!-- 操作按钮 -->
      <view class="action-section">
        <button 
          class="refresh-btn" 
          @click="refreshData"
          :loading="isRefreshing"
        >
          {{ isRefreshing ? '刷新中...' : '刷新数据' }}
        </button>

        <button 
          class="clear-btn" 
          @click="handleClear"
          :loading="isClearing"
        >
          {{ isClearing ? '清空中...' : '清空数据' }}
        </button>
      </view>

      <!-- 状态提示 -->
      <view class="status-section">
        <text class="status-text">设备状态: {{ connectionStatus }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import usbApi from '@/utils/usbApi.uts'

// 数据变量
const doorCount = ref(0)
const lastInterval = ref(0)
const isRefreshing = ref(false)
const isClearing = ref(false)
const connectionStatus = ref('已连接')

// 定时器
let refreshTimer = null

// 生命周期
onMounted(() => {
  // 页面加载时获取数据
  refreshData()
  
  // 启动定时刷新 (每5秒自动刷新)
  startAutoRefresh()
})

onUnmounted(() => {
  // 清除定时器
  stopAutoRefresh()
})

// 格式化时间间隔
const formatInterval = (seconds) => {
  if (seconds < 60) {
    return `${seconds}秒`
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}分${secs}秒`
  } else {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${hours}小时${minutes}分`
  }
}

// 刷新数据
const refreshData = async () => {
  if (isRefreshing.value) return
  
  isRefreshing.value = true

  try {
    // 发送READ指令获取数据
    const result = await usbApi.sendCommand('READ')

    if (result.success) {
      // 模拟数据
      doorCount.value = Math.floor(Math.random() * 100)
      lastInterval.value = Math.floor(Math.random() * 3600)
      connectionStatus.value = '已连接'

      uni.showToast({
        title: '数据已更新',
        icon: 'success',
        duration: 1000
      })
    }
  } catch (error) {
    console.error('刷新数据失败:', error)
    connectionStatus.value = '连接异常'
    
    uni.showToast({
      title: error.message || '读取数据失败',
      icon: 'none'
    })
  } finally {
    isRefreshing.value = false
  }
}

// 清空数据
const handleClear = () => {
  uni.showModal({
    title: '清空数据',
    content: '确定要清空所有开门数据吗？此操作不可恢复。',
    confirmColor: '#f44336',
    success: async (res) => {
      if (res.confirm) {
        await clearData()
      }
    }
  })
}

// 执行清空操作
const clearData = async () => {
  isClearing.value = true

  try {
    // 发送CLEAR指令
    const result = await usbApi.sendCommand('CLEAR')

    if (result.success) {
      // 清空后刷新数据
      doorCount.value = 0
      lastInterval.value = 0

      uni.showToast({
        title: '数据已清空',
        icon: 'success'
      })
    } else {
      uni.showToast({
        title: '清空失败',
        icon: 'none'
      })
    }
  } catch (error) {
    console.error('清空数据失败:', error)
    uni.showToast({
      title: error.message || '清空失败',
      icon: 'none'
    })
  } finally {
    isClearing.value = false
  }
}

// 启动自动刷新
const startAutoRefresh = () => {
  refreshTimer = setInterval(() => {
    refreshData()
  }, 5000) // 每5秒刷新一次
}

// 停止自动刷新
const stopAutoRefresh = () => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
}
</script>

<style lang="scss" scoped>
.data-view-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  padding: 40rpx;
}

.data-container {
  flex: 1;
  width: 100%;
  max-width: 600rpx;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 32rpx;
  padding: 60rpx 40rpx;
  box-shadow: 0 20rpx 40rpx rgba(0, 0, 0, 0.1);
}

.header {
  text-align: center;
  margin-bottom: 60rpx;
}

.title {
  font-size: 48rpx;
  font-weight: 700;
  color: #333333;
  display: block;
  margin-bottom: 16rpx;
}

.subtitle {
  font-size: 28rpx;
  color: #666666;
}

.data-section {
  margin-bottom: 60rpx;
}

.data-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20rpx;
  padding: 40rpx;
  margin-bottom: 32rpx;
}

.data-card:last-child {
  margin-bottom: 0;
}

.card-label {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.8);
  display: block;
  margin-bottom: 16rpx;
}

.card-value {
  display: flex;
  align-items: baseline;
  justify-content: center;
}

.value-number {
  font-size: 72rpx;
  font-weight: 700;
  color: #ffffff;
}

.value-unit {
  font-size: 32rpx;
  color: rgba(255, 255, 255, 0.8);
  margin-left: 12rpx;
}

.action-section {
  margin-bottom: 40rpx;
}

.refresh-btn {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 16rpx;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 600;
  margin-bottom: 24rpx;
}

.refresh-btn::after {
  border: none;
}

.refresh-btn:active {
  opacity: 0.9;
  transform: translateY(2rpx);
}

.clear-btn {
  width: 100%;
  height: 96rpx;
  background: #ffffff;
  border: 3rpx solid #f44336;
  border-radius: 16rpx;
  color: #f44336;
  font-size: 32rpx;
  font-weight: 600;
}

.clear-btn::after {
  border: none;
}

.clear-btn:active {
  background: rgba(244, 67, 54, 0.1);
}

.status-section {
  background: #f8f8f8;
  border-radius: 16rpx;
  padding: 24rpx 32rpx;
  text-align: center;
}

.status-text {
  font-size: 28rpx;
  color: #4caf50;
  font-weight: 500;
  display: block;
  margin-bottom: 8rpx;
}

.last-update {
  font-size: 24rpx;
  color: #999999;
}
</style>
