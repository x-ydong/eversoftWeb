import request from '@/utils/request'
import qs from 'qs'

// 管理列表查询
export function invoiceQuery(data) {
  return request({
    url: '/erp/invoice/query?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

// 根据ID查询
export function invoiceFindById(data) {
  return request({
    url: '/erp/invoice/findById?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

// 作废
export function invoiceInvalid(data) {
  return request({
    url: '/erp/invoice/invalid?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

// 导入视图来源
export function invoiceResourceVo(data) {
  return request({
    url: '/erp/invoice/invoiceResourceVo?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

// 审核
export function invoiceReview(data) {
  return request({
    url: '/erp/invoice/review',
    method: 'post',
    data: data
  })
}

// 保存or更新
export function invoiceSave(data) {
  return request({
    url: '/erp/invoice/save',
    method: 'post',
    data: data
  })
}

// 反审核
export function invoiceUnreview(data) {
  return request({
    url: '/erp/invoice/unreview?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}
// 获取上查下查数据
export function getDownUpData(data) {
  return request({
    url: '/erp/invoice/relatedOrders?'+ qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}
