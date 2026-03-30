const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'your-secret-key';

// 中间件
app.use(cors());
app.use(bodyParser.json());

// 请求日志中间件
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// 模拟数据
const users = [
  { id: '69b01c7935062b1594499bc3', username: 'admin', password: '123', email: '', phone: '', address: '', avatar: '' }
];

const devices = [
  { deviceId: 'demo1', deviceName: 'demo1', status: 'online' },
  { deviceId: 'demo2', deviceName: 'demo2', status: 'offline' },
  { deviceId: 'demo3', deviceName: 'demo3', status: 'online', password: '123456' }
];

const matchedDevices = new Map();

const doorRecords = [
  { id: '69b01c7935062b1594499bc4', time: '2026/3/10 13:20:00', count: 5, deviceId: 'demo3' },
  { id: '69b01c7935062b1594499bc5', time: '2026/3/10 12:15:00', count: 3, deviceId: 'demo3' }
];

let doorCount = 20;
let lastResetTime = '2026/3/9 00:00:00';

// 根路径处理
app.get('/api', (req, res) => {
  console.log('API root path requested');
  res.json({
    code: 200,
    message: 'API服务运行正常',
    data: {
      version: '1.0.0',
      endpoints: {
        auth: '/api/auth/*',
        device: '/api/device/*',
        door: '/api/door/*',
        user: '/api/user/*',
        support: '/api/support/*'
      }
    }
  });
});

// 验证token中间件
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ code: 401, message: '未授权，token无效或过期' });
  }
  
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ code: 401, message: '未授权，token无效或过期' });
  }
};

// 认证相关
app.post('/api/auth/login', (req, res) => {
  console.log('Login request:', req.body);
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  
  if (!user) {
    return res.status(400).json({ code: 400, message: '用户名或密码错误' });
  }
  
  const token = jwt.sign({ userId: user.id, username: user.username }, SECRET_KEY, { expiresIn: '7d' });
  
  res.json({
    code: 200,
    message: '登录成功',
    data: {
      token,
      userInfo: {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        address: user.address
      }
    }
  });
});

app.post('/api/auth/register', (req, res) => {
  console.log('Register request:', req.body);
  const { username, password, confirmPassword } = req.body;
  
  if (password !== confirmPassword) {
    return res.status(400).json({ code: 400, message: '两次输入的密码不一致' });
  }
  
  if (users.some(u => u.username === username)) {
    return res.status(400).json({ code: 400, message: '用户名已存在' });
  }
  
  const newUser = {
    id: `user-${Date.now()}`,
    username,
    password,
    email: '',
    phone: '',
    address: '',
    avatar: ''
  };
  
  users.push(newUser);
  
  res.json({
    code: 200,
    message: '注册成功',
    data: { userId: newUser.id }
  });
});

// 设备管理
app.get('/api/device/list', verifyToken, (req, res) => {
  console.log('Device list request');
  res.json({
    code: 200,
    message: '获取成功',
    data: devices
  });
});

app.post('/api/device/verify', verifyToken, (req, res) => {
  console.log('Device verify request:', req.body);
  const { deviceId, password } = req.body;
  const device = devices.find(d => d.deviceId === deviceId);
  
  if (!device) {
    return res.status(404).json({ code: 404, message: '设备不存在' });
  }
  
  if (device.password !== password) {
    return res.status(400).json({ code: 400, message: '设备密码错误' });
  }
  
  // 保存配对信息
  matchedDevices.set(req.user.userId, {
    deviceId: device.deviceId,
    deviceName: device.deviceName,
    matchedTime: new Date().toLocaleString('zh-CN')
  });
  
  res.json({
    code: 200,
    message: '验证成功',
    data: {
      deviceId: device.deviceId,
      deviceName: device.deviceName
    }
  });
});

