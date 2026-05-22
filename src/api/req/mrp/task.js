import request from '@/utils/request'
import qs from 'qs'

export function del(ids) {
  return request({
    url: `/mes/mrp/deleteTask?id=${ids[0]}`,
    method: 'get'

  })
}

// 获取物料需求任务列配置
export const getTaskTableColumn = () => {
  return request({
    url: '/mes/mrp/taskTable',
    method: 'get'
  })
}
// 获取物料需求明细列配置
export const getDetailTableColumn = () => {
  return request({
    url: '/mes/mrp/detailTable',
    method: 'get'
  })
}
// 任务转明细
export const taskToDetail = (data) => {
  return request({
    url: '/mes/mrp/taskToDetail',
    method: 'post',
    data
  })
}
// 保存
export const toSave = (data) => {
  return request({
    url: '/mes/mrp/save',
    method: 'post',
    data
  })
}

// 发送
export const toSend = (id) => {
  return request({
    url: `/mes/mrp/send?id=${id}`,
    method: 'get'
  })
}

// 获取模块接口
export function getApis() {
  return request({
    url: `/edi/apis?module=MATERIALPLAN`,
    method: 'get'
  })
}

export default { del, getTaskTableColumn, getDetailTableColumn, taskToDetail, toSave, toSend, getApis }
