<template>
  <view class="home-page">
    <view class="home-container">
      <view class="header">
        <text class="header-title">查看次数</text>
      </view>

      <view class="counter-section">
        <text class="counter-label">开门次数：</text>
        <view class="counter-display">
          <view class="counter-digit" v-for="(digit, index) in counterDigits" :key="index">
            {{ digit }}
          </view>
          <text class="counter-unit">次</text>
        </view>
      </view>

      <button class="reset-btn" @click="handleReset" :loading="isResetting">
        {{ isResetting ? '重置中...' : '重置次数' }}
      </button>

      <view class="last-reset">
        <text class="last-reset-label">上次置零时间：</text>
        <text class="last-reset-date">{{ lastResetTime }}</text>
      </view>

      <button class="history-btn" @click="handleHistory">
        查看历史记录次数
      </button>

      <!-- USB 调试信息面板 -->
      <view style="padding: 20px; background: #f0f0f0; margin-top: 20px; border-radius: 8px; z-index: 999; position: relative;">
        <text style="color: red; font-weight: bold; display: block; word-break: break-all;">调试信息：{{ usbLog }}</text>
        <text style="display: block; margin-top: 10px; color: #333; font-weight: bold;">当前连接设备数：{{ deviceCount }}</text>
      </view>
    </view>

    <view class="tab-bar">
      <view class="tab-item active">
        <view class="tab-icon">
          <text style="font-size: 48rpx;">🏠</text>
        </view>
        <text class="tab-text">首页</text>
      </view>
      <view class="tab-item" @click="goToProfile">
        <view class="tab-icon">
          <text style="font-size: 48rpx;">👤</text>
        </view>
        <text class="tab-text">个人中心</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { api } from '@/utils/api'

const counter = ref(0)
const lastResetTime = ref('')
const isResetting = ref(false)

const counterDigits = ref(['0', '0', '0', '0'])

// USB 调试状态变量
const usbLog = ref('等待硬件连接...')
const deviceCount = ref(0)
let usbCheckTimer = null

onMounted(async () => {
  // 页面加载时先显示当前实时时间
  const now = new Date()
  lastResetTime.value = now.toLocaleString('zh-CN')
  
  await fetchDoorCount()
  updateCounterDigits()

  // 每一秒检测一次硬件
  usbCheckTimer = setInterval(() => {
    checkUsb()
  }, 1000)
})

onUnmounted(() => {
  if (usbCheckTimer) {
    clearInterval(usbCheckTimer)
  }
})

const checkUsb = () => {
  try {
    const usb = uni.requireNativePlugin('usb-serial-for-uniapp')
    if (!usb) {
      usbLog.value = "错误：插件未加载！"
      return
    }
    
    // H5环境下 uni.requireNativePlugin 会返回 undefined 或空对象
    // 防止在 H5 预览时抛出 TypeError
    if (typeof usb.listDevices !== 'function') {
      usbLog.value = "提示：非原生环境，插件不可用"
      return
    }
    
    // 因为你的插件底层是 listDevices() 而不是 getDeviceList()
    // 为了兼容性，我用你之前插件定义的方法名 listDevices 进行获取
    const res = usb.listDevices()
    
    if (res && res.length > 0) {
      deviceCount.value = res.length
      usbLog.value = "已找到设备: " + JSON.stringify(res[0])
    } else {
      deviceCount.value = 0
      usbLog.value = "未检测到 USB 设备，请检查 OTG"
    }
  } catch (error) {
    usbLog.value = "检测异常: " + error.message
  }
}

const updateCounterDigits = () => {
  // 确保 counter.value 是有效数字，避免 undefined.toString() 报错
  const currentCount = Number(counter.value) || 0;
  const digits = currentCount.toString().padStart(4, '0')
  counterDigits.value = digits.split('')
}

