import request from '@/utils/request'
import qs from 'qs'

// 表格列表查询
export function invoiceApplyQuery(data) {
  return request({
    url: '/erp/invoiceApply/query?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

// 根据ID查询
export function invoiceFindById(data) {
  return request({
    url: '/erp/invoiceApply/findById?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

// 作废
export function invoiceApplyInvalid(data) {
  return request({
    url: '/erp/invoiceApply/invalid?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

// 导入视图来源
export function invoiceResourceVo(data) {
  return request({
    url: '/erp/invoiceApply/invoiceResourceVo?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

// 审核
export function invoiceReview(data) {
  return request({
    url: '/erp/invoiceApply/review',
    method: 'post',
    data: data
  })
}

// 保存or更新
export function invoiceSave(data) {
  return request({
    url: '/erp/invoiceApply/save',
    method: 'post',
    data: data
  })
}

// 反审核
export function invoiceUnreview(data) {
  return request({
    url: '/erp/invoiceApply/unreview?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}
