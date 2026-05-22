import request from '@/utils/request'
import qs from 'qs'
// 单据查询
export function verifyQuery(data) {
  return request({
    url: '/erp/account-checking/query?' + qs.stringify(data),
    method: 'get',
    data
  })
}

// 根据ID查询
export function verifyGetById(id) {
  return request({
    url: `/erp/account-checking/get?id=${id}`,
    method: 'get',
  })
}
// 作废
export function verifyInvalid(data) {
  return request({
    url: '/erp/account-checking/invalid?id=' + data.id+'&reason='+data.reason,
    method: 'get',
  })
}
// 保存
export function verifySave(data) {
  return request({
    url: '/erp/account-checking/save',
    method: 'post',
    data
  })
}
// 审核
export function verifyReview(id) {
  return request({
    url: `/erp/account-checking/review?id=${id}`,
    method: 'get',
  })
}
// 反审核
export function verifyUnReview(id) {
  return request({
    url: `/erp/account-checking/unreview?id=${id}`,
    method: 'get',
  })
}

// 导入视图来源
export function invoiceResourceVo(data) {
  return request({
    url: '/erp/account-checking/vo?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}
// 单据终止
export function overTask(data) {
  return request({
    url: '/erp/account-checking/overTask?resourceType=' + data.resourceType + '&resourceDetailsId=' + data.resourceDetailsId,
    method: 'get',
  })
}

// 相关单位类型
export function contactType() {
  return request({
    url: '/acl/combo/contactType',
    method: 'get',
  })
}


