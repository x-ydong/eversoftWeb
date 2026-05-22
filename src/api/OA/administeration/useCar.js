import request from '@/utils/request'
import qs from 'qs'

// 借款申请新增
export function useCarAdd(data) {
  return request({
    url: '/oa/vehicle-records/add',
    method: 'post',
    data
  })
}
// 借款申请编辑
export function useCarEdit(data) {
  return request({
    url: '/oa/vehicle-records/edit',
    method: 'post',
    data
  })
}
// 根据id查询借款申请单
export function useCarQueryOne(id) {
  return request({
    url: `/oa/vehicle-records/queryOne?id=${id}`,
    method: 'get'
  })
}
// 分页获取借款单列表数据
export function useCarQueryAll(params) {
  return request({
    url: `/oa/vehicle-records/queryAll?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}

// 作废借款单
export function useCarDel({ id, reason }) {
  return request({
    url: `/oa/vehicle-records/delete?id=${id}&reason=${reason}`,
    method: 'delete'
  })
}

