import request from '@/utils/request'
/*
  生产执行--印前-制版
*/

//  1.印前生产执行列表查询
export function query(params) {
  return request({
    url: '/mes/plan-pre',
    method: 'GET',
    params
  })
}

//  2.生产获取默认任务详情
export function detail(id) {
  return request({
    url: '/mes/plan-pre/default?machId=' + id,
    method: 'GET'
  })
}

//  3.开工
export function work(data) {
  return request({
    url: '/mes/plan-pre/workBegin?machId=' +
      data.machId +
      '&planPreId=' +
      data.planPreId,
    method: 'POST'
  })
}

//  3.准备开工
export function workReady(data) {
  return request({
    url: '/mes/plan-pre/workReady?machId=' +
      data.machId +
      '&planPreId=' +
      data.planPreId,
    method: 'POST'
  })
}

// 4.报工
export function finish(data) {
  return request({
    url: '/mes/plan-pre/workFinish',
    method: 'POST',
    data
  })
}

// 5.获取印前设备
export function queryPrintMachine() {
  return request({
    url: '/base/machine/workPre',
    method: 'GET'
  })
}
// 5.获取所有印前设备的任务数
export function queryMachineTasknum() {
  return request({
    url: '/mes/plan-pre/sumPreTaskNum',
    method: 'GET'
  })
}

// 获取操作人
export function queryOptioner(machId) {
  return request({
    url: `/mes/plan-pre/prePeoples?machId=${machId}`,
    method: 'GET'
  })
}

// 获取报工记录列名
export function getTableColumn() {
  return request({
    url: '/mes/work-record/planPreTable',
    method: 'GET'
  })
}
// 报工记录驳回（四个执行模块共用一个）
export function workRecordBack(data) {
  return request({
    url: '/mes/work-record/reject',
    method: 'post',
    data
  })
}
// 报工记录交接（四个执行模块共用一个）
export function workRecordHandOver(data) {
  return request({
    url: '/mes/work-record/handOver',
    method: 'post',
    data
  })
}
// 报工记录交接类型下拉（四个执行模块共用一个）
export function handOverType() {
  return request({
    url: '/base/enum/handOverType',
    method: 'get'
  })
}
// 报工记录修改（四个执行模块共用一个）
export function workRecordUpdate(data) {
  return request({
    url: '/mes/work-record/update',
    method: 'post',
    data
  })
}
// 取消开始
export function cancelFinish(id) {
  return request({
    url: `/mes/plan-pre/cancelFinish?id=${id}`,
    method: 'get'
  })
}
// 获取设备人员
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
  workReady,
  finish,
  getChine,
  queryPrintMachine,
  queryOptioner,
  getTableColumn,
  queryMachineTasknum,
  workRecordBack,
  workRecordHandOver,
  handOverType,
  cancelFinish,
  workRecordUpdate,
  getMachFinish,
  getKanChine,
  getKanChineTask,
  getOtherTableColumn
}
