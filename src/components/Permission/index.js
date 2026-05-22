import permission from './permission'
import cellwidth from './cellwidth'
import loadmore from './loadmore'

const install = function(Vue) {
  Vue.directive('permission', permission)
  Vue.directive('cellwidth', cellwidth)
  Vue.directive('loadmore', loadmore)
}

if (window.Vue) {
  window['permission'] = permission
  Vue.use(install); // eslint-disable-line
}

permission.install = install
export default permission
