
import request from '@/utils/request'
import qs from 'qs'

export function add(data) {
  return request({
    url: '/erp/permissions-check/add',
    method: 'post',
    data
  })
}

export function del(ids) {
  return request({
    url: '/base/die',
    method: 'delete',
    data: ids
  })
}

export function edit(data) {
  return request({
    url: '/erp/permissions-check/add',
    method: 'post',
    data
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/erp/permissions-check/table',
    method: 'get'
  })
}

export function queryById(id) {
  return request({
    url: `/erp/permissions-check/queryById?id=${id}`,
    method: 'get'
  })
}

export function enabled(id) {
  return request({
    url: `/erp/permissions-check/enabled?id=${id}`,
    method: 'get'
  })
}

export function disabled(id) {
  return request({
    url: `/erp/permissions-check/disabled?id=${id}`,
    method: 'get'
  })
}
export default { add, edit, del, tableColumn, queryById,enabled,disabled }
