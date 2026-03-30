<template>
  <view class="history-page">
    <view class="history-container">
      <!-- 头部区域 -->
      <view class="history-header">
        <view class="header-left">
          <view class="back-button" @click="goBack">
            <text class="back-arrow">←</text>
          </view>
        </view>
        <view class="header-center">
          <text class="history-title">历史记录</text>
        </view>
        <view class="header-right"></view>
      </view>

      <!-- 历史记录列表 -->
      <view class="history-list">
        <view 
          class="history-item" 
          v-for="(item, index) in historyList" 
          :key="index"
        >
          <view class="history-info">
            <text class="history-time">{{ formatTime(item.time) }}</text>
            <text class="history-count">开门次数：{{ item.count }} 次</text>
          </view>
        </view>
      </view>

      <!-- 无记录提示 -->
      <view v-if="historyList.length === 0" class="no-history">
        <text class="no-history-text">暂无历史记录</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '@/utils/api'

const historyList = ref([])

const fetchHistory = async () => {
  try {
    const res = await api.door.history()
    historyList.value = res.data.list
  } catch (error) {
    console.error('获取历史记录失败', error)
    historyList.value = []
  }
}

const goBack = () => {
  uni.navigateTo({
    url: '/pages/index/index'
  })
}

onMounted(async () => {
  await fetchHistory()
})

// 格式化时间函数
const formatTime = (time) => {
  // 如果时间已经是正确格式，直接返回
  if (time.includes('/')) {
    return time
  }
  // 处理其他格式的时间
  try {
    const date = new Date(time)
    return date.toLocaleString('zh-CN')
  } catch (error) {
    return time
  }
}
</script>

<style lang="scss" scoped>
.history-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  padding: 40rpx;
}

.history-container {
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

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 40rpx;
  position: relative;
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

.history-title {
  font-size: 48rpx;
  font-weight: 700;
  color: #333333;
}

.history-list {
  flex: 1;
  overflow-y: auto;
}

.history-item {
  background: #f8f8f8;
  border-radius: 16rpx;
  padding: 32rpx 40rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
}

.history-info {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.history-time {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.history-count {
  font-size: 28rpx;
  color: #666666;
}

.no-history {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.no-history-text {
  font-size: 32rpx;
  color: #999999;
}
</style>
