import request from '@/utils/request'

// 查询工艺类型树
export function queryProcessTypeTree() {
  return request({
    url: '/base/process-type',
    method: 'get'
  })
}

export function add(data) {
  return request({
    url: '/base/process-type',
    method: 'post',
    data
  })
}

export function edit(data) {
  return request({
    url: '/base/process-type',
    method: 'put',
    data
  })
}

export function disabled(id) {
  return request({
    url: '/base/process-type/disabled?id=' + id,
    method: 'get'
  })
}

export function enabled(id) {
  return request({
    url: '/base/process-type/enabled?id=' + id,
    method: 'get'
  })
}

// 获取全部物料类型树--懒加载
export function getProcessTypeTreeLazy(pid, enabled) {
  return request({
    url:
      '/base/process-type/lazy?pid=' +
      pid +
      `${enabled ? '' : '&enabled=' + !enabled}`,
    method: 'get'
  })
}

export function queryProcessType(params) {
  return request({
    url: '/base/process-type/queryAll',
    method: 'get',
    params
  })
}

export function querySupProcesType(ids) {
  const data = Array.of(ids)
  return request({
    url: '/base/process-type/superior',
    method: 'post',
    data
  })
}

export function queryEnabledProcesType() {
  return request({
    url: '/base/process-type/enabledType',
    method: 'get'
  })
}

export function queryWorkGroup(params) {
  return request({
    url: '/base/process-type/workGroup',
    method: 'get',
    params
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/base/process-type/table',
    method: 'get'
  })
}

// 根据工艺类型Id查询子工艺
/* export function querySubProcessByTypeId(params) {
  return request({
    url: '/base/process/processTypeId',
    method: 'get',
    params
  })
} */
export function querySubProcessByTypeId(params) {
  return request({
    url: '/base/process/children',
    method: 'get',
    params
  })
}

// 根据工作组类型获取工艺类型
export function queryProcessTypeByGroup(params) {
  return request({
    url: '/base/process-type/workGroup?workGroupEnum=' + params,
    method: 'get'
  })
}
// 根据groutype查询工艺
export function queryProcessByGrouptype(type) {
  return request({
    url: `/base/process?groupType=${type}&enabled=true`,
    method: 'get'
  })
}
// 查询所有部件工艺
export function queryPartProcessType() {
  return request({
    url: `/base/process-type/partProcessType`,
    method: 'get'
  })
}
export function getProcessType() {
  return request({
    url: `/base/dict/processType`,
    method: 'get'
  })
}
export default {
  queryEnabledProcesType,
  queryProcessTypeByGroup,
  tableColumn,
  queryWorkGroup,
  querySupProcesType,
  queryProcessType,
  getProcessTypeTreeLazy,
  enabled,
  disabled,
  queryProcessTypeTree,
  add,
  edit,
  querySubProcessByTypeId,
  queryPartProcessType,
  getProcessType
}
