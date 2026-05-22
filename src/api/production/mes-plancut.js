import request from '@/utils/request'
/*
  生产执行--切纸
*/

//  1.切纸生产执行列表查询
export function query(params) {
  return request({
    url: '/mes/plan-cut',
    method: 'GET',
    params
  })
}

//  2.生产获取默认任务详情
export function detail(id) {
  return request({
    url: '/mes/plan-cut/default?machId=' + id,
    method: 'GET'
  })
}

//  3.开工
export function work(data) {
  return request({
    url:
      '/mes/plan-cut/workBegin?machId=' +
      data.machId +
      '&planId=' +
      data.planId,
    method: 'POST'
  })
}

//  3.准备开工
export function workReady(data) {
  return request({
    url:
      '/mes/plan-cut/workReady?machId=' +
      data.machId +
      '&planId=' +
      data.planId,
    method: 'POST'
  })
}

// 4.报工
export function finish(data) {
  return request({
    url: '/mes/plan-cut/workFinish',
    method: 'POST',
    data
  })
}

// 5.获取切纸设备
export function queryPrintMachine() {
  return request({
    url: '/base/machine/workCut',
    method: 'GET'
  })
}

// 获取瓦楞设备
export function queryCorrugateMachine() {
  return request({
    url: '/base/machine/corrugate',
    method: 'GET'
  })
}

// 5.获取所有切纸设备的任务数
export function queryMachineTasknum() {
  return request({
    url: '/mes/plan-cut/sumCutTaskNum',
    method: 'GET'
  })
}

// 获取操作人
export function queryOptioner(machId) {
  return request({
    url: `/mes/plan-cut/cutPeoples?machId=${machId}`,
    method: 'GET'
  })
}

// 获取报工记录列名
export function getTableColumn() {
  return request({
    url: '/mes/work-record/planCutTable',
    method: 'GET'
  })
}

// 取消开始
export function cancelFinish(id) {
  return request({
    url: `/mes/plan-cut/cancelFinish?id=${id}`,
    method: 'get'
  })
}

// 获取设备
export function getMachFinish(machId) {
  return request({
    url: `/base/machine/getMachFinish?machId=${machId}`,
    method: 'get'
  })
}

// 获取设备信息
export function getChine(machId) {
  return request({
    url: `/base/machine/${machId}`,
    method: 'get'
  })
}
// 获取详细设备信息
export function getKanChine(machId) {
  return request({
    url: `/kanban/status/${machId}`,
    method: 'get'
  })
}
// 获取详细设备信息携带任务id
export function getKanChineTask(machId, planId) {
  return request({
    url: `/kanban/status/${machId}?planId=${planId}`,
    method: 'get'
  })
}
// 获取其他工作量报工记录列名
export function getOtherTableColumn() {
  return request({
    url: '/mes/work-record/otherColumn',
    method: 'GET'
  })
}

export default {
  query,
  detail,
  work,
  getChine,
  workReady,
  finish,
  queryPrintMachine,
  queryCorrugateMachine,
  queryOptioner,
  getTableColumn,
  queryMachineTasknum,
  cancelFinish,
  getMachFinish,
  getKanChine,
  getKanChineTask,
  getOtherTableColumn
}
