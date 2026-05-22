import request from '@/utils/request'

// 查询工艺信息
export function queryProcess() {
  return request({
    url: '/base/process',
    method: 'get'
  })
}

export function add(data) {
  return request({
    url: '/base/process',
    method: 'post',
    data
  })
}

export function edit(data) {
  return request({
    url: '/base/process',
    method: 'put',
    data
  })
}

export function del(ids) {
  const data = Array.of(ids)
  return request({
    url: '/base/process',
    method: 'delete',
    data
  })
}

// 根据id查询工艺信息
export function queryProcessById(id) {
  return request({
    url: `/base/process/${id}`,
    method: 'get'
  })
}

export function download() {
  return request({
    url: '/base/process/download',
    method: 'get'
  })
}

// 导入待定
/* export function importExcel() {
  return request({
    url: '/base/process/importExcel',
    method: 'put'
  })
} */

export function tableColumn() {
  return request({
    url: '/base/process/table',
    method: 'get'
  })
}

// 获取所有已启用的印前工艺
export function getPreProcess() {
  return request({
    url: '/base/process/preProcess',
    method: 'get'
  })
}

// 查询公式
export function queryFormula(processId,type) {
  return request({
    url: '/erp/diy_formula/get?processId=' + processId + '&type='+ type,
    method: 'get'
  })
}

// 印刷类型的打开印刷核价计价-查询公式
export function queryPrintFormula(processId,type) {
  return request({
    url: '/erp/diy_formula/getValuation?processId=' + processId + '&type='+ type,
    method: 'get'
  })
}

// 保存公式
export function saveFormula(data) {
  return request({
    url: '/erp/diy_formula/save',
    method: 'post',
    data
  })
}
// 获取部件工艺路线
export function getComponentRouting(partId) {
  return request({
    url: `/mes/work-plan/partFlow?partId=${partId}`,
    method: 'get'
  })
}
// 获取工单工艺路线
export function getWorkOrderRouting(workId) {
  return request({
    url: `/mes/work-plan/workFlow?workId=${workId}`,
    method: 'get'
  })
}
// 获取联机工艺设置的工艺选项
export function getProcess() {
  return request({
    url: '/acl/combo/OnlineProcess',
    method: 'get'
  })
}

// 获取客户类型
export function getCustomerType() {
  return request({
    url: '/base/customer/customerType',
    method: 'get'
  })
}
// 获取产品类型
export function getProductType(id) {
  return request({
    url: `/base/material-type/subordinate/${id}`,
    method: 'get'
  })
}
// 获纸张类型
export function getPaperType(id) {
  return request({
    url: `/base/material/workPartMaterial/${id}`,
    method: 'get'
  })
}
// 提交印刷核价计价-公式
export function saveValuation(data) {
  return request({
    url: `/erp/diy_formula/saveValuation`,
    method: 'post',
    data
  })
}

export default {
  saveFormula,
  queryFormula,
  queryPrintFormula,
  tableColumn,
  download,
  queryProcessById,
  add,
  edit,
  del,
  queryProcess,
  getPreProcess,
  getComponentRouting,
  getWorkOrderRouting,
  getProcess,
  getCustomerType,
  getProductType,
  getPaperType,
  saveValuation
}
