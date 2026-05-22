import request from '@/utils/request'

// 审核
export function review(data) {
  return request({
    url: '/erp/pricing/review',
    method: 'post',
    data
  })
}

// 反审核
export function unreview(id) {
  return request({
    url: '/erp/pricing/unreview?id=' + id,
    method: 'get'
  })
}

// 保存
export function save(data) {
  return request({
    url: '/erp/pricing/save',
    method: 'post',
    data
  })
}

// 作废
export function del(id, reason) {
  return request({
    url: '/erp/pricing/invalid?id=' + id + 'reason=' + reason,
    method: 'get'
  })
}

// 根据id查询
export function queryById(id) {
  return request({
    url: '/erp/pricing/get?id=' + id,
    method: 'get'
  })
}


// 核价
export function cost(id) {
  return request({
    url: '/erp/pricing/cost?id=' + id,
    method: 'get'
  })
}

// 核价保存
export function costSave(data) {
  return request({
    url: '/erp/pricing/costSave',
    method: 'post',
    data
  })
}


// 印后列配
export function queryAfterTable() {
  return request({
    url: '/erp/pricing/afterTable',
    method: 'get'
  })
}

// 切纸列配
export function queryCutTable() {
  return request({
    url: '/erp/pricing/cutTable',
    method: 'get'
  })
}

// 成型列配
export function queryFormingTable() {
  return request({
    url: '/erp/pricing/formingTable',
    method: 'get'
  })
}

//发料列配
export function queryMaterialTable() {
  return request({
    url: '/erp/pricing/materialTable',
    method: 'get'
  })
}

//印刷列配
export function queryPrintTable() {
  return request({
    url: '/erp/pricing/printTable',
    method: 'get'
  })
}

//印前列配
export function queryPreTable() {
  return request({
    url: '/erp/pricing/preTable',
    method: 'get'
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/erp/pricing/table',
    method: 'get'
  })
}

// 建模转部件
export function modelToPart(data) {
  return request({
    url: '/erp/pricing/modelToPart',
    method: 'post',
    data
  })
}

// 核价料费列配
export function materialTableColumn() {
  return request({
    url: '/erp/pricing_cost/materialTable',
    method: 'get'
  })
}

// 工费列配
export function processTableColumn() {
  return request({
    url: '/erp/pricing_cost/processTable',
    method: 'get'
  })
}

// 明细列配
export function sumTableColumn() {
  return request({
    url: '/erp/cost_accounting/summaryTable',
    method: 'get'
  })
}

export default {
  sumTableColumn,
  processTableColumn,
  materialTableColumn,
  modelToPart,
  costSave,
  queryPreTable,
  queryPrintTable,
  queryMaterialTable,
  queryMaterialTable,
  queryAfterTable,
  queryFormingTable,
  review,
  save,
  del,
  cost,
  unreview,
  queryById,
  tableColumn
}
