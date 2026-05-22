import request from '@/utils/request'
/*
  生产执行--印刷
*/

//  1.印刷生产执行列表查询
export function query(params) {
  return request({
    url: '/mes/plan-after',
    method: 'GET',
    params
  })
}

//  2.生产获取任务详情
export function detail(id) {
  return request({
    url: '/mes/plan-after/default?machId=' + id,
    method: 'GET'
  })
}

// 获取二维码
export function queryQrcode(group, planId) {
  return request({
    url: `/api/feihong/specification?group=${group}&planId=${planId}`,
    method: 'GET'
  })
}

//  3.开工
export function work(data) {
  return request({
    url:
      '/mes/plan-after/workBegin?machId=' +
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
      '/mes/plan-after/workReady?machId=' +
      data.machId +
      '&planId=' +
      data.planId,
    method: 'POST'
  })
}

// 4.报工
export function finish(data) {
  return request({
    url: '/mes/plan-after/workFinish',
    method: 'POST',
    data
  })
}

// 5.获取印后设备
export function queryAfterMachine() {
  return request({
    url: '/base/machine/workAfterMach',
    method: 'GET'
  })
}

// 5.获取成型设备
export function queryMoldingMachine() {
  return request({
    url: '/base/machine/workFormMach',
    method: 'GET'
  })
}

// 5.获取所有印后设备的任务数
export function queryMachineTasknum() {
  return request({
    url: '/mes/plan-after/sumAfterTaskNum',
    method: 'GET'
  })
}

// 获取操作人
export function queryOptioner(machId) {
  return request({
    url: `/mes/plan-after/afterPeoples?machId=${machId}`,
    method: 'GET'
  })
}

// 获取表格列
export function tableColumn() {
  return request({
    url: '/mes/work-record/planAfterTable',
    method: 'GET'
  })
}

// 获取已启用的后到工艺
export function queryBackProcess() {
  return request({
    url: '/base/process/afterProcess',
    method: 'GET'
  })
}

// 获取工作内容
export function getWorkContents() {
  return request({
    url: '/mes/work-record/workContent',
    method: 'GET'
  })
}

// 保存其他工作量
export function saveOtherRecord(data) {
  return request({
    url: '/mes/work-record/otherRecord',
    method: 'post',
    data
  })
}
// 取消开始
export function cancelFinish(id) {
  return request({
    url: `/mes/plan-after/cancelFinish?id=${id}`,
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

// 查询全部印前自动化方案
export function prepressAutoPlan() {
  return request({
    url: '/mes/prepress-auto-plan/queryAll',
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
// 获取查看刀模接口
export function getPartDie(id) {
  return request({
    url: `/mes/work/partDie?partId=${id}`,
    method: 'get'
  })
}
// 烫金信息
export function partGold(id) {
  return request({
    url: `/mes/work/partGold?partId=${id}`,
    method: 'get'
  })
}
// 判断工艺任务是否全部完成
export function afterProcessWhetherComplete(workId,partId,processId) {
  return request({
    url: `/mes/plan-after/processWhetherComplete/${workId}/${partId}/${processId}`,
    method: "get"
  });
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
  queryOptioner,
  queryAfterMachine,
  prepressAutoPlan,
  tableColumn,
  queryBackProcess,
  getWorkContents,
  saveOtherRecord,
  queryMachineTasknum,
  cancelFinish,
  getMachFinish,
  getKanChine,
  getKanChineTask,
  getModelApi,
  queryQrcode,
  getPartDie,
  queryMoldingMachine,
  partGold,
  afterProcessWhetherComplete,
  getOtherTableColumn
}
