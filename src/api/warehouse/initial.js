import request from '@/utils/request'
import qs from 'qs'

//库存
export function checkVoucherQueryList(data) {
  return request({
    url: '/erp/check-voucher/query?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

//期初录入完毕
export function storageBalance(data) {
  return request({
    url: '/erp/beginningBalance/inStorage?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

//列表查询
export function inventoryQuery(data) {
  return request({
    url: '/erp/beginningBalance/query',
    method: 'post',
    data: data
  })
}


//客户部分
//列表查询
export function customerQuery(data) {
  return request({
    url: '/erp/customer_balance/query',
    method: 'post',
    data: data
  })
}

//期初录入完毕
export function customerBalance(data) {
  return request({
    url: '/erp/customer_balance/balance?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}




//供应商部分
//列表查询
export function supplierQuery(data) {
  return request({
    url: '/erp/supplier_balance/query',
    method: 'post',
    data: data
  })
}
//期初录入完毕
export function supplierBalance(data) {
  return request({
    url: '/erp/supplier_balance/balance?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

//获取结余配置
export function configValue(data) {
  return request({
    url: '/erp/config/getValue?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
} 

// 导出导出期初模板
export const download = '/erp/beginningBalance/download'
