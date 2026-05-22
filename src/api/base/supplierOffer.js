import request from '@/utils/request'

// 表格查询
export function getTable(params) {
  return request({
    url: '/erp/supplierPricing/query',
    method: 'get',
    params
  })
}

// 保存
export function save(data) {
  return request({
    url: '/erp/supplierPricing/save',
    method: 'post',
    data
  })
}

// 停用 接口就是删除
export function del(id) {
  return request({
    url: `/erp/supplierPricing/delete?id=${id}`,
    method: 'get'
  })
}

// 查询单条
export function getOne(id) {
  return request({
    url: `/erp/supplierPricing/get?id=${id}`,
    method: 'get'
  })
}
// 获取供应商
export function getSupplier() {
  return request({
    url: `/acl/combo/supplier`,
    method: 'get'
  })
}

// 查询供应商详情
export function getSupplierDetails(id) {
  return request({
    url: '/base/supplier/' + id,
    method: 'get'
  })
}

// 获取瓦别下拉框
export function getCorrugatedStateSelect() {
  return request({
    url: '/acl/combo/corrugated',
    method: 'get'
  })
}

