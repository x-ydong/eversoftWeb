import request from '@/utils/request'
import qs from 'qs'
// 单据查询
export function purchaseOrderQuery(data) {
  return request({
    url: '/erp/pu-purchase-order/query?' + qs.stringify(data, { indices: false }),
    method: 'get'
    // params: data
  })
}

// 单据保存
export function purchaseOrderSave(data) {
  return request({
    url: '/erp/pu-purchase-order/save',
    method: 'post',
    data: data
  })
}
// 驳回
export function purchaseOrderRejected(data) {
  return request({
    url: '/erp/pu-purchase-order/rejected',
    method: 'get',
    params: data
  })
}
// 导入查询请购明细
export function purchaseOrderImportVo(data) {
  return request({
    url: '/erp/pu-purchase-order/importVo?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}
// 导入查询请购明细
export function corrugatedVoOrderImportVo(data) {
  return request({
    url: '/erp/pu-purchase-order/corrugatedVo?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

// 审核
export function purchaseOrderReview(data) {
  return request({
    url: '/erp/pu-purchase-order/review',
    method: 'post',
    data: data
  })
}
// 反审核
export function purchaseOrderUnreview(data) {
  return request({
    url: '/erp/pu-purchase-order/unreview',
    method: 'get',
    params: data
  })
}
// 根据ID查询
export function purchaseOrderGetById(data) {
  return request({
    url: '/erp/pu-purchase-order/get',
    method: 'get',
    params: data
  })
}

// 结束单据
export function purchaseOrderOver(data) {
  return request({
    url: '/erp/pu-purchase-order/over',
    method: 'get',
    params: data
  })
}

// 审批
export function purchaseOrderApprove(data) {
  return request({
    url: '/erp/pu-purchase-order/approve?id=' + data,
    method: 'get'
  })
}

// 反审批
export function purchaseOrderUnApprove(data) {
  return request({
    url: '/erp/pu-purchase-order/unApprove?id=' + data,
    method: 'get'
  })
}
// 报价查询接口
export function getPricing(id) {
  return request({
    url: '/erp/supplierPricing/pricing?id=' + id,
    method: 'get'
  })
}
// 查询供应商详情
export function getSupplierDetails(id) {
  return request({
    url: '/base/supplier/' + id,
    method: 'get'
  })
}

// 反完成
export function unFinish(id){
  return request({
    url: '/unfinish?' + id,
    method: 'get'
  })
}
// 获取上查下查数据
export function getDownUpData(data) {
  return request({
    url: '/erp/pu-purchase-order/relatedOrders?'+ qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}
