import request from '@/utils/request'
import qs from 'qs'

// 借款申请新增
export function goOutAdd(data) {
  return request({
    url: '/oa/out-request/submit',
    method: 'post',
    data
  })
}
// 借款申请编辑
export function goOutEdit(data) {
  return request({
    url: '/oa/out-request/approve',
    method: 'get',
    params: data
  })
}
// 根据id查询借款申请单
export function goOutQueryOne(id) {
  return request({
    url: `/oa/out-request/queryOne?id=${id}`,
    method: 'get'
  })
}
// 分页获取借款单列表数据
export function goOutQueryAll(params) {
  return request({
    url: `/oa/out-request/queryAll?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}

// 作废借款单
export function goOutDel({ id, reason }) {
  return request({
    url: `/oa/out-request/delete?id=${id}&reason=${reason}`,
    method: 'delete'
  })
}

