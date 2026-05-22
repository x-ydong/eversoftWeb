import request from '@/utils/request'

// 删除部件
export function deletepart(data) {
  return request({
    url: '/erp/planning/delete?id=' + data.id,
    method: 'get'
  })
}

// 新增
export function add(data) {
  return request({
    url: '/base/machine',
    method: 'post',
    data
  })
}

// 修改
export function edit(data) {
  return request({
    url: '/base/machine',
    method: 'put',
    data
  })
}

// 导出
export function download() {
  return request({
    url: '/base/machine/download',
    method: 'get'

  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/base/machine/table',
    method: 'get'
  })
}

// 设备类型为印刷 调用
export function getPrintDeviceType() {
  return request({
    url: '/base/enum/printMachine',
    method: 'get'
  })
}

// 设备类型为印后 调用
export function getAfterDeviceType() {
  return request({
    url: '/base/enum/afterMachine',
    method: 'get'
  })
}

// 停用设备
export function disabled(id) {
  return request({
    url: '/base/machine/disabled?id=' + id,
    method: 'get'
  })
}

// 启用设备
export function enabled(id) {
  return request({
    url: '/base/machine/enabled?id=' + id,
    method: 'get'
  })
}

// 查询印机类型
export function queryPrintType() {
  return request({
    url: '/base/enum/PrintMachineEnum',
    method: 'get'
  })
}

// 查询开数
export function queryOpenNum() {
  return request({
    url: '/base/enum/printOpenEnum',
    method: 'get'
  })
}

// 查询印面
export function querySurface() {
  return request({
    url: '/base/machine/printSurfaceEnum',
    method: 'get'
  })
}

// 查询设备类型
export function queryMachineType() {
  return request({
    url: '/base/machine/workGroupEnum',
    method: 'get'
  })
}

// 根据设备id查询
export function queryByMachineId(id) {
  return request({
    url: `/base/machine/${id}`,
    method: 'get'
  })
}

// 查询所有印刷设备
export function queryAllMachine() {
  return request({
    url: `/base/machine/workPrint`,
    method: 'get'
  })
}
// 查询所有印后印刷设备
export function queryAllAfterMachine() {
  return request({
    url: `/base/machine/workAfterMach`,
    method: 'get'
  })
}
// 查询印后工艺对应---印刷设备
export function queryAfterMachine(id) {
  return request({
    url: `/base/machine/queryByProcessId?processId=${id}`,
    method: 'get'
  })
}
// 查询所有成型印刷设备
export function queryAllFormMachine() {
  return request({
    url: `/base/machine/workFormMach`,
    method: 'get'
  })
}

// 查询设备工艺编辑参数
export function queryProcessParameter(group) {
  return request({
    url: `/erp/pricing/param?group=${group}`,
    method: 'get'
  })
}

// 查询设备数量
export function queryMachNum(group) {
  const url1 = '/base/machine/machNumber'
  const url2 = `/base/machine/machNumber?workGroup=${group}`
  return request({
    url: group ? url2 : url1,
    method: 'get'
  })
}

// 更改设备状态
export function changeMachineState(data, id) {
  return request({
    url: `/base/machine/machState?machId=${id}`,
    method: 'post',
    data
  })
}
// 查询所有印前设备 含排产计划
export function getWorkPre() {
  return request({
    url: `/base/machine/workPre`,
    method: 'get'
  })
}
// 查询所有切纸设备 含排产计划
export function getWorkCut() {
  return request({
    url: `/base/machine/workCut`,
    method: 'get'
  })
}

// 查询所有瓦楞设备 含排产计划
export function getWorkCorrugated() {
  return request({
    url: `/base/machine/corrugate`,
    method: 'get'
  })
}
getWorkCorrugated
// 查询所有印刷设备 含排产计划
export function getWorkPrint() {
  return request({
    url: `/base/machine/workPrint`,
    method: 'get'
  })
}
// 查询所有印后设备 含排产计划
export function getWorkPost(data) {
  return request({
    url: `/base/machine/getMachByProcessIds`,
    method: 'post',
    data
  })
}
// 查询所有成型设备 含排产计划
export function getWorkForm() {
  return request({
    url: `/base/machine/workForm`,
    method: 'get'
  })
}

// 查询所有设备
export function queryAll() {
  return request({
    url: `/base/machine/list`,
    method: 'get'
  })
}

// 根据工艺id查询设备
export function queryByProcessId(id) {
  return request({
    url: `/base/machine/queryByProcessId?processId=${id}`,
    method: 'get'
  })
}
// 根据工艺id查询设备
export function queryByProcessTypeId(id) {
  return request({
    url: `/base/machine/getMachByProcessTypeId?processTypeId=${id}`,
    method: 'get'
  })
}

// 数据缓存
export const setCache = () => {
  return request({
    url: `/base/machine/setCashes`,
    method: 'get'
  })
}
// 根据设备类型获取操作人
export const getOperatorByMachType = (groupType) => {
  return request({
    url: `/base/machine/getOperatorByMachType?workGroupEnum=${groupType}`,
    method: 'get'
  })
}
// 获取工艺绑定的凹印机台 new
export const queryGravureByProcessId =(processId)=>{
  return request({
    url:`/base/machine/queryGravureByProcessId?processId=${processId}`,
    method:'get'
  })
}


// 查询凹印印刷机 old
export function getPrintGravureType(id) {
  return request({
    url: `/base/machine/printGravureType?processId=${id}`, 
    method: 'get'
  })
}

// 0:正常 1:空转 2:停机
export function machParseInsert(data) {
  return request({
    url: `/mes/mach-parse/insert`, 
    method: 'post',
    data
  })
}

// 启用停用设备高级报工
export function seniorNewspaperWorker(id) {
  return request({
    url: `/base/machine/seniorNewspaperWorker?id=${id}`, 
    method: 'get'
  })
}

export default {
  machParseInsert,
  queryGravureByProcessId,
  queryAfterMachine,
  getPrintGravureType,
  deletepart,
  add,
  edit,
  queryAll,
  download,
  tableColumn,
  disabled,
  enabled,
  queryPrintType,
  queryOpenNum,
  querySurface,
  queryMachineType,
  queryByMachineId,
  queryAllMachine,
  queryAllAfterMachine,
  queryAllFormMachine,
  queryProcessParameter,
  queryMachNum,
  changeMachineState,
  getWorkPre,
  getWorkCut,
  getWorkCorrugated,
  getWorkPrint,
  getWorkPost,
  getWorkForm,
  queryByProcessId,
  queryByProcessTypeId,
  setCache,
  getOperatorByMachType,
  getPrintDeviceType,
  getAfterDeviceType,
  seniorNewspaperWorker
}
