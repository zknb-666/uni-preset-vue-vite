<script>
import usbApi from '@/utils/usbBridge.js';

export default {
  onLaunch: function () {
    console.log('App Launch');
    const initResult = usbApi.init();
    console.log('USB API Init result:', initResult);
  },
  onShow: function () {
    console.log('App Show');
  },
  onHide: function () {
    console.log('App Hide');
  },
  onUnload: function () {
    console.log('App Unload');
  }
}
</script>

<style>
/*每个页面公共css */
</style>
