import request from '@/utils/request'
/* 工单弹窗界面接口 */

// 档案类型---新单/老单
export function archiveCodeSet() {
  return request({
    url: '/base/archive/getCodeSet',
    method: 'get'
  })
}
// 成品质检流程
export function productQcSet() {
  return request({
    url: '/mes/work/productQcSet',
    method: 'get'
  })
}
// 获取所有成品类型
export function getProductType(businessType) {
  return request({
    url: '/base/work-model/allName?business=' + businessType,
    method: 'get'
  })
}

// 建模部件数据结构转换
export function modelToPart(modelIds) {
  return request({
    url: '/mes/work/modelToPart',
    method: 'post',
    data: modelIds
  })
}

// 订单管理-生产规划-建模部件数据结构转换
export function orderModelToPart(modelIds) {
  return request({
    url: '/erp/planning/modelToPart',
    method: 'post',
    data: modelIds
  })
}

// 印刷标准
export function getPrintRule() {
  return request({
    url: '/base/dict/printRule',
    method: 'get'
  })
}

// 来搞方式
export function getManuScript() {
  return request({
    url: '/base/dict/manuscript',
    method: 'get'
  })
}

// 打样方式
export function getProofing() {
  return request({
    url: '/base/dict/proofing',
    method: 'get'
  })
}

// 工单类型
export function getWorkType() {
  return request({
    url: '/base/dict/workType',
    method: 'get'
  })
}

// 打包类型
export function getPackType() {
  return request({
    url: '/base/dict/packType',
    method: 'get'
  })
}

// 质量级别
export function getQcLevel() {
  return request({
    url: '/base/dict/qcLv',
    method: 'get'
  })
}

// 印后列配
export function getWorkAfterTableColumn() {
  return request({
    url: '/mes/workTable/WorkAfter',
    method: 'get'
  })
}

// 成型列配
export function getFormaingTableColumn() {
  return request({
    url: '/mes/workTable/workForming',
    method: 'get'
  })
}

// 印前列配
export function getworkPrepressTableColumn() {
  return request({
    url: '/mes/workTable/workPrepress',
    method: 'get'
  })
}

// 包装印前列配
export function getPackingWorkPrepressTableColumn() {
  return request({
    url: '/mes/workTable/workPrepress/pack',
    method: 'get'
  })
}

// 印刷列配
export function getPrintTableColumn() {
  return request({
    url: '/mes/workTable/workPrint',
    method: 'get'
  })
}

// 用料列配
export function getMatrialTableColumn() {
  return request({
    url: '/mes/workTable/workMaterial',
    method: 'get'
  })
}
// 用料模块选择了白哦
export function workMaterialSelect() {
  return request({
    url: '/mes/workTable/workMaterialSelect',
    method: 'get'
  })
}


// 制版方式
export function getPlateType() {
  return request({
    url: '/base/dict/plateType',
    method: 'get'
  })
}

// 拼版策略
export function getPastUp() {
  return request({
    url: '/base/enum/pasteup',
    method: 'get'
  })
}

// 部件复制
export function copyPart(data) {
  return request({
    url: '/mes/work/copyPart',
    method: 'post',
    data
  })
}

// 审核
export function checkWorkSheet(id) {
  return request({
    url: '/mes/work/review?id=' + id,
    method: 'get'
  })
}


// 新审核接口
export function reviewNew(id) {
  return request({
    url: `mes/work/reviewNew/${id}`,
    method: 'get'
  })
}


// 新反审核接口
export function antiAuditNew(id) {
  return request({
    url: `mes/work/antiAuditNew/${id}`,
    method: 'get'
  })
}


// 反审核
export function backCheckWorkSheet(id) {
  return request({
    url: '/mes/work/disReview?id=' + id,
    method: 'get'
  })
}

// 文件列表
export function fileList(workId) {
  return request({
    url: '/mes/work/file?workId=' + workId,
    method: 'get'
  })
}

// 核报价文件列表
export function fileListPrice(workId) {
  return request({
    url: '/erp/pricing/file?resourceId=' + workId,
    method: 'get'
  })
}


// 生产规划文件列表
export function planFileList(id) {
  return request({
    url: '/erp/planning/file?resourceId=' + id,
    method: 'get'
  })
}

// 文件删除
export function delFile(id) {
  return request({
    url: '/mes/work/file?id=' + id,
    method: 'delete',
  })
}

export function delPlanFile(id) {
  return request({
    url: '/erp/planning/file?id=' + id,
    method: 'delete'
  })
}

// 核价报价
export function delFilePrice(id) {
  return request({
    url: '/erp/pricing/file?id=' + id,
    method: 'delete'
  })
}


