import request from '@/utils/request'
import qs from 'qs'
// 单据查询
export function billRefundQuery(data) {
  return request({
    url: '/erp/refund/query?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

// 单据保存
export function billRefundSave(data) {
  return request({
    url: '/erp/refund/save',
    method: 'post',
    data
  })
}
// 作废
export function billRefundInvalid(data) {
  return request({
    url: '/erp/refund/invalid?' + qs.stringify(data, { indices: false }),
    method: 'get',
    data
  })
}
// 审核
export function billRefundReview(data) {
  return request({
    url: '/erp/refund/review',
    method: 'post',
    data
  })
}
// 反审核
export function billRefundUnreview(data) {
  return request({
    url: '/erp/refund/unreview?' + qs.stringify(data, { indices: false }),
    method: 'get',
    data
  })
}
// 根据ID查询
export function billRefundGetById(data) {
  return request({
    url: '/erp/refund/get?' + qs.stringify(data, { indices: false }),
    method: 'post',
    data
  })
}

// 查询收款单
export function getRefundResourceVo(data) {
  return request({
    url: '/erp/refund/getRefundResourceVo?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}