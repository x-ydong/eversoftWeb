import request from '@/utils/request'
import qs from 'qs'
// 单据查询
export function findCustomer(data) {
  return request({
    url: '/erp/verify/findCustomer?' + qs.stringify(data),
    method: 'get',
    data
  })
}

// 对账
export function customerVerify(data) {
  return request({
    url: '/erp/verify/customerVerify',
    method: 'post',
    data
  })
}
// 取消对账
export function unCustomerVerify(data) {
  return request({
    url: '/erp/verify/unCustomerVerify',
    method: 'post',
    data
  })
}

