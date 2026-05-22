import request from '@/utils/request'
import qs from 'qs'

// 是否任务自动生成 
export function planAuto(id) {
  return request({
    url: '/erp/maintenancePlan/auto?id=' + id,
    method: 'post'
  })
}

// 根据ID查询 
export function planGet(id) {
  return request({
    url: '/erp/maintenancePlan/get?id=' + id,
    method: 'get'
  })
}


// 是否关联触发 
export function planLink(id) {
  return request({
    url: '/erp/maintenancePlan/link',
    method: 'post',
    data: {
      id
    }
  })
}


// 查询保养计划单 
export function planQuery(params) {
  return request({
    url: '/erp/maintenancePlan/query' + '?' + qs.stringify(params, {
      indices: false
    }),
    method: 'get'
  })
}

// 是否提醒 
export function planRemind(id) {
  return request({
    url: '/erp/maintenancePlan/remind?id=' + id,
    method: 'post'
  })
}


// 保存or更新 
export function planSave(data) {
  return request({
    url: '/erp/maintenancePlan/save',
    method: 'post',
    data
  })
}


// 开启关闭
export function onOffState(id) {
  return request({
    url: '/erp/maintenancePlan/enabled?id=' + id,
    method: 'post'
  })
}

