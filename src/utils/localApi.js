/**
 * 修复版：兼容同步/异步调用，并增加多重探测
 */
import { getMatchedDevices, saveMatchedDevices } from './storage.js';

// 获取插件实例
const usbSerial = uni.requireNativePlugin('usb-serial-for-uniapp');

export const device = {
  list: async () => {
    console.log("--- [电脑端日志] 开始执行 USB 硬件扫描 ---");
    
    if (!usbSerial) {
      console.error("--- [错误] 插件加载失败，请检查 manifest.json 的插件 ID");
      return { code: 500, data: { list: [] } };
    }

    // 探测支持的方法
    const methods = Object.keys(usbSerial);
    console.log("--- [探测] 插件支持的方法清单：", JSON.stringify(methods));
    
    // 自动寻找扫描函数
    const scanMethodName = ['getUsbDevices', 'getAllDevices', 'listDevices', 'getDevices'].find(m => typeof usbSerial[m] === 'function');
    
    if (!scanMethodName) {
      console.error("--- [错误] 找不到扫描函数，请确认插件文档中的方法名");
      return { code: 500, data: { list: [] } };
    }

    return new Promise((resolve) => {
      let isResolved = false;

      // 5秒强制超时，防止界面卡死
      const timer = setTimeout(() => {
        if (!isResolved) {
          isResolved = true;
          console.error("--- [超时] 插件未能在5秒内返回数据，请检查是否有其他App占用了USB");
          resolve({ code: 408, message: '超时', data: { list: [] } });
        }
      }, 5000);

      try {
        console.log(`--- [执行] 正在尝试调用: ${scanMethodName}`);
        
        // 执行扫描
        const result = usbSerial[scanMethodName]((res) => {
          // 异步回调逻辑
          if (isResolved) return;
          isResolved = true;
          clearTimeout(timer);
          
          console.log("--- [成功] 插件异步返回数据：", JSON.stringify(res));
          const list = processDeviceList(res);
          resolve({ code: 200, data: { list } });
        });

        // 兼容性处理：如果函数直接返回了结果（同步调用）
        if (result && !isResolved) {
          isResolved = true;
          clearTimeout(timer);
          console.log("--- [成功] 插件同步返回数据：", JSON.stringify(result));
          const list = processDeviceList(result);
          resolve({ code: 200, data: { list } });
        }
        
      } catch (err) {
        if (!isResolved) {
          isResolved = true;
          clearTimeout(timer);
          console.error("--- [崩溃] 调用插件时发生异常：", err);
          resolve({ code: 500, data: { list: [] } });
        }
      }
    });
  }
};

/**
 * 内部工具：规范化设备列表数据
 */
function processDeviceList(raw) {
  // 兼容不同的返回格式：有的插件返回 {devices: []}，有的直接返回 []
  const devices = raw.devices || (Array.isArray(raw) ? raw : []);
  return devices.map(dev => ({
    id: (dev.deviceId || Math.random()).toString(),
    // 移除 VID 限制，先保证能看到任何设备
    name: dev.vendorId === 1155 || dev.vendorId === 1157 ? 'STM32 智能设备' : `USB设备 (VID:${dev.vendorId})`,
    vendorId: dev.vendorId,
    productId: dev.productId,
    status: 'online'
  }));
}

const localApi = {
  device,
  auth: { login: async () => ({ code: 200, data: { token: 'local' } }) }
};

export default localApi;