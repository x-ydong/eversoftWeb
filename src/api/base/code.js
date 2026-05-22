import request from '@/utils/request'
import qs from "qs";

export function add(data) {
  return request({
    url: '/code',
    method: 'post',
    data
  })
}

export function edit(data) {
  return request({
    url: '/code',
    method: 'put',
    data
  })
}


export function getList(data) {
  return request({
    url: `/code?${qs.stringify(data, { indices: false })}`,
    method: 'get'
  })
}

export function del(ids) {
  return request({
    url: '/code',
    method: 'delete',
    data: ids
  })
}

export function queryType() {
  return request({
    url: '/base/enum/code',
    method: 'get'
  })
}

export function tableColumn() {
  return request({
    url: '/code/table',
    method: 'get'
  })
}
export default { queryType, tableColumn, add, edit, del,getList }
