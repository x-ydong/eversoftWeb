import request from '@/utils/request'
import qs from 'qs'

// 培训新增
export function trainAdd(data) {
  return request({
    url: '/oa/train-records/add',
    method: 'post',
    data
  })
}
// 培训编辑
export function trainEdit(data) {
  return request({
    url: '/oa/train-records/edit',
    method: 'post',
    data
  })
}
// 根据id查询培训单
export function trainQueryOne(id) {
  return request({
    url: `/oa/train-records/queryOne?id=${id}`,
    method: 'get'
  })
}
// 分页获取培训列表数据
export function trainQueryAll(params) {
  return request({
    url: `/oa/train-records/queryAll?${qs.stringify(params, { skipNulls: true })}`,
    method: 'get'
  })
}

// 作废培训
export function trainDel({ id, reason }) {
  return request({
    url: `/oa/train-records/delete?id=${id}&reason=${reason}`,
    method: 'delete'
  })
}

