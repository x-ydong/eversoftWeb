import request from '@/utils/request'
import qs from 'qs'

// 合版工单Hybrid
export function unionWorkToHybrid(unionWorkId) {
  return request({
    url: '/erp/file/unionWorkToHybrid?unionWorkId=' + unionWorkId,
    method: 'get'
  })
}

export function add(data) {
  return request({
    url: '/mes/work',
    method: 'post',
    data
  })
}

export function edit(data) {
  return request({
    url: '/mes/work',
    method: 'put',
    data
  })
}

// 新的工单更新 
export function updateWork(data) {
  return request({
    url: '/mes/work/update',
    method: 'post',
    data
  })
}


// 包装工单计算
export function packingCalculation(data) {
  return request({
    url: '/mes/work/calculation',
    method: 'post',
    data
  })
}


export function calculationUnion(data) {
  return request({
    url: '/mes/work/calculationUnion',
    method: 'post',
    data
  })
}



// 商务工单计算
export function calculationBusiness(data) {
  return request({
    url: '/mes/work/calculationBusiness',
    method: 'post',
    data
  })
}

export function delFile(ids) {
  return request({
    url: '/mes/work/file',
    method: 'delete',
    data: ids
  })
}


// 自动创建工单主表
export function autoCreateWork() {
  return request({
    url: '/mes/work/autoCreateWork',
    method: 'get'
  })
}

export function queryById(id) {
  return request({
    url: '/mes/work/get?id=' + id,
    method: 'get'
  })
}

// 提交工单
export function submit(id) {
  return request({
    url: '/mes/work/produce?id=' + id,
    method: 'get'
  })
}

export function upload(params) {
  return request({
    url: '/mes/work/upload',
    method: 'post',
    params
  })
}

// 获取拼版信息
export function getPinbanInfo(partId) {
  return request({
    url: `/mes/work/spell?partId=${partId}`,
    method: 'get'
  })
}
// 获取拼版文件
export function getPinbanFile(partId) {
  return request({
    url: `/mes/work/spellFile?partId=${partId}`,
    method: 'get'
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/mes/work/table',
    method: 'get'
  })
}

// 提交工单
export function submitSheet(id) {
  return request({
    url: '/mes/work/submit?id=' + id,
    method: 'get'
  })
}

// 作废工单
export function cancelSheet(id, reason) {
  return request({
    url: `/mes/work/delete?id=${id}&reason=${reason}`,
    method: 'get'
  })
}

// 工单完成情况
export function finishSheet(id) {
  return request({
    url: '/mes/work/finish?id=' + id,
    method: 'get'
  })
}

// 合版工单完成情况
export function finishUnionSheet(id) {
  return request({
    url: '/mes/work/finishUnion?id=' + id,
    method: 'get'
  })
}

// 工单完成
export function finish(data) {
  return request({
    url: '/mes/work/finish',
    method: 'put',
    data
  })
}

// 合版工单完成
export function unionFinish(data) {
  return request({
    url: '/mes/work/finishUnion ',
    method: 'put',
    data
  })
}

// 获取专色
export function querySpecialColor() {
  return request({
    url: '/base/dict/specialColor',
    method: 'get'
  })
}

// 获取所有打印模版
export function queryPeintModel(type) {
  return request({
    url: type ? `/mes/work/printModel?type=${type}` : `/mes/work/printModel`,
    method: 'get'
  })
}

// 新增合版
export function addUnion(data) {
  return request({
    url: '/mes/work/union',
    method: 'post',
    data
  })
}

// 终结
export function shut(id) {
  return request({
    url: '/mes/work/toFinish?id=' + id,
    method: 'get',
    // data
  })
}

// 终结
export function compare(data) {
  return request({
    url: '/mes/work/checkProcessSort',
    method: 'post',
    data
  })
}

// 获取外协详情
export function getOutDetail(id) {
  return request({
    url: `/mes/work/out?id=${id}`,
    method: 'get'
  })
}

// 工单查询
export function workQuery(data) {
  return request({
    url: '/mes/work/?' + qs.stringify(data),
    method: 'get'
  })
}

// 数量拆分
export function sheetSplit(data) {
  return request({
    url: '/mes/work/split',
    method: 'post',
    data
  })
}
// 工单拆分
export function workSplit(id, business) {
  return request({
    url: `mes/work/workSplit?workId=${id}&business=${business}`,
    method: 'get'
  })
}
export function splitChildren(data) {
  return request({
    url: '/mes/work/splitChildren?' + qs.stringify(data),
    method: 'get'
  })
}

// 同步工单
export function synWorkSheet() {
  return request({
    url: '/erp/ipm/syncWorks',
    method: 'get'
  })
}

// 同步工单
export function syncWorkNumber() {
  return request({
    url: '/erp/ipm/syncWorkNumber',
    method: 'get'
  })
}

// 锁定工单
export function lock(data) {
  return request({
    url: '/mes/work/lockedWork',
    method: 'post',
    data
  })
}

// 解锁工单
export function unlock(data) {
  return request({
    url: '/mes/work/unLockedWork',
    method: 'post',
    data
  })
}

// 工单保存排序
export function saveSort(data) {
  return request({
    url: '/mes/work/saveSort',
    method: 'post',
    data
  })
}

