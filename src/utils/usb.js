// USB串口通信模块 - 用于STM32 USB CDC通信
// STM32默认VID: 0x0483 (1155), PID: 0x5740 (22336)

const STM32_VID = 1155; // 0x0483
const STM32_PID = 22336; // 0x5740
const BAUD_RATE = 115200;

class USBSerial {
  constructor() {
    this.usb = null;
    this.isConnected = false;
    this.deviceInfo = null;
    this.permissionGranted = false;
    this.listeners = [];
  }

  // 初始化USB插件
  init() {
    return new Promise((resolve, reject) => {
      try {
        // 检查是否在App环境中
        if (uni.getSystemInfoSync().platform !== 'android' && uni.getSystemInfoSync().platform !== 'ios') {
          console.log('非App环境，跳过USB初始化');
          reject(new Error('非App环境，不支持USB插件'));
          return;
        }

        // 检查uni.requireNativePlugin是否存在
        if (typeof uni.requireNativePlugin !== 'function') {
          console.log('不支持原生插件，跳过USB初始化');
          reject(new Error('不支持原生插件'));
          return;
        }

        // 加载原生插件
        this.usb = uni.requireNativePlugin('zh-usbserial');
        
        if (!this.usb) {
          reject(new Error('USB插件加载失败，请确保已正确配置原生插件'));
          return;
        }

        // 设置设备过滤器 (STM32 VID/PID)
        this.usb.setFilter({
          vid: STM32_VID,
          pid: STM32_PID
        }, (result) => {
          console.log('USB过滤器设置结果:', result);
          resolve(result);
        });
      } catch (error) {
        console.error('USB初始化失败:', error);
        reject(error);
      }
    });
  }

  // 注册设备监听
  registerReceiver(callback) {
    return new Promise((resolve, reject) => {
      if (!this.usb) {
        reject(new Error('USB插件未初始化'));
        return;
      }

      this.usb.registerReceiver({
        // 监听设备插入和拔出事件
      }, (event) => {
        console.log('USB设备事件:', event);
        
        if (event.type === 'USB_DEVICE_ATTACHED') {
          // 设备插入
          this.deviceInfo = event.device;
          if (callback) {
            callback({
              type: 'connected',
              device: event.device
            });
          }
        } else if (event.type === 'USB_DEVICE_DETACHED') {
          // 设备拔出
          this.isConnected = false;
          this.permissionGranted = false;
          if (callback) {
            callback({
              type: 'disconnected'
            });
          }
        }
      });

      resolve({ success: true });
    });
  }

  // 请求USB权限
  requestPermission() {
    return new Promise((resolve, reject) => {
      if (!this.usb) {
        reject(new Error('USB插件未初始化'));
        return;
      }

      this.usb.requestPermission({}, (result) => {
        console.log('USB权限请求结果:', result);
        
        if (result.success || result.granted) {
          this.permissionGranted = true;
          resolve({ success: true, message: '权限已授予' });
        } else {
          this.permissionGranted = false;
          reject(new Error(result.message || '用户拒绝USB权限'));
        }
      });
    });
  }

  // 打开串口连接
  openSerialPort() {
    return new Promise((resolve, reject) => {
      if (!this.usb) {
        reject(new Error('USB插件未初始化'));
        return;
      }

      if (!this.permissionGranted) {
        reject(new Error('未获得USB权限，请先调用requestPermission()'));
        return;
      }

      // 配置串口参数: 115200波特率, 8位数据, 1位停止位, 无校验
      const config = {
        baudRate: BAUD_RATE,
        dataBits: 8,
        stopBits: 1,
        parity: 0 // 0: 无校验, 1: 奇校验, 2: 偶校验
      };

      this.usb.openSerialPort(config, (result) => {
        console.log('串口打开结果:', result);
        
        if (result.success) {
          this.isConnected = true;
          resolve({ success: true, message: '串口已打开' });
        } else {
          reject(new Error(result.message || '打开串口失败'));
        }
      });
    });
  }

  // 发送数据到STM32
  sendData(data) {
    return new Promise((resolve, reject) => {
      if (!this.usb) {
        reject(new Error('USB插件未初始化'));
        return;
      }

      if (!this.isConnected) {
        reject(new Error('串口未连接'));
        return;
      }

      // 将字符串转换为字节数组
      const bytes = this.stringToBytes(data);

      this.usb.writeData({
        data: bytes
      }, (result) => {
        console.log('数据发送结果:', result);
        
        if (result.success) {
          resolve({ success: true, bytesWritten: result.bytesWritten });
        } else {
          reject(new Error(result.message || '发送数据失败'));
        }
      });
    });
  }

  // 读取数据 (异步接收)
  readData(callback) {
    if (!this.usb) {
      console.error('USB插件未初始化');
      return;
    }

    this.usb.readData({}, (result) => {
      if (result.data) {
        // 将字节数组转换为字符串
        const str = this.bytesToString(result.data);
        console.log('收到数据:', str);
        
        if (callback) {
          callback({
            success: true,
            data: str,
            rawData: result.data
          });
        }
      }
    });
  }

  // 发送指令并等待响应
  sendCommand(command, timeout = 5000) {
    return new Promise((resolve, reject) => {
      if (!this.isConnected) {
        reject(new Error('串口未连接'));
        return;
      }

      // 发送指令
      this.sendData(command + '\r\n')
        .then(() => {
          console.log('指令已发送:', command);
          
          // 设置超时
          const timeoutId = setTimeout(() => {
            reject(new Error('等待响应超时'));
          }, timeout);

          // 监听响应
          const checkResponse = (result) => {
            if (result.success && result.data) {
              clearTimeout(timeoutId);
              resolve({
                success: true,
                response: result.data
              });
            }
          };

          // 读取数据
          this.readData(checkResponse);
        })
        .catch(reject);
    });
  }

  // 关闭串口
  closeSerialPort() {
    return new Promise((resolve, reject) => {
      if (!this.usb) {
        resolve({ success: true });
        return;
      }

      this.usb.closeSerialPort({}, (result) => {
        this.isConnected = false;
        console.log('串口关闭结果:', result);
        resolve({ success: true });
      });
    });
  }

  // 注销监听
  unregisterReceiver() {
    if (this.usb) {
      this.usb.unregisterReceiver && this.usb.unregisterReceiver();
    }
  }

  // 获取连接状态
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      permissionGranted: this.permissionGranted,
      deviceInfo: this.deviceInfo
    };
  }

  // 工具函数: 字符串转字节数组
  stringToBytes(str) {
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      bytes.push(str.charCodeAt(i) & 0xFF);
    }
    return bytes;
  }

  // 工具函数: 字节数组转字符串
  bytesToString(bytes) {
    let str = '';
    for (let i = 0; i < bytes.length; i++) {
      str += String.fromCharCode(bytes[i]);
    }
    return str;
  }
}

// 导出单例
export const usbSerial = new USBSerial();

// 导出常量
export { STM32_VID, STM32_PID, BAUD_RATE };
