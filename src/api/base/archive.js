import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/base/archive',
    method: 'post',
    data
  })
}

export function del(ids) {
  return request({
    url: '/base/archive',
    method: 'delete',
    data: ids
  })
}

export function edit(data) {
  return request({
    url: '/base/archive',
    method: 'put',
    data
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/base/archive/table',
    method: 'get'
  })
}

// 样稿类型
export function getProofings() {
  return request({
    url: '/base/archive/getProofings',
    method: 'get'
  })
}
// 根据id获取详情
export function detailPage(id) {
  return request({
    url: `/base/archive/${id}`,
    method: 'get'
  })
}

export function workCreate(data) {
  return request({
    url: '/base/archive/workcreate',
    method: 'post',
    data
  })
}
export default { add, edit, del, tableColumn, getProofings, workCreate, detailPage }
