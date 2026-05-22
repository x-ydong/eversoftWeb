import request from '@/utils/request'
import qs from 'qs'
// 新增
export function add(data) {
  return request({
    url: '/base/material',
    method: 'post',
    data
  })
}

// 修改
export function edit(data) {
  return request({
    url: '/base/material',
    method: 'put',
    data
  })
}

// 停用物料
export function disabled() {
  return request({
    url: '/base/material/disabled',
    method: 'get'
  })
}

//   启用物料
export function enabled() {
  return request({
    url: '/base/material/enabled',
    method: 'get'
  })
}

//  导出物料
export function download() {
  return request({
    url: '/base/material/download',
    method: 'get'
  })
}

//  导入物料
export function importExcel() {
  return request({
    url: '/base/material/download',
    method: 'get'
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/base/material/table',
    method: 'get'
  })
}

// 获取所有物料基本类型
export function materialBaseType() {
  return request({
    url: '/base/material/materialBaseType',
    method: 'get'
  })
}

// 获取所有物料品牌
export function materialBrand() {
  return request({
    url: '/base/material/materialBrand',
    method: 'get'
  })
}

// 获取所有物料等级
export function materialLevel() {
  return request({
    url: '/base/material/materialLv',
    method: 'get'
  })
}

// 获取建模纸张
export function getModelPaper(ids) {
  return request({
    url: '/base/material/modelPaper',
    method: 'post',
    data: ids
  })
}

// 工单--确认更改物料
export function changeWorkMaterial(data) {
  return request({
    url: '/mes/work/changeWorkMaterial?workId=' + data.workId,
    method: 'post',
    data: data.materialList
  })
}

// 工单--确认更改工艺
export function changeWorkProcess(data) {
  return request({
    url: '/mes/work/changeWorkProcess',
    method: 'post',
    data
  })
}

// 根据建模部件id获取工单部件物料
export function getPartPaper(id) {
  return request({
    url: `/base/material/workPartMaterial/${id}`,
    method: 'get'
  })
}

// 获取物料计划数
export function getMaterialPlanNumber(workId, materialId) {
  return request({
    url: `/base/material/planNumber/?workId=${workId}&materialId=${materialId}`,
    method: 'get'
  })
}

export function dieRecordColumn() {
  return request({
    url: '/mes/work-record/dieRecordColumn',
    method: 'get'
  })
}

export function dieRecordGet(params) {
  return request({
    url: '/mes/work-record/dieRecord?' + qs.stringify(params, {
      indices: false
    }),
    method: 'get'
  })
}

// 物料单位下拉
export function materialUnit() {
  return request({
    url: '/acl/combo/materialUnit',
    method: 'get'
  })
}


// 批量更新 单价  / 指导价
export function batchUpdatePrice(data) {
  return request({
    url: '/base/material/batchUpdate',
    method: 'post',
    data
  })
}



// 导入物料显示列
export function importMaterialTable() {
  return request({
    url: '/base/material/importMaterialTable',
    method: 'get'
  })
}



export default {
  importMaterialTable,
  batchUpdatePrice,
  materialUnit,
  dieRecordColumn,
  dieRecordGet,
  changeWorkProcess,
  changeWorkMaterial,
  add,
  edit,
  importExcel,
  disabled,
  enabled,
  download,
  tableColumn,
  materialBaseType,
  materialLevel,
  materialBrand,
  getModelPaper,
  getPartPaper,
  getMaterialPlanNumber
}
