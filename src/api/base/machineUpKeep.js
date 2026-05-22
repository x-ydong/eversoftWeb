import request from '@/utils/request'
//设备保养
export function save(data) {
  return request({
    url: '/erp/upkeep/save',
    method: 'post',
    data
  })
}
// 审核
export function review(data) {
  return request({
    url: '/erp/upkeep/review',
    method: 'post',
    data
  })
}
// 反审核
export function disReview(id) {
  return request({
    url: '/erp/upkeep/unreview?id=' + id,
    method: 'get'
  })
}
//   作废
export function drop(data) {
  return request({
    url: '/erp/upkeep/invalid?id=' + data.id+'&reason='+data.reason,
    method: 'get'
  })
}
// 获取列配置
export function tableColumn() {
  return request({
    url: '/erp/upkeep/table',
    method: 'get'
  })
}
//  根据id获取
export function queryById(id) {
  return request({
    url: '/erp/upkeep/get?id=' + id,
    method: 'get'
  })
}
//  确认完成
export function confirm(id) {
  return request({
    url: '/erp/upkeepDetails/confirm?id=' + id,
    method: 'get'
  })
}

// 查询单据状态
export function queryState() {
  return request({
    url: `/mes/mach-repair/states`,
    method: 'GET'
  })
}

export default {
  review,
  disReview,
  save,
  drop,
  queryById,
  queryState,
  tableColumn,
  confirm
}
