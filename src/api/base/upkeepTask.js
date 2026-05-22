import request from '@/utils/request'
import qs from 'qs'

// 根据ID查询 
export function planGet(id) {
  return request({
    url: '/erp/maintenanceTask/get?id=' + id,
    method: 'get'
  })
}



// 查询保养任务单 
export function planQuery(params) {
  return request({
    url: '/erp/maintenanceTask/query' + '?' + qs.stringify(params, {
      indices: false
    }),
    method: 'get'
  })
}

// 是否提醒 
export function planRemind(id) {
  return request({
    url: '/erp/maintenanceTask/remind?id=' + id,
    method: 'post'
  })
}


// 保存or更新 
export function planSave(data) {
  return request({
    url: '/erp/maintenanceTask/save',
    method: 'post',
    data
  })
}
// 审核
export function planReview(data){
  return request({
    url:'/erp/maintenanceTask/review',
    method: 'post',
    data
  })
}

// 反审核
export function planUnreview(id){
  return request({
    url:`/erp/maintenanceTask/auditee?id=${id}`,
    method: 'post',
  })
}



// 作废
export function taskDel(id){
  return request({
    url:'/erp/maintenanceTask/invalid?id=' + id,
    method: 'post'
  })
}

// 完成
export function TaskFinishe(id) {
  return request({
    url: '/erp/maintenanceTaskDetails/finish?id=' + id,
    method: 'get'
  })
}