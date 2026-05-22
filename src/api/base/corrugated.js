import request from '@/utils/request'
// 获取表格数据
export function getTable(params) {
  return request({
    url: `/erp/corrugatedCodeContrast/query`,
    method: 'get',
    params
  })
}
export function save(data) {
  return request({
    url: '/erp/corrugatedCodeContrast/save',
    method: 'post',
    data
  })
}

export function del(id) {
  return request({
    url: `/erp/corrugatedCodeContrast/delete?id=${id}`,
    method: 'get'
  })
}

export function getDetails(id) {
  return request({
    url: `/erp/corrugatedCodeContrast/get?id=${id}`,
    method: 'get'
  })
}
export function getSupplier() {
  return request({
    url: `/acl/combo/supplier`,
    method: 'get'
  })
}
export function getCorrugatedCode(id) {
  return request({
    url: `/acl/combo/corrugatedCode?id=${id}`,
    method: 'get'
  })
}

export default {
  getTable, save, del, getDetails, getSupplier, getCorrugatedCode
}
