import request from '@/utils/request'
// 查询部门
export function getDepts(params) {
  return request({
    url: '/acl/dept',
    method: 'get',
    params
  })
}

// 查询部门:根据ID获取同级与上级数据
export function getDeptSuperior(ids) {
  const data = Array.of(ids)
  return request({
    url: '/acl/dept/superior',
    method: 'post',
    data
  })
}

// 新增
export function add(data) {
  return request({
    url: '/acl/dept',
    method: 'post',
    data
  })
}

// 删除
export function del(ids) {
  return request({
    url: '/acl/dept',
    method: 'delete',
    data: ids
  })
}

// 编辑
export function edit(data) {
  return request({
    url: '/acl/dept',
    method: 'put',
    data
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/acl/dept/table',
    method: 'get'
  })
}
// 停用自己和所有子部门
export function disabledDept(id) {
  return request({
    url: `acl/dept/disabled?id=${id}`,
    method: 'get'
  })
}
// 启用自己和所有子部门
export function enabledDept(id) {
  return request({
    url: `/acl/dept/enabled?id=${id}`,
    method: 'get'
  })
}

// 数据缓存
export const setCache = () => {
  return request({
    url: `/acl/dept/setCashes`,
    method: 'get'
  })
}

// 工单排程里的获取部门
export const productDept = () => {
  return request({
    url: `/acl/dept/productDept`,
    method: 'get'
  })
}

// 查询部门(树)
export const deptTree = (params) => {
  return request({
    url: `/acl/dept/tree`,
    method: 'get',
    params
  })
}

export default {
  add,
  edit,
  del,
  getDepts,
  getDeptSuperior,
  disabledDept,
  enabledDept,
  setCache,
  productDept,
  deptTree
}
