import request from '@/utils/request'

// 查询印机类型
export function queryPrintMachineType() {
  return request({
    url: '/base/enum/printMachine',
    method: 'get'
  })
}

// 查询开数
export function queryOpenNum() {
  return request({
    url: '/base/enum/printOpen',
    method: 'get'
  })
}

// 查询印面
export function querySurface() {
  return request({
    url: '/base/enum/printSurface',
    method: 'get'
  })
}

// 查询业务类别
export function queryBusinessType() {
  return request({
    url: '/base/enum/business',
    method: 'get'
  })
}

// 查询编码类型
export function queryCodeType() {
  return request({
    url: '/base/enum/code',
    method: 'get'
  })
}

// 查询文件类别
export function queryFileType() {
  return request({
    url: '/base/enum/file',
    method: 'get'
  })
}

// 查询物料类型
export function queryMaterialType() {
  return request({
    url: '/base/enum/material',
    method: 'get'
  })
}

// 查询印刷类型-印前、印后、成型、切纸...
export function queryPrintType() {
  return request({
    url: '/base/enum/workGroup',
    method: 'get'
  })
}

// 查询工单项目类型
export function queryWorkMate() {
  return request({
    url: '/base/enum/workMate',
    method: 'get'
  })
}

// 查询工单状态
export function queryWorkStates() {
  return request({
    url: '/base/enum/state',
    method: 'get'
  })
}
// 查询印机状态枚举
export function queryMachineState() {
  return request({
    url: '/base/enum/machState',
    method: 'get'
  })
}

// 查询模具类型枚举
export function queryMouldType() {
  return request({
    url: '/base/enum/mouldType',
    method: 'get'
  })
}

// 查询合版配件项目枚举
export function queryUnionWorkAccess() {
  return request({
    url: '/base/enum/workAccess',
    method: 'get'
  })
}

// 查询工单生产状态
export function queryProductState() {
  return request({
    url: '/base/enum/produceState',
    method: 'get'
  })
}
// 查询工单生产状态
export function getFindPlate() {
  return request({
    url: '/base/material/findPlate',
    method: 'get'
  })
}

// 超损不良原因下拉框
export function getLossCause() {
  return request({
    url: '/base/machine/damageReason',
    method: 'get'
  })
}

// 停机原因下拉框
export function getHaltCause() {
  return request({
    url: '/base/machine/haltReason',
    method: 'get'
  })
}

// 空转原因下拉框
export function getIdleCause() {
  return request({
    url: '/base/machine/idleReason',
    method: 'get'
  })
}
// 准备阶段事件下拉框
export function getSetoutEvent() {
  return request({
    url: '/base/machine/readyEvent',
    method: 'get'
  })
}

//根据设备类型查询设备
export function getMainMachType(groupType) {
  return request({
    url: `/base/machine/machId?groupType=${groupType}`,
    method: 'get'
  })
}

// 工单查询系统设置选中的 业务类别
export function workType() {
  return request({
    url: '/base/enum/workType',
    method: 'get'
  })
}

export default {
  queryProductState,
  queryUnionWorkAccess,
  queryMouldType,
  queryPrintType,
  queryOpenNum,
  queryPrintMachineType,
  queryMaterialType,
  queryFileType,
  queryCodeType,
  queryBusinessType,
  querySurface,
  queryWorkMate,
  queryWorkStates,
  queryMachineState,
  getFindPlate,
  getLossCause,
  getHaltCause,
  getIdleCause,
  getSetoutEvent,
  getMainMachType,
  workType
}
