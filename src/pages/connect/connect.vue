<template>
  <view class="connect-page">
    <view class="connect-container">
      <!-- 标题 -->
      <view class="header">
        <text class="title">连接设备</text>
        <text class="subtitle">通过USB连接STM32智能门锁</text>
      </view>

      <!-- 环境检查 -->
      <view class="environment-section" v-if="!isAppEnvironment">
        <view class="environment-card">
          <text class="environment-icon">⚠️</text>
          <text class="environment-message">{{ environmentMessage }}</text>
          <text class="environment-hint">请在Android或iOS设备上运行此应用</text>
        </view>
      </view>

      <!-- 设备状态 -->
      <view class="status-section" v-if="isAppEnvironment">
        <view class="status-item">
          <text class="status-label">设备状态:</text>
          <text :class="['status-value', connectionStatus]">{{ statusText }}</text>
        </view>
        <view class="status-item" v-if="deviceInfo">
          <text class="status-label">设备ID:</text>
          <text class="status-value device-id">{{ deviceInfo.path || 'STM32-CDC' }}</text>
        </view>
      </view>

      <!-- 设备列表 -->
      <view class="device-list-section" v-if="isAppEnvironment && !isConnected && devices.length > 0">
        <text class="section-title">可用设备</text>
        <view class="device-list">
          <view 
            v-for="device in devices" 
            :key="device.path"
            class="device-item"
            @click="selectDevice(device)"
          >
            <text class="device-name">{{ device.productId || 'STM32 Device' }}</text>
            <text class="device-path">{{ device.path }}</text>
          </view>
        </view>
      </view>

      <!-- 刷新设备按钮 -->
      <button 
        v-if="isAppEnvironment && !isConnected"
        class="refresh-btn"
        @click="refreshDevices"
        :loading="isRefreshing"
      >
        {{ isRefreshing ? '刷新中...' : '刷新设备' }}
      </button>

      <!-- 密码输入 (连接成功后显示) -->
      <view class="password-section" v-if="isAppEnvironment && isConnected && !isAuthenticated">
        <text class="section-title">设备认证</text>
        <input
          class="password-input"
          type="password"
          v-model="password"
          placeholder="请输入6-8位设备密码"
          maxlength="8"
        />
        <button 
          class="auth-btn" 
          @click="handleAuth"
          :loading="isAuthenticating"
          :disabled="isAuthenticating || !isValidPassword"
        >
          {{ isAuthenticating ? '认证中...' : '确认' }}
        </button>
        <text class="attempts-text" v-if="remainingAttempts < 5">
          剩余尝试次数: {{ remainingAttempts }} 次
        </text>
      </view>

      <!-- 认证成功后的操作 -->
      <view class="action-section" v-if="isAppEnvironment && isAuthenticated">
        <text class="success-text">✓ 认证成功</text>
        <button class="view-data-btn" @click="goToDataView">
          查看数据
        </button>
      </view>

      <!-- 断开连接按钮 -->
      <button 
        v-if="isAppEnvironment && isConnected" 
        class="disconnect-btn" 
        @click="handleDisconnect"
      >
        断开连接
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import usbApi from '@/utils/usbApi.uts'

// 状态变量
const isRefreshing = ref(false)
const isConnecting = ref(false)
const isConnected = ref(false)
const isAuthenticating = ref(false)
const isAuthenticated = ref(false)
const password = ref('')
const remainingAttempts = ref(5)
const deviceInfo = ref(null)
const connectionStatus = ref('disconnected')
const isAppEnvironment = ref(true)
const environmentMessage = ref('')
const devices = ref([])
const selectedDevice = ref(null)

// 计算属性
const statusText = computed(() => {
  if (isAuthenticated.value) return '已认证'
  if (isConnected.value) return '已连接(待认证)'
  return '未连接'
})

const isValidPassword = computed(() => {
  return password.value.length >= 6 && password.value.length <= 8
})

// 生命周期
onMounted(() => {
  // 检查环境
  checkEnvironment()
  
  // 检查USB状态
  if (isAppEnvironment.value) {
    checkUSBStatus()
    // 刷新设备列表
    refreshDevices()
  }
})

onUnmounted(() => {
  // 页面卸载时断开连接
  if (isConnected.value) {
    handleDisconnect()
  }
})

