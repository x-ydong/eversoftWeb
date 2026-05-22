import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/base/supplier',
    method: 'post',
    data
  })
}

export function del(ids) {
  return request({
    url: '/base/supplier',
    method: 'delete',
    data: ids
  })
}

export function edit(data) {
  return request({
    url: '/base/supplier',
    method: 'put',
    data
  })
}
export function getDetails(id) {
  return request({
    url: '/base/supplier/' + id,
    method: 'get'
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/base/supplier/table',
    method: 'get'
  })
}

// 获取客户类型
export function getSupplierType() {
  return request({
    url: '/base/supplier/supplierType',
    method: 'get'
  })
}

// 获取业务员
export function getCounterman() {
  return request({
    url: '/acl/user/queryAllBusinessPeople',
    method: 'get'
  })
}

// 新增联系人
export function addLink(data) {
  return request({
    url: '/base/friend-contact',
    method: 'post',
    data
  })
}

// 修改联系人
export function editLink(data) {
  return request({
    url: '/base/friend-contact',
    method: 'put',
    data
  })
}

// 根据客户id查询联系人
export function queryLinkById(id) {
  return request({
    url: `/base/friend-contact/friendId/${id}`,
    method: 'get'
  })
}

// 根据id查询联系人
export function getLinkById(id) {
  return request({
    url: `/base/friend-contact/${id}`,
    method: 'get'
  })
}

// 获取下拉框
export function getCustomers() {
  return request({
    url: '/acl/combo/supplier',
    method: 'get'
  })
}
// 获取全部子公司的列表
export function subCustomer(id) {
  return request({
    url: '/acl/combo/subSupplier?id=' + id,
    method: 'get'
  })
}

// 保存指定公司的子公司
export function saveByParent(params) {
  return request({
    url: '/base/supplier/saveByParent',
    method: 'get',
    params
  })
}

// 删除指定公司的子公司
export function deleteByParent(id) {
  return request({
    url: '/base/supplier/deleteByParent?id=' + id,
    method: 'get'
  })
}
// 删除文件
export function deleteFile(id, path) {
  return request({
    url: `/base/supplier/deleteFile/?id=${id}&filePath=${path}`,
    method: 'post'
  })
}
export default { getLinkById, add, edit, del, tableColumn, getSupplierType, getCounterman, addLink, editLink, queryLinkById, getCustomers, saveByParent, deleteByParent, subCustomer, getDetails, deleteFile }
