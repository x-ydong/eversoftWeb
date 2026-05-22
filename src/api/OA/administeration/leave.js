import request from '@/utils/request'
import qs from 'qs'

// 借款申请新增
export function leaveAdd(data) {
  return request({
    url: '/oa/leave-request/submit',
    method: 'post',
    data
  })
}
// 借款申请编辑
export function leaveEdit(data) {
  return request({
    url: '/oa/leave-request/approve',
    method: 'get',
    params: data
  })
}
// 根据id查询借款申请单
export function leaveQueryOne(id) {
  return request({
    url: `/oa/leave-request/queryOne?id=${id}`,
    method: 'get'
  })
}
// 分页获取借款单列表数据
export function leaveQueryAll(params) {
  return request({
    url: `/oa/leave-request/queryAll?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}

// 作废借款单
export function leaveDel({ id, reason }) {
  return request({
    url: `/oa/leave-request/delete?id=${id}&reason=${reason}`,
    method: 'delete'
  })
}

