import request from '@/utils/request'

export function getMenusTree(pid) {
  return request({
    url: '/acl/menu/lazy?pid=' + pid,
    method: 'get'
  })
}

export function getMenus(params) {
  return request({
    url: '/acl/menu',
    method: 'get',
    params
  })
}

export function getMenuSuperior(ids) {
  const data = ids.length === 0 ? ids : Array.of(ids)
  return request({
    url: '/acl/menu/superior',
    method: 'post',
    data
  })
}

export function buildMenus() {
  return request({
    url: '/acl/menu/build',
    method: 'GET'
  })
}

export function add(data) {
  return request({
    url: '/acl/menu',
    method: 'post',
    data
  })
}

export function del(ids) {
  return request({
    url: '/acl/menu',
    method: 'delete',
    data: ids
  })
}

export function edit(data) {
  return request({
    url: '/acl/menu',
    method: 'put',
    data
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/acl/menu/table',
    method: 'get'
  })
}

export default { add, edit, del, getMenusTree, getMenuSuperior, getMenus }
