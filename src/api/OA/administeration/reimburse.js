import request from '@/utils/request'
import qs from 'qs'

// 报销申请新增
export function reimburseAdd(data) {
  return request({
    url: '/oa/claims-request/submit',
    method: 'post',
    data
  })
}
// 报销申请编辑
export function reimburseEdit(data) {
  return request({
    url: '/oa/claims-request/approve',
    method: 'get',
    params: data
  })
}
// 根据id查询报销申请单
export function reimburseQueryOne(id) {
  return request({
    url: `/oa/claims-request/queryOne?id=${id}`,
    method: 'get'
  })
}
// 分页获取报销单列表数据
export function reimburseQueryAll(params) {
  return request({
    url: `/oa/claims-request/queryAll?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}

// 作废报销单D
export function reimburseDelete({ id, reason }) {
  return request({
    url: `/oa/claims-request/delete?id=${id}&reason=${reason}`,
    method: 'delete'
  })
}

