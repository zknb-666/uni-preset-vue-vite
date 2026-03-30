import { device } from './src/utils/localApi.js';

async function test() {
  const res = await device.verify({
    deviceId: 'Demo3',
    password: '123456',
    name: 'Demo3'
  });
  console.log(res);
}

test();
