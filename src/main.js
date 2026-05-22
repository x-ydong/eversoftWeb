import Vue from 'vue'

import Cookies from 'js-cookie'

import 'normalize.css/normalize.css'
import 'umy-ui/lib/theme-chalk/index.css';// 引入样式
import UmyUi from 'umy-ui'

import Element from 'element-ui'
require('vue-tour/dist/vue-tour.css')
import mavonEditor from 'mavon-editor'
import 'mavon-editor/dist/css/index.css'
import VueTour from 'vue-tour'
// 数据字典
import dict from './components/Dict'

// 权限指令
import permission from './components/Permission'
import './assets/styles/element-variables.scss'
// global css
import './assets/styles/index.scss'

// 代码高亮
import VueHighlightJS from 'vue-highlightjs'
import 'highlight.js/styles/atom-one-dark.css'

import App from './App'
import store from './store'
import router from './router/routers'

import './assets/icons' // icon
import './router/index' // permission control
import 'echarts-gl'
import layer from 'vl-layer'
import 'vl-layer/vl-layer.css';

import BlSelect from 'bl-select'
// 选择table数据进行导出
import Blob from '@/utils/Blob.js'
import Export2Excel from '@/utils/Export2Excel.js'

//toFixed兼容方法，四舍五入
Number.prototype.toFixed = function (len) {
  if (len > 20 || len < 0) {
    throw new RangeError('toFixed() digits argument must be between 0 and 20');
  }
  // .123转为0.123
  var number = Number(this);
  if (isNaN(number) || number >= Math.pow(10, 21)) {
    return number.toString();
  }
  if (typeof (len) == 'undefined' || len == 0) {
    return (Math.round(number)).toString();
  }
  var result = number.toString(),
    numberArr = result.split('.');

  if (numberArr.length < 2) {
    //整数的情况
    return parseFloat(result);
  }
  var intNum = numberArr[0], //整数部分
    deciNum = numberArr[1],//小数部分
    lastNum = deciNum.substr(len, 1);//最后一个数字

  if (deciNum.length == len) {
    //需要截取的长度等于当前长度
    return parseFloat(result);
  }
  if (deciNum.length < len) {
    //需要截取的长度大于当前长度 1.3.toFixed(2)
    return parseFloat(result)
  }
  //需要截取的长度小于当前长度，需要判断最后一位数字
  result = intNum + '.' + deciNum.substr(0, len);
  if (parseInt(lastNum, 10) >= 5) {
    //最后一位数字大于5，要进位
    var times = Math.pow(10, len); //需要放大的倍数
    var changedInt = Number(result.replace('.', ''));//截取后转为整数
    var fu = 1 / changedInt < 0;// 为true 时，则 changedInt < 0 或者 changedInt = -0,否则为正数或等于0
    if (fu) {
      changedInt--;//整数进位
    } else {
      changedInt++;//整数进位
    }
    changedInt /= times;//整数转为小数，注：有可能还是整数
    result = parseFloat(changedInt + '');
  }
  return parseFloat(result);
}

Vue.use(UmyUi);
Vue.use(BlSelect)
Vue.use(VueTour)
Vue.use(VueHighlightJS)
Vue.use(mavonEditor)
Vue.use(permission)
Vue.use(dict)
Vue.use(Element, {
  size: Cookies.get('size') || 'small' // set element-ui default size
})
Vue.prototype.$layer = layer(Vue)

Vue.config.productionTip = false

new Vue({
  el: '#app',
  router,
  store,
  render: h => h(App)
})
