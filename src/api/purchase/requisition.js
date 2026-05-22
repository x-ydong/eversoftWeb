import request from '@/utils/request'
import qs from 'qs'

// 请购单查询
export function requisitionQuery(data) {
  return request({
    url: '/erp/purchase_requisition/query?' + qs.stringify(data, { indices: false }),
    method: 'get',
    // params: data
  })
}

// 请购单保存
export function requisitionSave(data) {
  return request({
    url: '/erp/purchase_requisition/save',
    method: 'post',
    data: data
  })
}
// 作废
export function requisitionInvalid(data) {
  return request({
    url: '/erp/purchase_requisition/invalid',
    method: 'get',
    params: data
  })
}
// 审核
export function requisitionReview(data) {
  return request({
    url: '/erp/purchase_requisition/review',
    method: 'post',
    data: data
  })
}
// 反审核
export function requisitionUnreview(data) {
  return request({
    url: '/erp/purchase_requisition/unreview',
    method: 'get',
    params: data
  })
}

// 根据ID查询
export function requisitionGetById(data) {
  return request({
    url: '/erp/purchase_requisition/get',
    method: 'get',
    params: data
  })
}

// 查询请购状态
export function requisitionState(data) {
  return request({
    url: '/erp/purchase_requisition/requisitionState?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}
// 获取上查下查数据
export function getDownUpData(data) {
  return request({
    url: '/erp/purchase_requisition/relatedOrders?'+ qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}

