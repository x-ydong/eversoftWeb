import request from '@/utils/request'

// 获取所有的Role
export function getAll() {
  return request({
    url: '/acl/role/all',
    method: 'get'
  })
}

// 获取所有的事件类型
export function getEvent() {
  return request({
    url: '/acl/combo/event',
    method: 'get'
  })
}

// 获取所有的管理区域
export function getRange() {
  return request({
    url: '/acl/combo/range',
    method: 'get'
  })
}



// 获取列配置
export function tableColumn() {
  return request({
    url: '/acl/role/table',
    method: 'get'
  })
}

export function add(data) {
  return request({
    url: '/acl/role',
    method: 'post',
    data
  })
}

export function get(id) {
  return request({
    url: '/acl/role/' + id,
    method: 'get'
  })
}

export function getLevel() {
  return request({
    url: 'api/role/level',
    method: 'get'
  })
}

export function del(ids) {
  return request({
    url: '/acl/role',
    method: 'delete',
    data: ids
  })
}

export function edit(data) {
  return request({
    url: '/acl/role',
    method: 'put',
    data
  })
}

/* export function editMenu(data) {
  return request({
    url: '/acl/role/menu',
    method: 'put',
    data
  })
} */

export default { add, edit, del, get, getLevel, tableColumn }
