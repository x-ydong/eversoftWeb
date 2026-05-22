import request from '@/utils/request'
import qs from 'qs'

// 会议记录新增
export function conferenceAdd(data) {
  return request({
    url: '/oa/conference-records/add',
    method: 'post',
    data
  })
}
// 会议记录编辑
export function conferenceEdit(data) {
  return request({
    url: '/oa/conference-records/edit',
    method: 'post',
    data
  })
}
// 根据id查询会议记录
export function conferenceQueryOne(id) {
  return request({
    url: `/oa/conference-records/queryOne?id=${id}`,
    method: 'get'
  })
}
// 分页获取会议记录列表数据
export function conferenceQueryAll(params) {
  return request({
    url: `/oa/conference-records/queryAll?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}

// 作废会议记录
export function conferenceDel({ id, reason }) {
  return request({
    url: `/oa/conference-records/delete?id=${id}&reason=${reason}`,
    method: 'delete'
  })
}

