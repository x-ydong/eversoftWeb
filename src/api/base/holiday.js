import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/base/holiday',
    method: 'post',
    data
  })
}

export function query() {
  return request({
    url: '/base/holiday/all',
    method: 'get'
  })
}

export function queryByYear(params) {
  return request({
    url: '/base/holiday',
    method: 'get',
    params
  })
}

export function del(ids) {
  const data = Array.of(ids)
  return request({
    url: '/base/holiday',
    method: 'delete',
    data
  })
}

export default { del, add, query, queryByYear }
