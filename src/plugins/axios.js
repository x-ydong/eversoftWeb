'use strict'

import axios from 'axios'
import { Notification } from 'element-ui'
import { getToken } from './auth'

// Full config:  https://github.com/axios/axios#request-config
// axios.defaults.baseURL = process.env.baseURL || process.env.apiUrl || '';
// axios.defaults.headers.common['Authorization'] = AUTH_TOKEN;
// axios.defaults.headers.post['Content-Type'] = 'application/x-www-form-urlencoded';
//axios.defaults.baseURL = process.env.NODE_ENV === 'development' ? process.env.VUE_APP_BASE_API : window.BASE_URL

const config = {
  baseURL: process.env.NODE_ENV === 'development' ? process.env.VUE_APP_BASE_API : window.BASE_URL
  // baseURL: process.env.baseURL || process.env.apiUrl || ""
  // timeout: 60 * 1000, // Timeout
  // withCredentials: true, // Check cross-site Access-Control
}

const service = axios.create(config)

service.interceptors.request.use(
  function(config) {
    // if (getToken()) {
    //   config.headers['Authorization'] = getToken() // 让每个请求携带自定义token
    // }
    //const dbname = sessionStorage.getItem('dbName')
    // if (dbname) {
    //   config.headers['dbname'] = dbname
    // }
    const tenantId = sessionStorage.getItem('tenant')
    if (tenantId) {
      config.headers['tenant'] = tenantId
    }
    
    config.headers['Content-Type'] = 'application/json'
    return config
  },
  function(error) {
    // Do something with request error
    return Promise.reject(error)
  }
)

// Add a response interceptor
service.interceptors.response.use(
  function(response) {
    const code = response.status
    // 添加--接口连接成功但是验证不通过的提示
    if (code === 200 && response.data.success === false) {
      Notification.warning({
        title: response.data.message
      })
    }
    if (code < 200 || code > 300) {
      Notification.error({
        title: response.message
      })
      return Promise.reject('error')
    } else {
      return response.data
    }
  },
  function(error) {
    let code = 0
    try {
      code = error.response.data.status
    } catch (e) {
      if (error.toString().indexOf('Error: timeout') !== -1) {
        Notification.error({
          title: '网络请求超时',
          duration: 5000
        })
        return Promise.reject(error)
      }
    }
    if (code) {
      const errorMsg = error.response.data.message
      if (errorMsg !== undefined) {
        Notification.error({
          title: errorMsg,
          duration: 5000
        })
      }
    } else {
      Notification.error({
        title: '接口请求失败',
        duration: 5000
      })
    }
    return Promise.reject(error)
  }
)

/* Plugin.install = function (Vue) {
  Vue.axios = _axios;
  window.axios = _axios;
  Object.defineProperties(Vue.prototype, {
    axios: {
      get() {
        return _axios;
      }
    },
    $axios: {
      get() {
        return _axios;
      }
    },
  });
};

Vue.use(Plugin)
 */
export default service
