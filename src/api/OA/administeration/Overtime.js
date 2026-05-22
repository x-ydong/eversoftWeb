import request from '@/utils/request'
import qs from 'qs'

// 加班申请新增
export function overtimeAdd(data) {
  return request({
    url: '/oa/overtime-request/submit',
    method: 'post',
    data
  })
}
// 加班申请编辑
export function overtimeEdit(data) {
  return request({
    url: '/oa/overtime-request/approve',
    method: 'get',
    params: data
  })
}
// 根据id查询加班申请单
export function overtimeQueryOne(id) {
  return request({
    url: `/oa/overtime-request/queryOne?id=${id}`,
    method: 'get'
  })
}
// 分页获取加班单列表数据
export function overtimeQueryAll(params) {
  return request({
    url: `/oa/overtime-request/queryAll?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}

// 作废加班单
export function overtimeDel({ id, reason }) {
  return request({
    url: `/oa/overtime-request/delete?id=${id}&reason=${reason}`,
    method: 'delete'
  })
}

