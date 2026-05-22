import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/base/schedul',
    method: 'post',
    data
  })
}

export function edit(data) {
  return request({
    url: '/base/schedul',
    method: 'put',
    data
  })
}

export function del(ids) {
  return request({
    url: '/base/schedul',
    method: 'delete',
    data: ids
  })
}

export function queryById(id) {
  return request({
    url: `/base/schedul/${id}`,
    method: 'get'
  })
}

export default { add, edit, del, queryById }
