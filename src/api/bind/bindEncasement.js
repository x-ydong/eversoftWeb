import request from '@/utils/request'
import qs from 'qs'
// 获取装箱模块列表列配置
export function tableColumn() {
  return request({
    url: '/mes/mes-box/table',
    method: 'get'
  })
}

// 查询装箱任务表列配置
export function taskTableColumn() {
  return request({
    url: '/mes/box-task/taskTable',
    method: 'get'
  })
}

// 查询组装明细表列配置
export function taskDetailTableColumn() {
  return request({
    url: '/mes/mes-box/detailTable',
    method: 'get'
  })
}

// 查询物料表列配置
export function materialTableColumn() {
  return request({
    url: '/mes/mes-box/materialTable',
    method: 'get'
  })
}

// 查询组装工艺表列配置
export function processTableColumn() {
  return request({
    url: '/mes/bind/processTable',
    method: 'get'
  })
}

// 获取状态下拉框
export function getStates() {
  return request({
    url: '/mes/mes-box/states',
    method: 'get'
  })
}

// 新增/修改
export function saveOrder(data) {
  return request({
    url: '/mes/mes-box/save',
    method: 'post',
    data
  })
}

// 完成
export function finish(params) {
  return request({
    url: '/mes/mes-box/finish',
    method: 'get',
    params
  })
}

// 完成前调用完成信息
export function getFinishDetails(boxId) {
  return request({
    url: `/mes/mes-box-record/finishQuery?boxId=${boxId}`,
    method: 'get'
  })
}

// 审核
export function review(id) {
  return request({
    url: '/mes/mes-box/review?id=' + id,
    method: 'get'
  })
}

// 反审核
export function disReview(id) {
  return request({
    url: '/mes/mes-box/unreview?id=' + id,
    method: 'get'
  })
}

// 根据id查询装箱单
export function queryById(id) {
  return request({
    url: '/mes/mes-box/queryOne?id=' + id,
    method: 'get'
  })
}

// 终止
export function over(id, reason) {
  return request({
    url: `/mes/mes-box/over?id=${id}&reason=${reason}`,
    method: 'get'
  })
}

// 装箱单作废
export function deleteOrder(id, reason) {
  return request({
    url: `/mes/mes-box/invalid?id=${id}&reason=${reason}`,
    method: 'get'
  })
}

// 装箱任务作废
export function deleteTask(id, reason) {
  return request({
    url: `/mes/box-task/invalid?id=${id}&reason=${reason}`,
    method: 'get'
  })
}

// 导入任务调用
export function taskToDetail(data) {
  return request({
    url: `/mes/box-task/taskToDetail?${qs.stringify(data, { arrayFormat: 'repeat' })}`,
    method: 'get'
  })
}
// 新单导入任务调用
export function newTaskToDetail(data) {
  return request({
    url: `/mes/box-task/newTaskToDetail?${qs.stringify(data, { arrayFormat: 'repeat' })}`,
    method: 'get'
  })
}
export default {
  queryById,
  disReview,
  review,
  finish,
  saveOrder,
  tableColumn,
  taskTableColumn,
  taskDetailTableColumn,
  materialTableColumn,
  over,
  deleteOrder,
  processTableColumn,
  taskToDetail,
  newTaskToDetail,
  getStates,
  deleteTask,
  getFinishDetails
}

