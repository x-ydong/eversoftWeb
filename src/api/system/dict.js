import request from '@/utils/request'
// 查询数据字典
export function getDicts() {
  return request({
    url: '/base/dict',
    method: 'get'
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
    url: '/base/dict/',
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

export default { add, edit, del }
