import request from '@/utils/request'
import qs from 'qs'
// 单据查询
export function billRefundQuery(data) {
  return request({
    url: '/erp/payment_back/query?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

// 单据保存
export function billRefundSave(data) {
  return request({
    url: '/erp/payment_back/save',
    method: 'post',
    data
  })
}
// 作废
export function billRefundInvalid(data) {
  return request({
    url: '/erp/payment_back/invalid?' + qs.stringify(data, { indices: false }),
    method: 'get',
    data
  })
}
// 审核
export function billRefundReview(data) {
  return request({
    url: '/erp/payment_back/review',
    method: 'post',
    data
  })
}
// 反审核
export function billRefundUnreview(data) {
  return request({
    url: '/erp/payment_back/unreview?' + qs.stringify(data, { indices: false }),
    method: 'get',
    data
  })
}
// 根据ID查询
export function billRefundGetById(data) {
  return request({
    url: '/erp/payment_back/findById?' + qs.stringify(data, { indices: false }),
    method: 'get',
    data
  })
}

// 查询收款单
export function getRefundResourceVo(data) {
  return request({
    url: '/erp/payment_back/getRefundResourceVo?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

// 根据contactType查询相关单位列表
export function getContactListBycontactType(data) {
  return request({
    url: '/acl/combo/contact?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}