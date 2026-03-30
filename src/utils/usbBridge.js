/**
 * usbBridge.js - 硬件通信封装
 */
let usbSerial = null;

// #ifdef APP-PLUS
usbSerial = uni.requireNativePlugin('usb-serial-for-uniapp');
// #endif

const usbApi = {
  // 初始化检查
  init() {
    if (!usbSerial) {
      return { success: false, message: "插件未加载，请使用自定义基座" };
    }
    return { success: true, instance: usbSerial };
  },

  // 获取设备列表 (Promise化)
  listDevices() {
    return new Promise((resolve) => {
      if (!usbSerial) return resolve({ success: false, data: [] });

      // UTS 插件目前为同步 listDevices()，保留旧方法兜底
      const scanFunc = usbSerial.listDevices || usbSerial.getAllDevicesList;
      if (typeof scanFunc !== 'function') {
        return resolve({ success: false, message: '找不到扫描方法', data: [] });
      }

      try {
        const result = scanFunc((res) => {
          const list = Array.isArray(res) ? res : (res?.data || []);
          resolve({ success: true, data: list });
        });

        if (result) {
          const list = Array.isArray(result) ? result : (result?.data || []);
          resolve({ success: true, data: list });
        }
      } catch (e) {
        resolve({ success: false, message: e?.message || '扫描失败', data: [] });
      }
    });
  },

  // 连接设备
  connect(deviceId, options = {}) {
    return new Promise((resolve) => {
      if (!usbSerial) return resolve({ success: false, message: '插件未加载' });

      try {
        const config = {
          baudRate: options.baudRate || 115200,
          dataBits: options.dataBits || 8,
          stopBits: options.stopBits || 1,
          parity: options.parity || 0
        };

        if (typeof usbSerial.requestPermission === 'function') {
          const granted = usbSerial.requestPermission(deviceId);
          if (!granted) {
            return resolve({ success: false, message: 'USB权限未授予' });
          }
        }

        const connectFunc = usbSerial.connect || usbSerial.openDevice || usbSerial.open;
        if (typeof connectFunc !== 'function') {
          return resolve({ success: false, message: '找不到连接方法' });
        }

        let ok = false;
        if (connectFunc === usbSerial.connect) {
          ok = !!connectFunc(deviceId, config);
        } else {
          // 兼容旧插件对象式调用
          ok = !!connectFunc({ deviceId, ...config });
        }

        resolve({ success: ok, message: ok ? '连接成功' : '连接失败' });
      } catch (e) {
        resolve({ success: false, message: e?.message || '连接异常' });
      }
    });
  },

  // 断开连接
  disconnect() {
    if (!usbSerial) return;
    if (typeof usbSerial.disconnect === 'function') {
      usbSerial.disconnect();
      return;
    }
    if (typeof usbSerial.close === 'function') {
      usbSerial.close();
    }
  }
};

export default usbApi;