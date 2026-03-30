const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3001;

// 中间件
app.use(cors());
app.use(bodyParser.json());

// 请求日志中间件
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// 模拟数据
let doorCount = 124;
let lastOpenInterval = 3600; // 秒

// 模拟FRAM中的密码哈希值
const mcuPasswordHash = 'e10adc3949ba59abbe56e057f20f883e'; // MD5 hash of '123456'

// MCU通信模块
app.post('/api/mcu/auth', (req, res) => {
  console.log('MCU auth request:', req.body);
  const { password } = req.body;
  
  // 模拟密码哈希验证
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

// 404处理
app.use((req, res) => {
  console.log('404 request:', req.url);
  res.status(404).json({ code: 404, message: '接口不存在' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`Test server is running on http://localhost:${PORT}`);
});