// 批量提交
export function submits(data) {
  return request({
    url: '/mes/work/batchSubmit',
    method: 'post',
    data
  })
}
// 工单缓存
export function cacheWork() {
  return request({
    url: '/mes/work/cacheWork',
    method: 'get'
  })
}

// 复卷方向字典
export function rewindingDirection() {
  return request({
    url: '/base/dict/rewindingDirection',
    method: 'get'
  })
}

// 查询工艺完成情况
export function queryPrcState(id) {
  return request({
    url: '/mes/work/checkFinish?id=' + id,
    method: 'get'
  })
}

// 查询物料存量
export function queryMatStock(id) {
  return request({
    url: '/erp/current_stock/getStock?materialId=' + id,
    method: 'get'
  })
}

// 查询工单状态
export function queryWorkState() {
  return request({
    url: '/mes/work/state',
    method: 'get'
  })
}

// 驳回
export function reject(id, reason) {
  return request({
    url: '/mes/work/reject?id=' + id + '&reason=' + reason,
    method: 'get'
  })
}

// 根据工单号潮安县
export function queryByCode(code) {
  return request({
    url: '/mes/work/findByCode?code=?' + code,
    method: 'get'
  })
}

// 获取模块接口
export function getApis() {
  return request({
    url: `/edi/apis?module=WORK`,
    method: 'get'
  })
}

// 保存完成工单备注
export function saveFinishRemark(finishRemark, workId) {
  return request({
    url: '/mes/work/saveFinishRemark?workId=' + workId + '&finishRemark=' + finishRemark,
    method: 'get'
  })
}

// 飞虹仓库
export function feiHongWarehouse() {
  return request({
    url: '/api/feihong/jd/warehouse',
    method: 'get'
  })
}
// 飞虹仓位
export function feiHongLocation(code) {
  return request({
    url: '/api/feihong/jd/location?code=' + code,
    method: 'get'
  })
}

export function workDeliver(id) {
  return request({
    url: `/mes/work/workDeliver?workId=${id}`,
    method: 'get'
  })
}

export function partialShipment(data) {
  return request({
    url: '/mes/work/partialShipment',
    method: 'post',
    data
  })
}

// 获取展开子工单列配置
export function tableColumn2() {
  return request({
    url: '/mes/work/childTable',
    method: 'get'
  })
}

// 批量获取工单完成情况
export function getFinishBatch(data) {
  return request({
    url: '/mes/work/finishBatch',
    method: 'post',
    data
  })
}

// 批量工单完成
export function finishBatchPut(data) {
  return request({
    url: '/mes/work/finishBatch',
    method: 'put',
    data
  })
}

// 批量获取合版工单完成情况
export function getFinishUnionBatch(data) {
  return request({
    url: '/mes/work/finishUnionBatch',
    method: 'post',
    data
  })
}

// 批量合版工单完成
export function finishUnionPut(data) {
  return request({
    url: '/mes/work/finishUnionBatch',
    method: 'put',
    data
  })
}

//根据工艺id查询设备
export function getProcessMachine(id) {
  return request({
    url: `/base/machine/queryByProcessId?processId=${id}`,
    method: 'get'
  })
}

//获取所有切纸设备
export function workCutMachine(id) {
  return request({
    url: `/base/machine/workCut`,
    method: 'get'
  })
}


export function sendEsok(id) {
  return request({
    url: `/mes/work/esko?id=${id}`,
    method: 'get'
  })
}

// 变更备注保存接口
export function changeRemark(data) {
  return request({
    url: '/mes/work/changeRemark',
    method: 'post',
    data
  })
}

// 翻单显示列
export function flipWorkTable() {
  return request({
    url: '/mes/work/flipWorkTable',
    method: 'get'
  })
}
// 获取上查下查数据
export function getDownUpData(data) {
  return request({
    url: '/mes/work/relatedOrders?'+ qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}

// 保存工单打印PDF到MinIO
export function savePrintPdf(workId, pdfFileName) {
  return request({
    url: `/mes/work/savePrintPdf?workId=${workId}&pdfFileName=${encodeURIComponent(pdfFileName)}`,
    method: 'get'
  })
}


export default {
  packingCalculation,
  calculationUnion,
  calculationBusiness,
  autoCreateWork,
  flipWorkTable,
  tableColumn2,
  partialShipment,
  workDeliver,
  feiHongWarehouse,
  feiHongLocation,
  splitChildren,
  unionWorkToHybrid,
  queryByCode,
  saveFinishRemark,
  reject,
  queryWorkState,
  queryMatStock,
  queryPrcState,
  rewindingDirection,
  cacheWork,
  submits,
  saveSort,
  unlock,
  lock,
  synWorkSheet,
  syncWorkNumber,
  sheetSplit,
  workSplit,
  getOutDetail,
  compare,
  shut,
  querySpecialColor,
  queryPeintModel,
  addUnion,
  add,
  updateWork,
  edit,
  delFile,
  queryById,
  submit,
  upload,
  tableColumn,
  submitSheet,
  finishSheet,
  cancelSheet,
  finish,
  unionFinish,
  finishUnionSheet,
  workQuery,
  getPinbanInfo,
  getPinbanFile,
  getApis,
  getFinishBatch,
  getFinishUnionBatch,
  finishBatchPut,
  finishUnionPut,
  getProcessMachine,
  workCutMachine,
  sendEsok,
  changeRemark,
  getDownUpData,
  savePrintPdf
}
