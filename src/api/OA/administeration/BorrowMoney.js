import request from '@/utils/request'
import qs from 'qs'

// 借款申请新增
export function loanAdd(data) {
  return request({
    url: '/oa/loan-request/submit',
    method: 'post',
    data
  })
}
// 借款申请编辑
export function loanEdit(data) {
  return request({
    url: '/oa/loan-request/approve',
    method: 'get',
    params: data
  })
}
// 根据id查询借款申请单
export function loanQueryOne(id) {
  return request({
    url: `/oa/loan-request/queryOne?id=${id}`,
    method: 'get'
  })
}
// 分页获取借款单列表数据
export function loanQueryAll(params) {
  return request({
    url: `/oa/loan-request/queryAll?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}

// 作废借款单
export function loanDel({ id, reason }) {
  return request({
    url: `/oa/loan-request/delete?id=${id}&reason=${reason}`,
    method: 'delete'
  })
}

