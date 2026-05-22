import request from '@/utils/request'
import qs from 'qs'

// 借款申请新增
export function sealAdd(data) {
  return request({
    url: '/oa/seal-records/add',
    method: 'post',
    data
  })
}
// 借款申请编辑
export function sealEdit(data) {
  return request({
    url: '/oa/seal-records/edit',
    method: 'post',
    data
  })
}
// 根据id查询借款申请单
export function sealQueryOne(id) {
  return request({
    url: `/oa/seal-records/queryOne?id=${id}`,
    method: 'get'
  })
}
// 分页获取借款单列表数据
export function sealQueryAll(params) {
  return request({
    url: `/oa/seal-records/queryAll?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}

// 作废借款单
export function sealDel({ id, reason }) {
  return request({
    url: `/oa/seal-records/delete?id=${id}&reason=${reason}`,
    method: 'delete'
  })
}

