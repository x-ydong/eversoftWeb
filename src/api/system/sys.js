import request from '@/utils/request'

// 更新任务
export function update(data) {
  return request({
    url: '/base/set',
    method: 'put',
    data
  })
}

//   机台优先
export function getMachPlan(group) {
  return request({
    url: '/base/set/MachPlanSe?group=' + group,
    method: 'get'
  })
}

//   获取所有排程
export function getAllPlan() {
  return request({
    url: '/base/set/allPlanSet',
    method: 'get'
  })
}
//   获取排产设置
export function getProduct() {
  return request({
    url: `/base/set/sysSet`,
    method: 'get'
  })
}
//   更新系统设置
export function updateProduct(data) {
  return request({
    url: `/base/set/sysSet`,
    method: 'put',
    data
  })
}
//   更新ERP设置
export function updateErp(data) {
  return request({
    url: `/erp/config/update`,
    method: 'put',
    data
  })
}

//   获取ERP设置数据
export function getErpSettingData() {
  return request({
    url: '/erp/config/queryAll',
    method: 'get'
  })
}

// 获取瓦楞设置
export function getCorrSet() {
  return request({
    url: '/base/set/corrSet',
    method: 'get'
  })
}

export function getHybrid() {
  return request({
    url: '/api/factory/hybrid',
    method: 'get'
  })
}

export default {
  getCorrSet,
  update,
  getAllPlan,
  getProduct,
  updateProduct,
  updateErp,
  getErpSettingData,
  getHybrid
}