const fetchDoorCount = async () => {
  try {
    const res = await api.door.count()
    if (res && res.data && res.data.count !== undefined) {
      counter.value = res.data.count
    } else {
      counter.value = 0
    }
    // 不使用后端返回的时间，始终显示当前实时时间
    const now = new Date()
    lastResetTime.value = now.toLocaleString('zh-CN')
  } catch (error) {
    console.error('获取开门次数失败', error)
    counter.value = 0
  }
}

const handleReset = () => {
  uni.showModal({
    title: '重置次数',
    content: '确定要重置开门次数吗？',
    success: async (res) => {
      if (res.confirm) {
        isResetting.value = true
        try {
          // 确保将当前计数传递给 reset 接口，以便它可以将其记录到历史记录中
          await api.door.reset({ count: counter.value })
          counter.value = 0
          updateCounterDigits()
          const now = new Date()
          lastResetTime.value = now.toLocaleString('zh-CN')
          uni.showToast({
            title: '重置成功',
            icon: 'success'
          })
        } catch (error) {
          console.error('重置失败', error)
        } finally {
          isResetting.value = false
        }
      }
    }
  })
}

const handleHistory = () => {
  uni.navigateTo({
    url: '/pages/history/history'
  })
}

const goToProfile = () => {
  uni.navigateTo({
    url: '/pages/profile/profile'
  })
}
</script>

<style lang="scss" scoped>
.home-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  padding-bottom: 120rpx;
}

.home-container {
  flex: 1;
  width: 100%;
  max-width: 600rpx;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 32rpx;
  padding: 60rpx 40rpx;
  margin-top: 40rpx;
  margin-bottom: 40rpx;
  box-shadow: 0 20rpx 40rpx rgba(0, 0, 0, 0.1);
}

.header {
  text-align: center;
  margin-bottom: 60rpx;
}

.header-title {
  font-size: 48rpx;
  font-weight: 700;
  color: #333333;
}

.counter-section {
  margin-bottom: 60rpx;
}

.counter-label {
  display: block;
  font-size: 40rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 32rpx;
}

.counter-display {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  border-radius: 20rpx;
  padding: 48rpx 32rpx;
}

.counter-digit {
  width: 100rpx;
  height: 140rpx;
  background: #333333;
  color: #ffffff;
  font-size: 72rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
  margin-right: 20rpx;
  box-shadow: 0 6rpx 12rpx rgba(0, 0, 0, 0.3);
}

.counter-unit {
  font-size: 40rpx;
  font-weight: 600;
  color: #333333;
  margin-left: 12rpx;
}

.reset-btn {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 16rpx;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 600;
  margin-bottom: 40rpx;
  
  &::after {
    border: none;
  }
  
  &:active {
    opacity: 0.9;
    transform: translateY(2rpx);
  }
}

.last-reset {
  background: #f5f5f5;
  border-radius: 16rpx;
  padding: 24rpx 32rpx;
  margin-bottom: 40rpx;
}

.last-reset-label {
  font-size: 28rpx;
  color: #666666;
}

.last-reset-date {
  font-size: 28rpx;
  font-weight: 500;
  color: #333333;
}

.history-btn {
  width: 100%;
  height: 120rpx;
  background: #ffffff;
  border: 3rpx solid #667eea;
  border-radius: 20rpx;
  color: #667eea;
  font-size: 36rpx;
  font-weight: 600;
  margin-top: 20rpx;
  
  &::after {
    border: none;
  }
  
  &:active {
    background: rgba(102, 126, 234, 0.1);
  }
}

.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  border-top: 2rpx solid #e0e0e0;
  display: flex;
  justify-content: space-around;
  padding: 20rpx 0;
  box-shadow: 0 -4rpx 12rpx rgba(0, 0, 0, 0.05);
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx;
  
  &.active {
    .tab-text {
      color: #667eea;
      font-weight: 600;
    }
  }
}

.tab-icon {
  margin-bottom: 8rpx;
}

.tab-text {
  font-size: 24rpx;
  color: #666666;
  transition: all 0.3s ease;
}
</style>
