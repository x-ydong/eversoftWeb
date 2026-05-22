import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/base/outsourcer',
    method: 'post',
    data
  })
}

export function del(ids) {
  return request({
    url: '/base/outsourcer',
    method: 'delete',
    data: ids
  })
}

export function edit(data) {
  return request({
    url: '/base/outsourcer',
    method: 'put',
    data
  })
}
export function getDetails(id) {
  return request({
    url: '/base/outsourcer/' + id,
    method: 'get'
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/base/outsourcer/table',
    method: 'get'
  })
}

// 获取客户类型
export function getOutsourcerType() {
  return request({
    url: '/base/outsourcer/outsourcerType',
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
export function getOutSourcer() {
  return request({
    url: '/acl/combo/outsourcer',
    method: 'get'
  })
}
// 删除文件
export function deleteFile(id, path) {
  return request({
    url: `/base/outsourcer/deleteFile/?id=${id}&filePath=${path}`,
    method: 'post'
  })
}

export default { getLinkById, add, edit, del, tableColumn, getOutsourcerType, getCounterman, addLink, editLink, queryLinkById, getOutSourcer, getDetails, deleteFile }
