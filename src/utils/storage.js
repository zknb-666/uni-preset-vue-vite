// 本地存储管理模块

// 存储键名
const STORAGE_KEYS = {
  HISTORY_RECORDS: 'door_history_records',
  MATCHED_DEVICES: 'matched_devices',
  LAST_RESET_TIME: 'last_reset_time',
  DOOR_COUNT: 'door_count'
};

// 保存历史记录
export const saveHistoryRecords = (records) => {
  try {
    uni.setStorageSync(STORAGE_KEYS.HISTORY_RECORDS, records);
    return true;
  } catch (error) {
    console.error('保存历史记录失败:', error);
    return false;
  }
};

// 获取历史记录
export const getHistoryRecords = () => {
  try {
    const records = uni.getStorageSync(STORAGE_KEYS.HISTORY_RECORDS);
    return records || [];
  } catch (error) {
    console.error('获取历史记录失败:', error);
    return [];
  }
};

// 添加历史记录
export const addHistoryRecord = (record) => {
  try {
    const records = getHistoryRecords();
    records.unshift(record);
    // 只保留最近100条记录
    if (records.length > 100) {
      records.splice(100);
    }
    return saveHistoryRecords(records);
  } catch (error) {
    console.error('添加历史记录失败:', error);
    return false;
  }
};

// 保存配对设备
export const saveMatchedDevices = (devices) => {
  try {
    uni.setStorageSync(STORAGE_KEYS.MATCHED_DEVICES, devices);
    return true;
  } catch (error) {
    console.error('保存配对设备失败:', error);
    return false;
  }
};

// 获取配对设备
export const getMatchedDevices = () => {
  try {
    const devices = uni.getStorageSync(STORAGE_KEYS.MATCHED_DEVICES);
    return devices || [];
  } catch (error) {
    console.error('获取配对设备失败:', error);
    return [];
  }
};

// 保存最后重置时间
export const saveLastResetTime = (time) => {
  try {
    uni.setStorageSync(STORAGE_KEYS.LAST_RESET_TIME, time);
    return true;
  } catch (error) {
    console.error('保存最后重置时间失败:', error);
    return false;
  }
};

// 获取最后重置时间
export const getLastResetTime = () => {
  try {
    const time = uni.getStorageSync(STORAGE_KEYS.LAST_RESET_TIME);
    return time || new Date().toLocaleString('zh-CN');
  } catch (error) {
    console.error('获取最后重置时间失败:', error);
    return new Date().toLocaleString('zh-CN');
  }
};

// 保存开门次数
export const saveDoorCount = (count) => {
  try {
    uni.setStorageSync(STORAGE_KEYS.DOOR_COUNT, count);
    return true;
  } catch (error) {
    console.error('保存开门次数失败:', error);
    return false;
  }
};

// 获取开门次数
export const getDoorCount = () => {
  try {
    const count = uni.getStorageSync(STORAGE_KEYS.DOOR_COUNT);
    return count !== null && count !== undefined ? count : 0;
  } catch (error) {
    console.error('获取开门次数失败:', error);
    return 0;
  }
};

// 清空所有数据
export const clearAllData = () => {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      uni.removeStorageSync(key);
    });
    return true;
  } catch (error) {
    console.error('清空数据失败:', error);
    return false;
  }
};

// 导出存储键名
export { STORAGE_KEYS };
