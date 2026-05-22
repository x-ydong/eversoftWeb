import request from '@/utils/request'
import qs from 'qs'

// 出差申请新增
export function businessTripAdd(data) {
  return request({
    url: '/oa/travel-request/submit',
    method: 'post',
    data
  })
}
// 出差申请编辑
export function businessTripEdit(data) {
  return request({
    url: '/oa/travel-request/approve',
    method: 'get',
    params: data
  })
}
// 根据id查询出差申请单
export function businessTripQueryOne(id) {
  return request({
    url: `/oa/travel-request/queryOne?id=${id}`,
    method: 'get'
  })
}
// 分页获取出差单列表数据
export function businessTripQueryAll(params) {
  return request({
    url: `/oa/travel-request/queryAll?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}

// 作废出差单
export function businessTripDel({ id, reason }) {
  return request({
    url: `/oa/travel-request/delete?id=${id}&reason=${reason}`,
    method: 'delete'
  })
}

