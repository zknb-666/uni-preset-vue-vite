# 后端API接口文档

## 基础信息
- **Base URL**: `https://rgfuhtclxepa.sealosbja.site/api`
- **本地URL**: `http://localhost:3000/api`
- **请求方式**: RESTful API
- **数据格式**: JSON
- **认证方式**: Bearer Token
- **服务器状态**: 运行中

## 接口地址说明
- **公网地址**: `https://rgfuhtclxepa.sealosbja.site/api`
- **本地地址**: `http://localhost:3000/api`
- **建议**: 开发环境使用本地地址，生产环境使用公网地址

## 目录
1. [认证相关](#认证相关)
2. [设备管理](#设备管理)
3. [开门记录](#开门记录)
4. [用户信息](#用户信息)
5. [售后维修](#售后维修)
6. [错误码说明](#错误码说明)

## 认证相关

### 1. 用户登录
- **接口地址**: `/auth/login`
- **请求方式**: POST
- **请求参数**:
  ```json
  {
    "username": "admin",
    "password": "123"
  }
  ```
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "登录成功",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "userInfo": {
        "id": "69b01c7935062b1594499bc3",
        "username": "admin",
        "email": "",
        "phone": "",
        "address": ""
      }
    }
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 400,
    "message": "用户名或密码错误"
  }
  ```

### 2. 用户注册
- **接口地址**: `/auth/register`
- **请求方式**: POST
- **请求参数**:
  ```json
  {
    "username": "admin",
    "password": "123",
    "confirmPassword": "123"
  }
  ```
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "注册成功",
    "data": {
      "userId": "69b01c7935062b1594499bc3"
    }
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 400,
    "message": "两次输入的密码不一致"
  }
  ```
  或
  ```json
  {
    "code": 400,
    "message": "用户名已存在"
  }
  ```

## 设备管理

### 3. 获取可配对设备列表
- **接口地址**: `/device/list`
- **请求方式**: GET
- **请求头**: `Authorization: Bearer {token}`
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": [
      {
        "deviceId": "demo1",
        "deviceName": "demo1",
        "status": "online"
      },
      {
        "deviceId": "demo2",
        "deviceName": "demo2",
        "status": "offline"
      }
    ]
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 401,
    "message": "未授权，token无效或过期"
  }
  ```

### 4. 验证设备密码
- **接口地址**: `/device/verify`
- **请求方式**: POST
- **请求头**: `Authorization: Bearer {token}`
- **请求参数**:
  ```json
  {
    "deviceId": "demo3",
    "password": "123456"
  }
  ```
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "验证成功",
    "data": {
      "deviceId": "demo3",
      "deviceName": "demo3"
    }
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 404,
    "message": "设备不存在"
  }
  ```
  或
  ```json
  {
    "code": 400,
    "message": "设备密码错误"
  }
  ```

### 5. 获取已配对设备信息
- **接口地址**: `/device/matched`
- **请求方式**: GET
- **请求头**: `Authorization: Bearer {token}`
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "deviceId": "demo3",
      "deviceName": "demo3",
      "matchedTime": "2026-03-10 13:25:00"
    }
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 404,
    "message": "未配对设备"
  }
  ```

### 6. 重命名设备
- **接口地址**: `/device/rename`
- **请求方式**: PUT
- **请求头**: `Authorization: Bearer {token}`
- **请求参数**:
  ```json
  {
    "deviceId": "demo3",
    "newName": "新设备名称"
  }
  ```
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "重命名成功",
    "data": {
      "deviceName": "新设备名称"
    }
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 404,
    "message": "设备不存在或未配对"
  }
  ```

### 7. 取消设备配对
- **接口地址**: `/device/unpair`
- **请求方式**: DELETE
- **请求头**: `Authorization: Bearer {token}`
- **请求参数**:
  ```json
  {
    "deviceId": "demo3"
  }
  ```
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "取消配对成功"
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 404,
    "message": "设备不存在或未配对"
  }
  ```

### 8. 修改设备密码
- **接口地址**: `/device/change-password`
- **请求方式**: PUT
- **请求头**: `Authorization: Bearer {token}`
- **请求参数**:
  ```json
  {
    "deviceId": "demo3",
    "oldPassword": "123456",
    "newPassword": "newpassword456"
  }
  ```
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "设备密码修改成功"
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 404,
    "message": "设备不存在或未配对"
  }
  ```
  或
  ```json
  {
    "code": 400,
    "message": "旧密码错误"
  }
  ```

