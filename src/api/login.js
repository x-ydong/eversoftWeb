import request from '@/utils/request'

// 获取登录页下拉框工厂列表
export function getFactoryList() {
  return request({
    url: '/api/factory/list',
    method: 'get'
  })
}
// 新建工厂
export function addFactory(data) {
  return request({
    url: '/register/factory',
    method: 'post',
    data
  })
}

// 登录
export function login(username, password, factory) {
  return request({
    url: '/login',
    // url: '/toLogin/login',
    method: 'post',
    data: {
      factory,
      username,
      password
    }
  })
}

// 获取用户信息
export function getInfo() {
  return request({
    url: '/info',
    method: 'get'
  })
}

// 退出--无操作
export function logout() {
  return request({
    url: '/logout',
    method: 'post'
  })
}
// 获取用户布局
export function layoutData() {
  return request({
    url: '/erp/layout-user/getByUserId',
    method: 'get'
  })
}
// 重置当前用户布局
export function RestoreLayoutData() {
  return request({
    url: '/erp/layout-user/resetCurrentUser',
    method: 'get'
  })
}
// 重置所有用户布局
export function ResetAllUsersLayoutData() {
  return request({
    url: `/erp/layout-user/resetAllUsers`,
    method: 'get'
  })
}
//更新当前用户布局
export function UpdateCurrentUser() {
  return request({
    url: `/erp/layout-user/updateCurrentUser`,
    method: 'get'
  })
}


// 保存布局数据
export function SaveLayoutData(data) {
  return request({
    url: '/erp/layout-user/saveOrUpdate',
    method: 'post',
    data
  })
}

export function queryDoc(docId, layoutId) {
  return request({
    url: `/acl/layout/queryDoc?docId=${docId}&layoutId=${layoutId}`,
    method: 'get'
  })
}

export function layoutGet(id) {
  return request({
    url: '/acl/layout/get?id=' + id,
    method: 'get'
  })
}

export function updateDoc(data) {
  return request({
    url: '/acl/layout/updateDoc',
    method: 'put',
    data
  })
}

// 是否是saas
export function getIsSaas() {
  return request({
    url: '/license/isSaas',
    method: 'get'
  })
}

export function getInitInstance() {
  return request({
    url: '/license/initInstance',
    method: 'get'
  })
}
// 登陆页面授权
export function authorization(params) {
  return request({
    url: '/license/authorization',
    method: 'get',
    params
  })
}
// 发送行政消息
export function sendOfficerMassage(id) {
  return request({
    url: '/message/sendOfficerMassage?userId=' + id,
    method: 'post'
  })
}
// 登陆调用
export function mqttInit() {
  return request({
    url: '/mqtt/init',
    method: 'get'
  })
}

// 强制刷新当前用户布局
export function ForceRefreshLayoutData() {
  return request({
    url: '/erp/layout-user/forceRefreshLayout',
    method: 'get'
  })
}

