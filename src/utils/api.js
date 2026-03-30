// 导入本地API (不带花括号，因为 localApi.js 是 export default)
import localApi from './localApi.js';

// 统一导出为 api 对象
export const api = localApi;

export default api;