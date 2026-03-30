<template>
  <view class="mcu-test-page">
    <view class="container">
      <text class="title">MCU通信测试</text>
      
      <!-- 认证测试 -->
      <view class="section">
        <text class="section-title">认证测试</text>
        <input 
          v-model="password" 
          type="password" 
          placeholder="输入密码" 
          class="input"
        />
        <button @click="testAuth" :loading="isTestingAuth" class="btn">
          {{ isTestingAuth ? '认证中...' : '测试认证' }}
        </button>
        <text v-if="authResult" class="result">{{ authResult }}</text>
      </view>
      
      <!-- 读取测试 -->
      <view class="section">
        <text class="section-title">读取测试</text>
        <button @click="testRead" :loading="isTestingRead" class="btn">
          {{ isTestingRead ? '读取中...' : '测试读取' }}
        </button>
        <view v-if="readResult" class="result">
          <text>开门次数: {{ readResult.count }}</text>
          <text>上次开门间隔: {{ readResult.interval }}秒</text>
        </view>
      </view>
      
      <!-- 清空测试 -->
      <view class="section">
        <text class="section-title">清空测试</text>
        <button @click="testClear" :loading="isTestingClear" class="btn danger">
          {{ isTestingClear ? '清空ing...' : '测试清空' }}
        </button>
        <text v-if="clearResult" class="result">{{ clearResult }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { api } from '@/utils/api'

const password = ref('123456')
const isTestingAuth = ref(false)
const isTestingRead = ref(false)
const isTestingClear = ref(false)
const authResult = ref('')
const readResult = ref(null)
const clearResult = ref('')

const testAuth = async () => {
  isTestingAuth.value = true
  authResult.value = ''
  try {
    const res = await api.mcu.auth(password.value)
    authResult.value = '认证成功: ' + res.data.status
  } catch (error) {
    authResult.value = '认证失败: ' + (error.message || '未知错误')
  } finally {
    isTestingAuth.value = false
  }
}

const testRead = async () => {
  isTestingRead.value = true
  readResult.value = null
  try {
    const res = await api.mcu.read()
    readResult.value = res.data
  } catch (error) {
    readResult.value = { error: error.message || '未知错误' }
  } finally {
    isTestingRead.value = false
  }
}

const testClear = async () => {
  isTestingClear.value = true
  clearResult.value = ''
  try {
    const res = await api.mcu.clear()
    clearResult.value = '清空成功: ' + res.data.status
  } catch (error) {
    clearResult.value = '清空失败: ' + (error.message || '未知错误')
  } finally {
    isTestingClear.value = false
  }
}
</script>

<style lang="scss" scoped>
.mcu-test-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40rpx;
}

.container {
  width: 100%;
  max-width: 600rpx;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 32rpx;
  padding: 60rpx 40rpx;
  box-shadow: 0 20rpx 40rpx rgba(0, 0, 0, 0.1);
}

.title {
  font-size: 48rpx;
  font-weight: 700;
  color: #333333;
  text-align: center;
  margin-bottom: 60rpx;
}

.section {
  margin-bottom: 60rpx;
  padding: 32rpx;
  background: #f5f5f5;
  border-radius: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 24rpx;
}

.input {
  width: 100%;
  height: 80rpx;
  background: #ffffff;
  border: 2rpx solid #e0e0e0;
  border-radius: 12rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  margin-bottom: 24rpx;
}

.btn {
  width: 100%;
  height: 80rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 12rpx;
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 600;
  margin-bottom: 24rpx;
  
  &::after {
    border: none;
  }
  
  &:active {
    opacity: 0.9;
    transform: translateY(2rpx);
  }
}

.btn.danger {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.result {
  font-size: 28rpx;
  color: #333333;
  line-height: 1.5;
  margin-top: 16rpx;
}
</style>
