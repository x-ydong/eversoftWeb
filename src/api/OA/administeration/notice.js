import request from '@/utils/request'
import qs from 'qs'

// 加班申请新增
export function noticeAdd(data) {
  return request({
    url: '/oa/notice/add',
    method: 'post',
    data
  })
}
// 加班申请编辑
export function noticeEdit(data) {
  return request({
    url: '/oa/notice/edit',
    method: 'post',
    data
  })
}
// 根据id查询加班申请单
export function noticeQueryOne(id) {
  return request({
    url: `/oa/notice/queryOne?id=${id}`,
    method: 'get'
  })
}
// 分页获取加班单列表数据
export function noticeQueryAll(params) {
  return request({
    url: `/oa/notice/queryAll?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}

// 作废加班单
export function noticeDel({ id, reason }) {
  return request({
    url: `/oa/notice/delete?id=${id}&reason=${reason}`,
    method: 'delete'
  })
}