app.get('/api/device/matched', verifyToken, (req, res) => {
  console.log('Matched device request');
  const matchedDevice = matchedDevices.get(req.user.userId);
  
  if (!matchedDevice) {
    return res.status(404).json({ code: 404, message: '未配对设备' });
  }
  
  res.json({
    code: 200,
    message: '获取成功',
    data: matchedDevice
  });
});

app.put('/api/device/rename', verifyToken, (req, res) => {
  console.log('Device rename request:', req.body);
  const { deviceId, newName } = req.body;
  const matchedDevice = matchedDevices.get(req.user.userId);
  
  if (!matchedDevice || matchedDevice.deviceId !== deviceId) {
    return res.status(404).json({ code: 404, message: '设备不存在或未配对' });
  }
  
  const device = devices.find(d => d.deviceId === deviceId);
  if (device) {
    device.deviceName = newName;
  }
  
  matchedDevice.deviceName = newName;
  matchedDevices.set(req.user.userId, matchedDevice);
  
  res.json({
    code: 200,
    message: '重命名成功',
    data: { deviceName: newName }
  });
});

app.delete('/api/device/unpair', verifyToken, (req, res) => {
  console.log('Device unpair request:', req.body);
  const { deviceId } = req.body;
  const matchedDevice = matchedDevices.get(req.user.userId);
  
  if (!matchedDevice || matchedDevice.deviceId !== deviceId) {
    return res.status(404).json({ code: 404, message: '设备不存在或未配对' });
  }
  
  matchedDevices.delete(req.user.userId);
  
  res.json({
    code: 200,
    message: '取消配对成功'
  });
});

app.put('/api/device/change-password', verifyToken, (req, res) => {
  console.log('Device change password request:', req.body);
  const { deviceId, oldPassword, newPassword } = req.body;
  const matchedDevice = matchedDevices.get(req.user.userId);
  
  if (!matchedDevice || matchedDevice.deviceId !== deviceId) {
    return res.status(404).json({ code: 404, message: '设备不存在或未配对' });
  }
  
  const device = devices.find(d => d.deviceId === deviceId);
  if (device.password !== oldPassword) {
    return res.status(400).json({ code: 400, message: '旧密码错误' });
  }
  
  device.password = newPassword;
  
  res.json({
    code: 200,
    message: '设备密码修改成功'
  });
});

// 开门记录
app.get('/api/door/count', verifyToken, (req, res) => {
  console.log('Door count request');
  const matchedDevice = matchedDevices.get(req.user.userId);
  
  if (!matchedDevice) {
    return res.status(404).json({ code: 404, message: '未配对设备' });
  }
  
  res.json({
    code: 200,
    message: '获取成功',
    data: {
      count: doorCount,
      lastResetTime
    }
  });
});

app.post('/api/door/reset', verifyToken, (req, res) => {
  console.log('Door reset request');
  const matchedDevice = matchedDevices.get(req.user.userId);
  
  if (!matchedDevice) {
    return res.status(404).json({ code: 404, message: '未配对设备' });
  }
  
  // 保存当前开门次数
  const resetCount = doorCount;
  
  // 重置数据
  doorCount = 0;
  lastResetTime = new Date().toLocaleString('zh-CN');
  
  // 添加重置记录到历史记录
  const resetRecord = {
    id: `reset-${Date.now()}`,
    time: lastResetTime,
    count: resetCount,
    deviceId: matchedDevice.deviceId
  };
  doorRecords.unshift(resetRecord);
  
  res.json({
    code: 200,
    message: '重置成功',
    data: { resetTime: lastResetTime }
  });
});

app.get('/api/door/history', verifyToken, (req, res) => {
  console.log('Door history request');
  const matchedDevice = matchedDevices.get(req.user.userId);
  
  if (!matchedDevice) {
    return res.status(404).json({ code: 404, message: '未配对设备' });
  }
  
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 20;
  
  res.json({
    code: 200,
    message: '获取成功',
    data: {
      total: doorRecords.length,
      list: doorRecords
    }
  });
});