// 文件下载
export function downloadFile(filePath) {
  return request({
    url: '/oss/download?filePath=' + filePath,
    method: 'get'
  })
}

// 翻单
export function reorder(id, data) {
  return request({
    url: '/mes/work/reorder?oldId=' + id,
    method: 'post',
    data
  })
}

// 补单
export function replaceOrder(id) {
  return request({
    url: '/mes/work/appendWork?oldId=' + id,
    method: 'get'
  })
}

// 改单
export function modifyOrder(id) {
  return request({
    url: '/mes/work/modifyWork?workId=' + id,
    method: 'get'
  })
}

// 保存分版信息
export function saveSubEdition(data) {
  return request({
    url: '/mes/work/bookSplit',
    method: 'post',
    data
  })
}

// 获取分版信息
export function querySubEdition(workId) {
  return request({
    url: '/mes/work/bookSplit?workId=' + workId,
    method: 'get'
  })
}

// 合版印前列配置
export function getUnionPrepressTableColumn() {
  return request({
    url: '/mes/workTable/workPrepress/union',
    method: 'get'
  })
}

// 合版配件列配置
export function getUnionMatTableColumn() {
  return request({
    url: '/mes/workTable/workMaterial/union',
    method: 'get'
  })
}

// 损耗计算
export function lossCalc(data) {
  return request({
    url: `/mes/work/loss`,
    method: 'put',
    data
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
export function getPinbanFile(partId, type) {
  return request({
    url: `/mes/work/spellFile?partId=${partId}&type=${type}`,
    method: 'get'
  })
}

// 标签工单印刷列
export function queryNoteTableColumn() {
  return request({
    url: `/mes/workTable/noteWorkPrint`,
    method: 'get'
  })
}

// 标签工单印前列
export function queryNoteTablePreColumn() {
  return request({
    url: `/mes/workTable/noteWorkPre`,
    method: 'get'
  })
}

// 合版工单变更物料
export function ChangeWorkMaterial(data) {
  return request({
    url: `/mes/work/changeUnionWorkMaterial`,
    method: 'post',
    data
  })
}

// 纸芯类型下拉框字典 
export function getPaperType() {
  return request({
    url: `/base/dict/paperCoreType`,
    method: 'get'
  })
}

// 凹印工单印刷列表配置
export function gravureWorkPrint() {
  return request({
    url: '/mes/workTable/gravureWorkPrint',
    method: 'get'
  })
}

// 凹印工单印后列表配置
export function gravureWorkAfter() {
  return request({
    url: '/mes/workTable/gravureWorkAfter',
    method: 'get'
  })
}
// 凹印工单成型列配置
export function workForming() {
  return request({
    url: '/mes/workTable/gravureWorkForming',
    method: 'get'
  })
}


// 柔印工单印刷列表配置
export function flexoWorkPrint() {
  return request({
    url: '/mes/workTable/flexoWorkPrint',
    method: 'get'
  })
}

// 分版明细
export function subTabale() {
  return request({
    url: '/mes/workTable/workBook',
    method: 'get'
  })

}

// 工单长江部件保存
export function partConfirmUpdate(data) {
  return request({
    url: `mes/work/partConfirmUpdate`,
    method: 'post',
    data
  })
}


export default {
  reviewNew,
  antiAuditNew,
  subTabale,
  workMaterialSelect,
  workForming,
  flexoWorkPrint,
  gravureWorkAfter,
  gravureWorkPrint,
  getPaperType,
  delPlanFile,
  archiveCodeSet,
  fileListPrice,
  productQcSet,
  queryNoteTablePreColumn,
  queryNoteTableColumn,
  lossCalc,
  getUnionPrepressTableColumn,
  getUnionMatTableColumn,
  modifyOrder,
  replaceOrder,
  getProductType,
  getPrintRule,
  getManuScript,
  getProofing,
  getWorkType,
  getPackType,
  getQcLevel,
  getWorkAfterTableColumn,
  getFormaingTableColumn,
  getworkPrepressTableColumn,
  getPrintTableColumn,
  getMatrialTableColumn,
  getPlateType,
  getPastUp,
  modelToPart,
  orderModelToPart,
  backCheckWorkSheet,
  checkWorkSheet,
  copyPart,
  fileList,
  delFile,
  delFilePrice,
  downloadFile,
  reorder,
  getPackingWorkPrepressTableColumn,
  querySubEdition,
  saveSubEdition,
  getPinbanInfo,
  getPinbanFile,
  planFileList,
  ChangeWorkMaterial,
  partConfirmUpdate
}
