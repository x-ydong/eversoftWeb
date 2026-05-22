import request from '@/utils/request'
/*
  生产执行--印刷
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

// 获取二维码
export function queryQrcode(group, planId) {
  return request({
    url: `/api/feihong/specification?group=${group}&planId=${planId}`,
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

// 获取表格列
export function baoYeColumn() {
  return request({
    url: '/mes/work-record/pressPlanPrintTable',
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

// 获取执行报工右上角数据采集
export function getMachineTime(machId, planId) {
  return request({
    url: `/mes/mach-parse/machDataCollection?machId=${machId}&planId=${planId}&workGroup=PRINT`,
    method: 'get'
  })
}

// 获取执行报工设备绑定准备事件下拉框
export function getMachReadyEvent(machId) {
  return request({
    url: `/base/machine/getMachReadyEvent?machId=${machId}`,
    method: 'get'
  })
}

// 获取执行报工设备绑定超损不良原因下拉框
export function getMachDamage(machId) {
  return request({
    url: `/base/machine/getMachDamage?machId=${machId}`,
    method: 'get'
  })
}

// 获取执行报工设备数采解析前调用
export function parseMachineException(machId) {
  return request({
    url: `/machine-data/parseMachineException?machId=${machId}`,
    method: 'get'
  })
}

// 获取执行报工设备数采解析分页查询
export function getmachParse(params) {
  return request({
    url: `/mes/mach-parse/page`,
    method: 'get',
    params
  })
}

// 获取执行报工设备数采解析确定
export function machParseSave(data) {
  return request({
    url: `/mes/mach-parse/save`,
    method: 'post',
    data
  })
}

// 获取工艺下拉框
export function getProcessList() {
  return request({
    url: `/base/process/printProcess`,
    method: 'get'
  })
}

// 获取该工艺绑定的设备
export function getProcessMachine(id) {
  return request({
    url: `/base/machine/queryByProcessId?processId=${id}`,
    method: 'get'
  })
}

// 查询工单详情 用于展示sop
export function getWork(id) {
  return request({
    url: `/mes/work/get?id=${id}`,
    method: 'get'
  })
}

// 查询智慧设备 头部类型选择
export function getYieldHeadline(dateType, machId) {
  return request({
    url: `/mes/im/yieldHeadline?dateType=${dateType}&machId=${machId}`,
    method: 'get'
  })
}
// 查询智慧设备 生产产量数据柱状图
export function getEchartsYield(dateType, machId, yieldType) {
  return request({
    url: `/mes/im/yield?dateType=${dateType}&machId=${machId}&yieldType=${yieldType}`,
    method: 'get'
  })
}


// 查询智慧设备 生产产量数据柱状图
export function getDataCenter(groupType, machId, yieldType) {
  return request({
    url: `/kanban/dataCenter?groupType=${groupType}&machineId=${machId}&type=${yieldType}`,
    method: 'get'
  })
}

// 查询智慧设备 达成率趋势折线图
export function getEchartsPlanFinishRatio(dateType, machId, planFinishType, workGroup) {
  return request({
    url: `/mes/im/planFinishRatio?dateType=${dateType}&machId=${machId}&planFinishType=${planFinishType}&workGroup=${workGroup}`,
    method: 'get'
  })
}

// 查询智慧设备 效率指数折线图
export function getEchartsWorkpieceRatio(dateType, machId, oeeType) {
  return request({
    url: `/mes/im/oee?dateType=${dateType}&machId=${machId}&oeeType=${oeeType}`,
    method: 'get'
  })
}

// 查询智慧设备 用时占比饼状图
export function getEchartsUseTimeProportion(dateType, machId) {
  return request({
    url: `/mes/im/useTimeProportion?dateType=${dateType}&machId=${machId}`,
    method: 'get'
  })
}

// 查询智慧设备 达成率饼状图
export function getEchartsAchievingRate(dateType, machId, workGroup) {
  return request({
    url: `/mes/im/planFinishProportion?dateType=${dateType}&machId=${machId}&workGroup=${workGroup}`,
    method: 'get'
  })
}

// 查询智慧设备 不良率趋势折线图
export function getEchartsErrorRate(dateType, machId) {
  return request({
    url: `/mes/im/errorRate?dateType=${dateType}&machId=${machId}`,
    method: 'get'
  })
}

// 查询智慧设备 不良原因占比饼图
export function getEchartsErrorProportion(dateType, machId) {
  return request({
    url: `/mes/im/errorProportion?dateType=${dateType}&machId=${machId}`,
    method: 'get'
  })
}

// 查询智慧设备 停机原因占比饼图
export function getEchartsShutDownProportion(dateType, machId) {
  return request({
    url: `/mes/im/shutDownProportion?dateType=${dateType}&machId=${machId}`,
    method: 'get'
  })
}

// 查询设备保养任务和历史
export function getMachineUpkeep(params) {
  return request({
    url: `/erp/upkeep/query`,
    method: 'get',
    params
  })
}

// 查询设备保养完成
export function getMachineFinish(id) {
  return request({
    url: `/erp/upkeep/finish?id=${id}`,
    method: 'get'
  })
}

// 查看版昆信息
export function getPartRoller(id) {
  return request({
    url: `/mes/work/partRoller?partId=${id}`,
    method: 'get'
  })
}
// 查看档案信息
export function getArchive(id) {
  return request({
    url: `/base/archive/${id}`,
    method: 'get'
  })
}
// 刀模信息
export function partDie(id) {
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
export function printProcessWhetherComplete(workId,partId) {
  return request({
    url: `/mes/plan-print/processWhetherComplete/${workId}/${partId}`,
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
  baoYeColumn,
  getMachineTime,
  getMachReadyEvent,
  getMachDamage,
  getmachParse,
  parseMachineException,
  machParseSave,
  getProcessList,
  getProcessMachine,
  getWork,
  getYieldHeadline,
  getEchartsYield,
  getDataCenter,
  getEchartsPlanFinishRatio,
  getEchartsWorkpieceRatio,
  getEchartsUseTimeProportion,
  getEchartsAchievingRate,
  getEchartsErrorRate,
  getEchartsErrorProportion,
  getEchartsShutDownProportion,
  getMachineUpkeep,
  getMachineFinish,
  getPartRoller,
  queryQrcode,
  getArchive,
  partDie,
  partGold,
  printProcessWhetherComplete,
  getOtherTableColumn
}
