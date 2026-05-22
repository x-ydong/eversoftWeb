import request from '@/utils/request'
import qs from 'qs'
import store from '@/store'

// 清空通知
export function cleanNotice(id) {
  return request({
    url: `/message/cleanNotice?userId=${id}`,
    method: 'post'

  })
}

// 标记为全部已读
export function readAll(id, data) {
  return request({
    url: `/message/readAll?userId=${id}`,
    method: 'post',
    data
  })
}
// 单个标记为已读
export function readOne(userId, id) {
  return request({
    url: `/message/readOne?userId=${userId}&id=${id}`,
    method: 'post'
  })
}
// 获取通知
export function getNotice(params) {
  return request({
    url: `/message/notice?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}
// 获取未读
export async function getNonRead() {
  const res = await request({
    url: `/message/getNonRead?userId=${store.getters.user.id}`,
    method: 'get'
  })
  if (res.success) store.commit('SET_NOTICE', res.data.content)
}

// 获取代办
export function getTodo(params) {
  return request({
    url: `/message/todo?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}
// 获取所有代办
export async function getAllTodo() {
  const params = {
    current: 1,
    size: 1000000,
    userId: store.getters.user.id
  }
  const res = await request({
    url: `/message/todo?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
  if (res.success) store.commit('SET_TODO', res.data.content)
}

// 清空代办
export function cleanTodo(id) {
  return request({
    url: `/message/cleanTodo?userId=${id}`,
    method: 'post'
  })
}

// 获取消息通知数量
/*export function getNoticeNum() {
  return request({
    url: `/base/notice-config/getNoticeNum`,
    method: 'get'

  })
}*/

export function getNoticeNum() {
  return request({
    url: `/message/nonReadNumber?userId=${store.getters.user.id}`,
    method: 'get'

  })
}
export default {
  cleanNotice,
  cleanTodo,
  readAll,
  readOne,
  getNotice,
  getNonRead,
  getTodo,
  getAllTodo,
  getNoticeNum
}
