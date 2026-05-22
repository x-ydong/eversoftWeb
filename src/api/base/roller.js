import request from '@/utils/request'
import qs from 'qs'
export function add(data) {
  return request({
    url: '/base/roller',
    method: 'post',
    data
  })
}

export function del(ids) {
  return request({
    url: '/base/roller',
    method: 'delete',
    data: ids
  })
}

export function edit(data) {
  return request({
    url: '/base/roller',
    method: 'put',
    data
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/base/roller/table',
    method: 'get'
  })
}

export function getRollerTableDate(params) {
  return request({
    url: '/base/roller/page'+ '?' + qs.stringify(params, { indices: false }),
    method: 'get'
  })
}

export default {
  add,
  edit,
  del,
  tableColumn,
  getRollerTableDate
}
