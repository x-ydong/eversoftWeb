import request from '@/utils/request'
import qs from 'qs'

export function adjustmentDetail(id) {
  return request({
    url: '/erp/adjustment/get?id=' + id,
    method: 'get',
  })
}

// 作废
export function adjustmentInvalid(id) {
  return request({
    url: '/erp/adjustment/invalid?id=' + id,
    method: 'get',
  })
}

// 查询
export function adjustmentQuery(data) {
  return request({
    url: '/erp/adjustment/query?'+ qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

// 审核 
export function adjustmentReview(data) {
  return request({
    url: '/erp/adjustment/review',
    method: 'post',
    data
  })
}

// 保存or更新
export function adjustmentSave(data) {
  return request({
    url: '/erp/adjustment/save',
    method: 'post',
    data
  })
}

// 反审核
export function adjustmentUnreview(id) {
  return request({
    url: '/erp/adjustment/unreview?id=' + id,
    method: 'get'
  })
}

