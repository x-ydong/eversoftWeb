import request from '@/utils/request'

// 成本核算
export function queryFormCost(id) {
  return request({
    url: '/mes/work/costAccounting?id=' + id,
    method: 'get',
  })
}

// 原料表
export function matTableColumn() {
  return request({
    url: '/erp/cost_accounting/materialTable',
    method: 'get',
  })
}

// 工艺表
export function prsTableColumn() {
  return request({
    url: '/erp/cost_accounting/processTable',
    method: 'get',
  })
}

// 明细表
export function sumTableColumn() {
  return request({
    url: '/erp/cost_accounting/summaryTable',
    method: 'get',
  })
}

export function save(data) {
  return request({
    url: '/erp/cost_accounting/save',
    method: 'post',
    data
  })
}



export default {
  save,
  queryFormCost,
  matTableColumn,
  prsTableColumn,
  sumTableColumn
}