// 用户信息
app.get('/api/user/info', verifyToken, (req, res) => {
  console.log('User info request');
  const user = users.find(u => u.id === req.user.userId);
  
  if (!user) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }
  
  res.json({
    code: 200,
    message: '获取成功',
    data: {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      address: user.address,
      avatar: user.avatar
    }
  });
});

app.put('/api/user/update', verifyToken, (req, res) => {
  console.log('User update request:', req.body);
  const { username, email, phone, address } = req.body;
  const user = users.find(u => u.id === req.user.userId);
  
  if (!user) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }
  
  user.username = username || user.username;
  user.email = email || user.email;
  user.phone = phone || user.phone;
  user.address = address || user.address;
  
  res.json({
    code: 200,
    message: '更新成功',
    data: {
      username: user.username,
      email: user.email,
      phone: user.phone,
      address: user.address
    }
  });
});

app.put('/api/user/change-password', verifyToken, (req, res) => {
  console.log('User change password request:', req.body);
  const { oldPassword, newPassword } = req.body;
  const user = users.find(u => u.id === req.user.userId);
  
  if (!user) {
    return res.status(404).json({ code: 404, message: '用户不存在' });
  }
  
  if (user.password !== oldPassword) {
    return res.status(400).json({ code: 400, message: '旧密码错误' });
  }
  
  user.password = newPassword;
  
  res.json({
    code: 200,
    message: '密码修改成功'
  });
});

// 售后维修
app.post('/api/support/repair', verifyToken, (req, res) => {
  console.log('Support repair request:', req.body);
  const { deviceId, description, contact } = req.body;
  
  res.json({
    code: 200,
    message: '提交成功',
    data: {
      repairId: `R${Date.now()}`
    }
  });
});

app.get('/api/support/help', (req, res) => {
  console.log('Support help request');
  res.json({
    code: 200,
    message: '获取成功',
    data: {
      title: '使用帮助',
      content: '详细的使用说明...'
    }
  });
});

// MCU通信模块
// 模拟FRAM中的密码哈希值（实际项目中应该从数据库或配置文件读取）
const mcuPasswordHash = 'e10adc3949ba59abbe56e057f20f883e'; // MD5 hash of '123456'

// 模拟开门数据
let lastOpenInterval = 3600; // 秒

// 重新定义MCU路由
app.post('/api/mcu/auth', (req, res) => {
  console.log('MCU auth request:', req.body);
  const { password } = req.body;
  
  // 模拟密码哈希验证（实际项目中应该使用更安全的哈希算法）
  const crypto = require('crypto');
  const passwordHash = crypto.createHash('md5').update(password).digest('hex');
  
  if (passwordHash === mcuPasswordHash) {
    res.json({
      code: 200,
      message: '认证成功',
      data: {
        status: 'OK'
      }
    });
  } else {
    res.json({
      code: 401,
      message: '认证失败',
      data: {
        status: 'ERROR'
      }
    });
  }
});

app.get('/api/mcu/read', (req, res) => {
  console.log('MCU read request');
  
  res.json({
    code: 200,
    message: '获取成功',
    data: {
      count: doorCount,
      interval: lastOpenInterval
    }
  });
});

app.post('/api/mcu/clear', (req, res) => {
  console.log('MCU clear request');
  
  // 清空数据
  doorCount = 0;
  lastOpenInterval = 0;
  
  res.json({
    code: 200,
    message: '数据清空成功',
    data: {
      status: 'OK'
    }
  });
});

// 处理Chrome开发者工具的请求
app.get('/.well-known/appspecific/com.chrome.devtools.json', (req, res) => {
  console.log('Chrome devtools request');
  res.json({});
});

// 404处理
app.use((req, res) => {
  console.log('404 request:', req.url);
  res.status(404).json({ code: 404, message: '接口不存在' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`API documentation: http://localhost:${PORT}/api`);
});
