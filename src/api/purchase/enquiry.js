// 询价单
import request from '@/utils/request'
import qs from 'qs'

// 详情查询
export function enquiryGet({id}) {
  return request({
    url: '/erp/enquiry/get?id=' + id,
    method: 'get',
  })
}

// 列表查询
export function enquiryQuery(data) {
  return request({
    url: '/erp/enquiry/query?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}

// 审核
export function enquiryReview(data) {
  return request({
    url: '/erp/enquiry/review',
    method: 'post',
    data
  })
}


// 保存跟新
export function enquirySave(data) {
  return request({
    url: '/erp/enquiry/save',
    method: 'post',
    data
  })
}

// 反审核
export function enquiryUnreview({id}) {
  return request({
    url: '/erp/enquiry/unreview?id=' + id,
    method: 'get'
  })
}
