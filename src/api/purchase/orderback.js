import request from '@/utils/request'
import qs from 'qs'
// 单据查询
export function purchaseOrderBackQuery(data) {
  return request({
    url: '/erp/purchase_order_back/query?' + qs.stringify(data, { indices: false }),
    method: 'get',
    // params: data
  })
}

// 单据保存
export function purchaseOrderBackSave(data) {
  return request({
    url: '/erp/purchase_order_back/save',
    method: 'post',
    data: data
  })
}
// 作废
export function purchaseOrderBackInvalid(data) {
  return request({
    url: '/erp/purchase_order_back/invalid',
    method: 'get',
    params: data
  })
}
// 导入采购单明细
export function purchaseOrderBackImportVo(data) {
  return request({
    url: '/erp/purchase_order_back/purchaseVo',
    method: 'get',
    params: data
  })
}
// 审核
export function purchaseOrderBackReview(data) {
  return request({
    url: '/erp/purchase_order_back/review',
    method: 'post',
    data: data
  })
}
// 反审核
export function purchaseOrderBackUnreview(data) {
  return request({
    url: '/erp/purchase_order_back/unreview',
    method: 'get',
    params: data
  })
}
// 根据ID查询
export function purchaseOrderBackGetById(data) {
  return request({
    url: '/erp/purchase_order_back/get',
    method: 'get',
    params: data
  })
}

