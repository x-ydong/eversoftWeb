import request from '@/utils/request'
import qs from 'qs'
// 单据查询
export function findSupplier(data) {
  return request({
    url: '/erp/verify/findTransport?' + qs.stringify(data),
    method: 'get',
    data
  })
}

// 对账
export function supplierVerify(data) {
  return request({
    url: '/erp/verify/transportVerify',
    method: 'post',
    data
  })
}
// 取消对账
export function unSupplierVerify(data) {
  return request({
    url: '/erp/verify/unTransportVerify',
    method: 'post',
    data
  })
}

