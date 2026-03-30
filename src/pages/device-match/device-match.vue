<template>
  <view class="device-match-page">
    <view class="device-match-container">
      <view class="match-header">
        <text class="match-title">可配对设备：</text>
      </view>

      <view class="device-list">
        <view 
          class="device-item" 
          v-for="(device, index) in deviceList" 
          :key="index"
          @click="selectDevice(device)"
        >
          <view class="device-info">
            <text class="device-name">{{ device.name }}</text>
            <text class="device-detail">VID: {{ device.vendorId }} | PID: {{ device.productId }}</text>
          </view>
          <text class="connect-tag">点击连接</text>
        </view>
        
        <view v-if="deviceList.length === 0" class="empty-state">
          <icon type="info" size="40" color="#bbb" />
          <text class="empty-text">未检测到 USB 设备</text>
          <text class="empty-sub-text">请确保 OTG 已开启并插好线缆</text>
        </view>
      </view>

      <button
        class="refresh-btn"
        @click="refreshDevices"
        :loading="isRefreshing"
      >
        {{ isRefreshing ? '正在全扫描...' : '刷新设备列表' }}
      </button>

      <view class="debug-panel">
        <view class="debug-row">
          <view class="debug-dot" :class="{ 'active': deviceCount > 0 }"></view>
          <text class="debug-info">物理总线状态：{{ deviceCount > 0 ? '有设备载入' : '总线空闲' }}</text>
        </view>
        <text class="log-text">最新日志：{{ usbLog }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import localApi from '@/utils/localApi' 

const deviceList = ref([])
const isRefreshing = ref(false)
const usbLog = ref('准备就绪')
const deviceCount = ref(0)
let usbCheckTimer = null

/**
 * 刷新设备逻辑
 */
const refreshDevices = async () => {
  if (isRefreshing.value) return;
  
  isRefreshing.value = true;
  usbLog.value = "正在扫描 USB 接口...";
  console.log("--- [UI 日志] 用户触发了刷新按钮 ---");

  try {
    const res = await localApi.device.list();
    deviceList.value = res.data.list;

    if (deviceList.value.length === 0) {
      usbLog.value = "未发现匹配硬件";
      uni.showToast({ title: '未扫描到设备', icon: 'none' });
    } else {
      usbLog.value = `成功识别 ${deviceList.value.length} 个硬件`;
    }
  } catch (error) {
    console.error("--- [UI 日志] 扫描异常：", error);
    usbLog.value = "插件未响应";
  } finally {
    isRefreshing.value = false;
  }
}

/**
 * 物理总线健康检查
 */
const checkBusStatus = () => {
  // #ifdef APP-PLUS
  try {
    const main = plus.android.runtimeMainWindow();
    const manager = main.getSystemService("usb");
    const nativeDeviceMap = manager.getDeviceList(); 
    const keys = nativeDeviceMap.keySet().toArray();
    deviceCount.value = keys.length;
  } catch (e) {
    // 静默处理
  }
  // #endif
}

onMounted(() => {
  console.log("--- [UI 日志] 设备配对页面已挂载 ---");
  setTimeout(refreshDevices, 500);
  usbCheckTimer = setInterval(checkBusStatus, 3000);
})

onUnmounted(() => {
  if (usbCheckTimer) clearInterval(usbCheckTimer);
})

const selectDevice = (device) => {
  console.log("--- [UI 日志] 准备连接设备：", device.name);
  uni.navigateTo({
    url: `/pages/device-verify/device-verify?deviceId=${device.id}&vid=${device.vendorId}&pid=${device.productId}&name=${device.name}`
  })
}
</script>

<style lang="scss" scoped>
.device-match-page { min-height: 100vh; background: #764ba2; display: flex; flex-direction: column; padding: 40rpx; }
.device-match-container { flex: 1; background: #fff; border-radius: 32rpx; padding: 40rpx; display: flex; flex-direction: column; }
.match-title { font-size: 36rpx; font-weight: bold; color: #333; margin-bottom: 30rpx; }
.device-list { flex: 1; background: #f9f9f9; border-radius: 20rpx; padding: 20rpx; margin-bottom: 30rpx; }
.device-item { 
  background: #fff; border-radius: 16rpx; padding: 25rpx; margin-bottom: 15rpx;
  display: flex; justify-content: space-between; align-items: center; border: 1rpx solid #eee;
}
.device-name { font-size: 30rpx; font-weight: bold; color: #333; }
.device-detail { font-size: 22rpx; color: #999; margin-top: 5rpx; display: block; }
.connect-tag { font-size: 24rpx; color: #764ba2; font-weight: bold; }
.empty-state { text-align: center; padding-top: 100rpx; .empty-text { display: block; margin-top: 20rpx; color: #666; } .empty-sub-text { font-size: 24rpx; color: #aaa; } }
.refresh-btn { background: #764ba2; color: #fff; border-radius: 50rpx; font-size: 30rpx; margin-top: 20rpx; }
.debug-panel { 
  margin-top: 30rpx; padding: 15rpx; background: #f0f0f0; border-radius: 10rpx;
  .debug-row { display: flex; align-items: center; }
  .debug-dot { width: 15rpx; height: 15rpx; border-radius: 50%; background: #ccc; margin-right: 10rpx; &.active { background: #4caf50; } }
  .debug-info { font-size: 22rpx; color: #666; }
  .log-text { font-size: 18rpx; color: #999; display: block; margin-top: 5rpx; }
}
</style>