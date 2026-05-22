import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/base/work-line',
    method: 'post',
    data
  })
}

export function query(params) {
  return request({
    url: '/base/work-line',
    method: 'get',
    params
  })
}

export function edit(data) {
  return request({
    url: '/base/work-line',
    method: 'put',
    data
  })
}

export function del(ids) {
  return request({
    url: '/base/work-line',
    method: 'delete',
    data: ids
  })
}

export function queryById(id) {
  return request({
    url: `/base/work-line/${id}`,
    method: 'get'
  })
}

export function disabled(id) {
  return request({
    url: '/base/work-line/disabled?id=' + id,
    method: 'get'
  })
}

export function enabled(id) {
  return request({
    url: '/base/work-line/enabled?id=' + id,
    method: 'get'
  })
}

export function queryAll(params) {
  return request({
    url: '/base/work-line/queryAll',
    method: 'get',
    params
  })
}

export function getCraftData(id) {
  return request({
    url: `/base/work-line/${id}`,
    method: 'get'
  })
}
export function tableColumn() {
  return request({
    url: '/base/work-line/table',
    method: 'get'
  })
}

export default {
  tableColumn,
  queryAll, enabled, disabled, queryById, add, edit, del, query,
  getCraftData
}
