import request from '@/utils/request'
// 查询数据字典
export function getDicts() {
  return request({
    url: '/base/dict',
    method: 'get'
  })
}

// 查询某个字典详情
export function getDictsDetail(params) {
  return request({
    url: '/base/dict',
    method: 'get',
    params
  })
}


export function add(data) {
  return request({
    url: '/base/dict',
    method: 'post',
    data
  })
}

export function del(ids) {
  return request({
    url: '/base/dict',
    method: 'delete',
    data: ids
  })
}

export function edit(data) {
  return request({
    url: '/base/dict',
    method: 'put',
    data
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/base/dict/table',
    method: 'get'
  })
}
// 获取制版方式
export function getPlateType() {
  return request({
    url: '/base/dict/plateType',
    method: 'get'
  })
}

// 获取瓦别
export function queryCorrugated() {
  return request({
    url: '/acl/combo/corrugated',
    method: 'get'
  })
}

// 获取联机工艺
export function queryUnionPrsc() {
  return request({
    url: '/base/dict/unionProcess',
    method: 'get'
  })
}

// 禁用状态
export function getFalseEnabled(id) {
  return request({
    url: `/base/dict/deactivate?id=${id}`,
    method: 'post'
  })
}

// 启用状态
export function getTrueEnabled(id) {
  return request({
    url: `/base/dict/enable?id=${id}`,
    method: 'post'
  })
}

// 仓库下拉框
export function getWarehouse() {
  return request({
    url: '/acl/combo/warehouse',
    method: 'get'
  })
}

export default {
  add,
  edit,
  del,
  tableColumn,
  getPlateType,
  queryCorrugated,
  queryUnionPrsc,
  getFalseEnabled,
  getTrueEnabled,
  getWarehouse
}
