import request from '@/utils/request'
import qs from 'qs'
// 获取物料类型树
export function getMatTypeTree() {
  return request({
    url: '/base/material-type',
    method: 'get'
  })
}
// 根据基础类型获取物料
export function getMaterialBybase(data) {
  return request({
    url: `/base/material-type/sysType`,
    method: 'post',
    data
  })
}

// 获取全部物料类型树--懒加载
export function getMatTypeTreeLazy(pid, enabled) {
  return request({
    url: '/base/material-type/lazy?pid=' + pid + `${enabled ? '' : '&enabled=' + !enabled}`,
    method: 'get'

  })
}

// 新增物料类型
export function add(data) {
  return request({
    url: '/erp/pricingConfig/save',
    method: 'post',
    data
  })
}

// 修改物料类型
export function edit(data) {
  return request({
    url: '/erp/pricingConfig/save',
    method: 'post',
    data
  })
}

// 停用物料类型
export function disabled(id) {
  return request({
    url: `/base/material-type/disabled?id=${id}`,
    method: 'get'
  })
}
// 启用物料类型
export function enabled(id) {
  return request({
    url: `/base/material-type/enabled?id=${id}`,
    method: 'get'
  })
}

export function queryMatType(params) {
  return request({
    url: '/base/material-type/queryAll',
    method: 'get',
    params
  })
}

export function querySupMatType(ids) {
  const data = Array.of(ids)
  return request({
    url: '/base/material-type/superior',
    method: 'post',
    data
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/base/material-type/table',
    method: 'get'
  })
}

export function queryBomMat() {
  return request({
    url: '/base/material-type/enabledType',
    method: 'get'
  })
}

export function importStickerCorrugated() {
  return request({
    url: '/erp/pricingConfig/importStickerCorrugated',
    method: "GET"
  })
}

export default {
  tableColumn,
  queryMatType,
  querySupMatType,
  getMatTypeTree,
  getMatTypeTreeLazy,
  add,
  edit,
  disabled,
  enabled,
  getMaterialBybase,
  queryBomMat,
  importStickerCorrugated
}
