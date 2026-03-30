const http = require('http');

// 测试MCU认证API
const authOptions = {
  hostname: 'localhost',
  port: 3001,
  path: '/api/mcu/auth',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
};

const authReq = http.request(authOptions, (res) => {
  console.log(`认证API状态码: ${res.statusCode}`);
  res.on('data', (chunk) => {
    console.log(`认证API响应: ${chunk}`);
  });
});

authReq.on('error', (e) => {
  console.error(`认证API请求错误: ${e.message}`);
});

authReq.write(JSON.stringify({ password: '123456' }));
authReq.end();

// 测试MCU读取API
setTimeout(() => {
  const readOptions = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/mcu/read',
    method: 'GET'
  };

  const readReq = http.request(readOptions, (res) => {
    console.log(`读取API状态码: ${res.statusCode}`);
    res.on('data', (chunk) => {
      console.log(`读取API响应: ${chunk}`);
    });
  });

  readReq.on('error', (e) => {
    console.error(`读取API请求错误: ${e.message}`);
  });

  readReq.end();
}, 1000);

// 测试MCU清空API
setTimeout(() => {
  const clearOptions = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/mcu/clear',
    method: 'POST'
  };

  const clearReq = http.request(clearOptions, (res) => {
    console.log(`清空API状态码: ${res.statusCode}`);
    res.on('data', (chunk) => {
      console.log(`清空API响应: ${chunk}`);
    });
  });

  clearReq.on('error', (e) => {
    console.error(`清空API请求错误: ${e.message}`);
  });

  clearReq.end();
}, 2000);