## 开门记录

### 9. 获取开门次数
- **接口地址**: `/door/count`
- **请求方式**: GET
- **请求头**: `Authorization: Bearer {token}`
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "count": 20,
      "lastResetTime": "2026-03-09"
    }
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 404,
    "message": "未配对设备"
  }
  ```

### 10. 重置开门次数
- **接口地址**: `/door/reset`
- **请求方式**: POST
- **请求头**: `Authorization: Bearer {token}`
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "重置成功",
    "data": {
      "resetTime": "2026-03-10"
    }
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 404,
    "message": "未配对设备"
  }
  ```

### 11. 获取历史记录
- **接口地址**: `/door/history`
- **请求方式**: GET
- **请求头**: `Authorization: Bearer {token}`
- **请求参数**:
  - `page`: 页码（可选，默认1）
  - `pageSize`: 每页数量（可选，默认20）
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "total": 100,
      "list": [
        {
          "id": "69b01c7935062b1594499bc4",
          "time": "2026-03-10 13:20",
          "count": 5,
          "deviceId": "demo3"
        },
        {
          "id": "69b01c7935062b1594499bc5",
          "time": "2026-03-10 12:15",
          "count": 3,
          "deviceId": "demo3"
        }
      ]
    }
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 404,
    "message": "未配对设备"
  }
  ```

## 用户信息

### 12. 获取用户信息
- **接口地址**: `/user/info`
- **请求方式**: GET
- **请求头**: `Authorization: Bearer {token}`
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "id": "69b01c7935062b1594499bc3",
      "username": "admin",
      "email": "",
      "phone": "",
      "address": "",
      "avatar": ""
    }
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 404,
    "message": "用户不存在"
  }
  ```

### 13. 更新用户资料
- **接口地址**: `/user/update`
- **请求方式**: PUT
- **请求头**: `Authorization: Bearer {token}`
- **请求参数**:
  ```json
  {
    "username": "admin",
    "email": "admin@example.com",
    "phone": "13800138000",
    "address": "北京市朝阳区"
  }
  ```
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "更新成功",
    "data": {
      "username": "admin",
      "email": "admin@example.com",
      "phone": "13800138000",
      "address": "北京市朝阳区"
    }
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 404,
    "message": "用户不存在"
  }
  ```

### 14. 修改用户密码
- **接口地址**: `/user/change-password`
- **请求方式**: PUT
- **请求头**: `Authorization: Bearer {token}`
- **请求参数**:
  ```json
  {
    "oldPassword": "123",
    "newPassword": "newpassword123"
  }
  ```
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "密码修改成功"
  }
  ```
- **失败返回**:
  ```json
  {
    "code": 404,
    "message": "用户不存在"
  }
  ```
  或
  ```json
  {
    "code": 400,
    "message": "旧密码错误"
  }
  ```

## 售后维修

### 15. 售后维修
- **接口地址**: `/support/repair`
- **请求方式**: POST
- **请求头**: `Authorization: Bearer {token}`
- **请求参数**:
  ```json
  {
    "deviceId": "demo3",
    "description": "设备无法正常开门",
    "contact": "13800138000"
  }
  ```
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "提交成功",
    "data": {
      "repairId": "R20260310132500"
    }
  }
  ```

### 16. 帮助文档
- **接口地址**: `/support/help`
- **请求方式**: GET
- **成功返回**:
  ```json
  {
    "code": 200,
    "message": "获取成功",
    "data": {
      "title": "使用帮助",
      "content": "详细的使用说明..."
    }
  }
  ```

## 错误码说明

| 错误码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权，token无效或过期 |
| 403 | 权限不足 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

## 接口调用示例

### 登录获取Token
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"123"}'
```

### 使用Token调用需要认证的接口
```bash
curl -X GET http://localhost:3000/api/device/list \
  -H "Authorization: Bearer {token}"
```

## 注意事项
1. 所有需要认证的接口都需要在请求头中携带 `Authorization: Bearer {token}`
2. Token在用户登录成功后返回，需要保存在本地存储中
3. 设备密码验证失败5次后，需要联系商家重置
4. 所有时间格式统一使用 `YYYY-MM-DD HH:mm:ss`
5. 分页接口从第1页开始
6. 服务器运行在 `http://localhost:3000`
