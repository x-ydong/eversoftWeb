import request from '@/utils/request'
import qs from 'qs'
// 单据查询
export function findOut(data) {
  return request({
    url: '/erp/verify/findOut?' + qs.stringify(data),
    method: 'get',
    data
  })
}

// 对账
export function outVerify(data) {
  return request({
    url: '/erp/verify/outVerify',
    method: 'post',
    data
  })
}
// 取消对账
export function unOutVerify(data) {
  return request({
    url: '/erp/verify/unOutVerify',
    method: 'post',
    data
  })
}

