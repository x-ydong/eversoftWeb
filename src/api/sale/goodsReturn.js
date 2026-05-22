import request from '@/utils/request'
import qs from 'qs'

//管理table查询
export function orderBackQuery(data) {
  return request({
    url: '/erp/sale_delivery_back/query?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

//根据id 查询table数据
export function orderBackGetQuery(data) {
  return request({
    url: '/erp/sale_delivery_back/get?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

//订单导入，订单明细数据查询
export function saleorderBackDetailsVo(data) {
  return request({
    url: '/erp/sale_delivery_back/getSaleDeliveryVo?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

// 保存/更新
export function orderBackSave(data) {
  return request({
    url: '/erp/sale_delivery_back/save',
    method: 'post',
    data
  })
}

// 审核
export function orderBackReview(data) {
  return request({
    url: '/erp/sale_delivery_back/review',
    method: 'post',
    data
  })
}

//反审核
export function orderBackUnreview(data) {
  return request({
    url: '/erp/sale_delivery_back/unreview?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

//作废
export function orderBackInvalid(data) {
  return request({
    url: '/erp/sale_delivery_back/invalid?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

//结束
export function orderBackOver(data) {
  return request({
    url: '/erp/sale_delivery_back/over?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

