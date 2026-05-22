import request from '@/utils/request'
import qs from 'qs'
// 单据查询
export function findSupplier(data) {
  return request({
    url: '/erp/verify/findSupplier?' + qs.stringify(data),
    method: 'get',
    data
  })
}

// 对账
export function supplierVerify(data) {
  return request({
    url: '/erp/verify/supplierVerify',
    method: 'post',
    data
  })
}
// 取消对账
export function unSupplierVerify(data) {
  return request({
    url: '/erp/verify/unSupplierVerify',
    method: 'post',
    data
  })
}

