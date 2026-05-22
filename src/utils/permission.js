import store from '@/store'
/**
 * @param {Array} value
 * @returns {Boolean}
 * @example see @/views/permission/directive.vue
 */
export default function checkPermission(value) {
  if (value && value instanceof Array && value.length > 0) {
    const roles = store.getters && store.getters.roles
    const permissionRoles = value
    const hasPermission = roles.some(role => {
      return permissionRoles.includes(role)
    })

    if (!hasPermission) {
      return false
    }
    return true
  } else {
    console.error(`need roles! Like v-permission="['admin','editor']"`)
    return false
  }
}

/**
 * 获取是否为超级管理
 * @returns true/false
 */
export function isAdmin() {
  const permission = JSON.parse(sessionStorage.getItem('permission'))
  if(permission && permission.length > 0) {
    return false
  }else{
    return true
  }
}

/**
 * 按钮权限组
 * @param {*} btnList 按钮列表
 * @param {*} permissionName 按钮权限名字
 */
export function buttonDataPermission(btnList, permissionName) {
  const sessionPermission = JSON.parse(sessionStorage.getItem('permission')) // 获取权限列表

  if (!isAdmin()) {
    const noPermission = btnList.filter((item) => {
      return !item[permissionName];
    });
    const permissions = []
    btnList.forEach((btnItem, btnIndex) => {
      sessionPermission.forEach((item, index) => {
        if (btnItem[permissionName] == item) {
          permissions.push(btnList[btnIndex])
        }
      })
    });
    return [...noPermission, ...permissions]
  }
  return btnList
}

/**
 * 单个按钮
 * @param {*} permissionName 权限名
 * @returns false/true
 */
export function buttonPermission(permissionName) {
  const sessionPermission = JSON.parse(sessionStorage.getItem('permission')) // 获取权限列表
  if (!isAdmin()) {
    return sessionPermission.find((item) => item == permissionName);
  }
  return true
}


/**
 *  只针对出入库管理按钮权限
 * @param {*} btnList 按钮列表
 * @param {*} permissionName 按钮权限名字
 * @param {*} detailPermissionName 详细权限按钮
 */
export function _warehousePermission(btnList, regExp) {
  if (isAdmin()) {
    return btnList
  }
  const sessionPermission = JSON.parse(sessionStorage.getItem('permission')) // 获取权限列表
  const rgn = new RegExp(regExp)
  const indexArray = []
  const newArray = []

  let f = sessionPermission.filter(item => {
    return rgn.test(item)
  })
  f = f.map(item => {
    // 统一小写
    return item.toLowerCase()
  })

  for (let i = 0; i < btnList.length; i++) {
    if (btnList[i].btnPermission instanceof Array && btnList[i].btnPermission.length > 0) {
      for (let j = 0; j < btnList[i].btnPermission.length; j++) {
        if (f.includes(btnList[i].btnPermission[j].toLowerCase())) {
          indexArray.push(i)
        }
      }
    } else {
      newArray.push(btnList[i])
    }
  }
  indexArray.forEach(item => {
    newArray.push(btnList[item])
  })
  return newArray
}

/**
 *  只针对出入库管理按钮权限
 * @param {*} btnPermission 权限名字
 */
export function _filterBtnPermission(btnPermission) {
  const sessionPermission = JSON.parse(sessionStorage.getItem('permission')) // 获取权限列表
  return sessionPermission.filter(c => c === btnPermission)[0] ? sessionPermission.filter(c => c === btnPermission)[0] : ''
}
