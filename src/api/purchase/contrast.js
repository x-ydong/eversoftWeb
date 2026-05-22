// 比价
import request from '@/utils/request'
import qs from 'qs'

// 详情查询
export function contrastGet({id}) {
  return request({
    url: '/erp/contrast/get?id=' + id,
    method: 'get',
  })
}

// 列表查询
export function contrastQuery(data) {
  return request({
    url: '/erp/contrast/query?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}

// 导入查询
export function queryEnquiryDetailsVo(data) {
  return request({
    url: '/erp/contrast/queryEnquiryDetailsVo?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}


// 审核
export function contrastReview(data) {
  return request({
    url: '/erp/contrast/review',
    method: 'post',
    data
  })
}


// 保存跟新
export function contrastSave(data) {
  return request({
    url: '/erp/contrast/save',
    method: 'post',
    data
  })
}

// 反审核
export function contrastUnreview({id}) {
  return request({
    url: '/erp/contrast/unreview?id=' + id,
    method: 'get'
  })
}
