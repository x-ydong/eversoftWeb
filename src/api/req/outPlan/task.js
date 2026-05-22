import request from '@/utils/request'
import qs from 'qs'

export function del(ids) {
  return request({
    url: `/mes/orp/cancel/${ids[0]}`,
    method: 'delete'

  })
}

// 获取外协任务列配置
export const getTaskTableColumn = () => {
  return request({
    url: '/mes/orp/table/task',
    method: 'get'
  })
}
// 获取外协明细列配置
export const getDetailTableColumn = () => {
  return request({
    url: '/mes/orp/table/edit',
    method: 'get'
  })
}
// 任务转明细
export const taskToDetail = (data) => {
  return request({
    url: '/mes/orp/taskToDetail',
    method: 'post',
    data
  })
}
// 保存
export const toSave = (data) => {
  return request({
    url: '/mes/orp/save',
    method: 'post',
    data
  })
}

// 发送
export const toSend = (ids) => {
  return request({
    url: `/mes/orp/send`,
    method: 'post',
    data: ids
  })
}

export default { del, getTaskTableColumn, getDetailTableColumn, taskToDetail, toSave, toSend }
