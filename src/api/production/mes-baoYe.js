import request from '@/utils/request'
/*
  生产执行--报业  和印刷一样
*/

//  1.印刷生产执行列表查询
export function query(params) {
  return request({
    url: '/mes/plan-print',
    method: 'GET',
    params
  })
}

//  2.生产获取任务详情
export function detail(id) {
  return request({
    url: '/mes/plan-print/default?machId=' + id,
    method: 'GET'
  })
}

//  3.开工
export function work(data) {
  return request({
    url:
      '/mes/plan-print/workBegin?machId=' +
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
      '/mes/plan-print/workReady?machId=' +
      data.machId +
      '&planId=' +
      data.planId,
    method: 'POST'
  })
}

// 4.报工
export function finish(data) {
  return request({
    url: '/mes/plan-print/workFinish',
    method: 'POST',
    data
  })
}

// 5.获取印刷设备
export function queryPrintMachine() {
  return request({
    url: '/base/machine/workPrint',
    method: 'GET'
  })
}
// 5.获取所有印刷设备的任务数
export function queryMachineTasknum() {
  return request({
    url: '/mes/plan-print/sumPrintTaskNum',
    method: 'GET'
  })
}

// 获取操作人
export function queryOptioner(machId) {
  return request({
    url: `/mes/plan-print/printPeoples?machId=${machId}`,
    method: 'GET'
  })
}

// 获取表格列
export function tableColumn() {
  return request({
    url: '/mes/work-record/planPrintTable',
    method: 'GET'
  })
}
// 获取pdf等对应文件
export function getFiles(fileEnum, partId, workId) {
  return request({
    url: `/mes/plan-print/files?fileEnum=${fileEnum}&partId=${partId}&workId=${workId}`,
    method: 'get'
  })
}
// 取消开始
export function cancelFinish(id) {
  return request({
    url: `/mes/plan-print/cancelFinish?id=${id}`,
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
// 获取模块接口
export function getModelApi(module) {
  return request({
    url: `/edi/apis?module=${module}`,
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
  workReady,
  finish,
  getChine,
  queryPrintMachine,
  queryOptioner,
  tableColumn,
  queryMachineTasknum,
  getFiles,
  cancelFinish,
  getMachFinish,
  getKanChine,
  getKanChineTask,
  getModelApi,
  getOtherTableColumn
}