// 检查环境
const checkEnvironment = () => {
  try {
    const systemInfo = uni.getSystemInfoSync()
    if (systemInfo.platform !== 'android' && systemInfo.platform !== 'ios') {
      isAppEnvironment.value = false
      environmentMessage.value = '此功能仅在Android或iOS设备上可用'
    }
  } catch (error) {
    isAppEnvironment.value = false
    environmentMessage.value = '无法检测环境，此功能仅在App中可用'
  }
}

// 检查USB状态
const checkUSBStatus = () => {
  const status = usbApi.getStatus()
  console.log('USB状态:', status)
  
  if (status.connected) {
    isConnected.value = true
    connectionStatus.value = 'connected'
    deviceInfo.value = { path: status.portPath }
  }
}

// 刷新设备列表
const refreshDevices = async () => {
  if (!isAppEnvironment.value) {
    uni.showToast({
      title: '此功能仅在App环境中可用',
      icon: 'none'
    })
    return
  }
  
  isRefreshing.value = true
  
  try {
    // 初始化USB
    await usbApi.init()
    
    // 列出设备
    const result = await usbApi.listDevices()
    
    if (result.success) {
      devices.value = result.devices
      if (result.devices.length === 0) {
        uni.showToast({
          title: '未检测到STM32设备，请检查USB连接',
          icon: 'none'
        })
      }
    }
  } catch (error) {
    console.error('刷新设备失败:', error)
    
    uni.showModal({
      title: '刷新失败',
      content: error.message || '无法刷新设备列表',
      showCancel: false,
      confirmText: '确定'
    })
  } finally {
    isRefreshing.value = false
  }
}

// 选择设备
const selectDevice = async (device) => {
  if (isConnecting.value) return
  
  selectedDevice.value = device
  isConnecting.value = true
  
  try {
    // 连接设备
    const result = await usbApi.connect(device.path)
    
    if (result.success) {
      isConnected.value = true
      connectionStatus.value = 'connected'
      deviceInfo.value = device
      
      uni.showToast({
        title: 'USB连接成功',
        icon: 'success'
      })
    }
  } catch (error) {
    console.error('USB连接失败:', error)
    
    uni.showModal({
      title: '连接失败',
      content: error.message || '无法连接到STM32设备，请检查USB连接',
      showCancel: false,
      confirmText: '确定'
    })
  } finally {
    isConnecting.value = false
  }
}

// 设备认证
const handleAuth = async () => {
  if (!isValidPassword.value) {
    uni.showToast({
      title: '密码必须为6-8位',
      icon: 'none'
    })
    return
  }

  isAuthenticating.value = true

  try {
    const result = await usbApi.auth(password.value)

    if (result.success) {
      isAuthenticated.value = true
      connectionStatus.value = 'authenticated'
      
      uni.showToast({
        title: '认证成功',
        icon: 'success'
      })
    } else {
      remainingAttempts.value--
      
      if (remainingAttempts.value > 0) {
        uni.showModal({
          title: '认证失败',
          content: `密码错误，还剩 ${remainingAttempts.value} 次机会`,
          showCancel: false,
          confirmText: '确定'
        })
        password.value = ''
      } else {
        uni.showModal({
          title: '认证失败',
          content: '5次密码输入都不正确，请重新连接设备',
          showCancel: false,
          confirmText: '确定',
          success: () => {
            handleDisconnect()
          }
        })
      }
    }
  } catch (error) {
    console.error('认证失败:', error)
    uni.showToast({
      title: error.message || '认证失败',
      icon: 'none'
    })
  } finally {
    isAuthenticating.value = false
  }
}

// 断开连接
const handleDisconnect = async () => {
  try {
    await usbApi.disconnect()
    
    isConnected.value = false
    isAuthenticated.value = false
    connectionStatus.value = 'disconnected'
    password.value = ''
    remainingAttempts.value = 5
    deviceInfo.value = null
    selectedDevice.value = null
    
    uni.showToast({
      title: '已断开连接',
      icon: 'none'
    })
  } catch (error) {
    console.error('断开连接失败:', error)
  }
}

// 跳转到数据查看页
const goToDataView = () => {
  uni.navigateTo({
    url: '/pages/data-view/data-view'
  })
}
</script>

<style lang="scss" scoped>
.connect-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  padding: 40rpx;
}

