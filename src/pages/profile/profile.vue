<template>
  <view class="profile-page">
    <view class="profile-container">
      <!-- 头部信息 -->
      <view class="profile-header">
        <view class="header-info">
          <text class="device-title">我的设备</text>
          <text class="device-name">{{ deviceName }}</text>
        </view>
        <view class="avatar-section">
          <view class="avatar">
            <text class="avatar-text">👤</text>
          </view>
        </view>
      </view>

      <!-- 功能菜单列表 -->
      <view class="menu-list">
        <view class="menu-item" @click="handleMenuClick('个人资料')">
          <text class="menu-text">个人资料</text>
          <text class="menu-arrow">→</text>
        </view>
        <view class="menu-item" @click="handleMenuClick('设备设置')">
          <text class="menu-text">设备设置</text>
          <text class="menu-arrow">→</text>
        </view>
        <view class="menu-item" @click="handleMenuClick('密码')">
          <text class="menu-text">密码</text>
          <text class="menu-arrow">→</text>
        </view>
        <view class="menu-item" @click="handleMenuClick('售后维修')">
          <text class="menu-text">售后维修</text>
          <text class="menu-arrow">→</text>
        </view>
        <view class="menu-item" @click="handleMenuClick('帮助')">
          <text class="menu-text">帮助</text>
          <text class="menu-arrow">→</text>
        </view>
      </view>

      <!-- 退出登录按钮 -->
      <button class="logout-btn" @click="handleLogout">
        退出登录
      </button>
    </view>

    <!-- 底部导航栏 -->
    <view class="tab-bar">
      <view class="tab-item" @click="goToHome">
        <view class="tab-icon">
          <text style="font-size: 48rpx;">🏠</text>
        </view>
        <text class="tab-text">首页</text>
      </view>
      <view class="tab-item active">
        <view class="tab-icon">
          <text style="font-size: 48rpx;">👤</text>
        </view>
        <text class="tab-text">个人中心</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '@/utils/api'

const deviceName = ref('未配对设备')

onMounted(async () => {
  try {
    const res = await api.device.matched()
    if (res.data.list && res.data.list.length > 0) {
      deviceName.value = res.data.list[0].name || '未配对设备'
    } else {
      deviceName.value = '未配对设备'
    }
  } catch (error) {
    console.error('获取设备信息失败', error)
    deviceName.value = '未配对设备'
  }
})

const handleMenuClick = (menuName) => {
  if (menuName === '个人资料') {
    uni.navigateTo({
      url: '/pages/profile-detail/profile-detail'
    })
  } else if (menuName === '设备设置') {
    uni.navigateTo({
      url: '/pages/device-settings/device-settings'
    })
  } else if (menuName === '密码') {
    uni.navigateTo({
      url: '/pages/password-settings/password-settings'
    })
  } else if (menuName === '售后维修') {
    uni.navigateTo({
      url: '/pages/support/repair'
    })
  } else if (menuName === '帮助') {
    uni.navigateTo({
      url: '/pages/support/help'
    })
  } else {
    uni.showToast({
      title: menuName,
      icon: 'none'
    })
  }
}

const handleLogout = () => {
  uni.showModal({
    title: '退出登录',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        uni.removeStorageSync('token')
        uni.removeStorageSync('userInfo')
        uni.removeStorageSync('matchedDeviceName')
        uni.removeStorageSync('matchedDeviceId')
        uni.showToast({
          title: '已退出登录',
          icon: 'success'
        })
        setTimeout(() => {
          uni.navigateTo({
            url: '/pages/login/login'
          })
        }, 1500)
      }
    }
  })
}

const goToHome = () => {
  uni.navigateTo({
    url: '/pages/index/index'
  })
}
</script>

<style lang="scss" scoped>
.profile-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  flex-direction: column;
  padding-bottom: 120rpx;
}

.profile-container {
  flex: 1;
  width: 100%;
  max-width: 600rpx;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 32rpx;
  padding: 80rpx 48rpx;
  margin-top: 40rpx;
  margin-bottom: 40rpx;
  box-shadow: 0 20rpx 40rpx rgba(0, 0, 0, 0.1);
}

.profile-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 80rpx;
}

.header-info {
  display: flex;
  flex-direction: column;
}

.device-title {
  font-size: 56rpx;
  font-weight: 700;
  color: #333333;
  margin-bottom: 20rpx;
}

.device-name {
  font-size: 44rpx;
  color: #666666;
}

.avatar-section {
  display: flex;
  align-items: center;
}

.avatar {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12rpx 24rpx rgba(102, 126, 234, 0.3);
}

.avatar-text {
  font-size: 80rpx;
}

.menu-list {
  margin-bottom: 80rpx;
}

.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 40rpx 0;
  border-bottom: 2rpx solid #f0f0f0;
  
  &:last-child {
    border-bottom: none;
  }
  
  &:active {
    opacity: 0.7;
  }
}

.menu-text {
  font-size: 36rpx;
  color: #333333;
  font-weight: 500;
}

.menu-arrow {
  font-size: 44rpx;
  color: #999999;
}

.logout-btn {
  width: 100%;
  height: 110rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 20rpx;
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