.connect-container {
  flex: 1;
  width: 100%;
  max-width: 600rpx;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 32rpx;
  padding: 60rpx 40rpx;
  box-shadow: 0 20rpx 40rpx rgba(0, 0, 0, 0.1);
}

.environment-section {
  margin-bottom: 40rpx;
}

.environment-card {
  background: #fff3cd;
  border: 2rpx solid #ffeaa7;
  border-radius: 20rpx;
  padding: 40rpx;
  text-align: center;
}

.environment-icon {
  font-size: 64rpx;
  display: block;
  margin-bottom: 24rpx;
}

.environment-message {
  font-size: 32rpx;
  font-weight: 600;
  color: #856404;
  display: block;
  margin-bottom: 16rpx;
}

.environment-hint {
  font-size: 24rpx;
  color: #856404;
  line-height: 1.5;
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

.status-section {
  background: #f8f8f8;
  border-radius: 20rpx;
  padding: 32rpx;
  margin-bottom: 40rpx;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.status-item:last-child {
  margin-bottom: 0;
}

.status-label {
  font-size: 28rpx;
  color: #666666;
}

.status-value {
  font-size: 28rpx;
  font-weight: 600;
}

.status-value.disconnected {
  color: #999999;
}

.status-value.connected {
  color: #ff9800;
}

.status-value.authenticated {
  color: #4caf50;
}

.device-id {
  color: #667eea;
  font-family: monospace;
}

.usb-section {
  margin-bottom: 40rpx;
}

.connect-btn {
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

.connect-btn::after {
  border: none;
}

.connect-btn:active {
  opacity: 0.9;
  transform: translateY(2rpx);
}

.hint-text {
  font-size: 24rpx;
  color: #999999;
  text-align: center;
  display: block;
}

.password-section {
  background: #f8f8f8;
  border-radius: 20rpx;
  padding: 40rpx;
  margin-bottom: 40rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  text-align: center;
  display: block;
  margin-bottom: 32rpx;
}

.password-input {
  width: 100%;
  height: 88rpx;
  background: #ffffff;
  border: 2rpx solid #e0e0e0;
  border-radius: 12rpx;
  padding: 0 24rpx;
  font-size: 32rpx;
  text-align: center;
  letter-spacing: 8rpx;
  margin-bottom: 32rpx;
}

.auth-btn {
  width: 100%;
  height: 88rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 12rpx;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 600;
}

.auth-btn::after {
  border: none;
}

.auth-btn[disabled] {
  opacity: 0.6;
}

.attempts-text {
  font-size: 24rpx;
  color: #f44336;
  text-align: center;
  display: block;
  margin-top: 20rpx;
}

.action-section {
  text-align: center;
  margin-bottom: 40rpx;
}

.success-text {
  font-size: 36rpx;
  color: #4caf50;
  font-weight: 600;
  display: block;
  margin-bottom: 32rpx;
}

.view-data-btn {
  width: 100%;
  height: 96rpx;
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  border: none;
  border-radius: 16rpx;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 600;
}

.view-data-btn::after {
  border: none;
}

.disconnect-btn {
  width: 100%;
  height: 88rpx;
  background: #f5f5f5;
  border: 2rpx solid #e0e0e0;
  border-radius: 12rpx;
  color: #666666;
  font-size: 28rpx;
}

.disconnect-btn::after {
  border: none;
}

.device-list-section {
  background: #f8f8f8;
  border-radius: 20rpx;
  padding: 40rpx;
  margin-bottom: 40rpx;
}

.device-list {
  margin-top: 24rpx;
}

.device-item {
  background: #ffffff;
  border: 2rpx solid #e0e0e0;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  cursor: pointer;
  transition: all 0.3s ease;
}

.device-item:hover {
  border-color: #667eea;
  box-shadow: 0 4rpx 12rpx rgba(102, 126, 234, 0.1);
}

.device-name {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
  display: block;
  margin-bottom: 8rpx;
}

.device-path {
  font-size: 24rpx;
  color: #666666;
  font-family: monospace;
}

.refresh-btn {
  width: 100%;
  height: 88rpx;
  background: #f5f5f5;
  border: 2rpx solid #e0e0e0;
  border-radius: 12rpx;
  color: #666666;
  font-size: 28rpx;
  margin-bottom: 40rpx;
}

.refresh-btn::after {
  border: none;
}

.refresh-btn:active {
  opacity: 0.8;
}
</style>
