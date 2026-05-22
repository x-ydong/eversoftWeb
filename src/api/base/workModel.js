import request from '@/utils/request'

export function query() {
  return request({
    url: '/base/work-model',
    method: 'get'
  })
}

export function add(data) {
  return request({
    url: '/base/work-model',
    method: 'post',
    data
  })
}

export function edit(data) {
  return request({
    url: '/base/work-model',
    method: 'put',
    data
  })
}

export function del(ids) {
  return request({
    url: '/base/work-model',
    method: 'delete',
    data: ids
  })
}

export function queryBusinessType() {
  return request({
    url: '/base/work-model/business',
    method: 'get'
  })
}

export function queryById(id) {
  return request({
    url: `/base/work-model/${id}`,
    method: 'get'
  })
}

export function disabled(id) {
  return request({
    url: '/base/work-model/disabled?id=' + id,
    method: 'get'
  })
}

export function enabled(id) {
  return request({
    url: '/base/work-model/enabled?id=' + id,
    method: 'get'
  })
}

export function queryAll(params) {
  return request({
    url: '/base/work-model/queryAll',
    method: 'get',
    params
  })
}

export function tableColumn() {
  return request({
    url: '/base/work-model/table',
    method: 'get'
  })
}

// 获取建模纸张筛选类型
export function getModelPaperType() {
  return request({
    url: `/base/material/modelPaperType`,
    method: 'get'
  })
}

// 获取建模纸张
export function getModelPaper(ids) {
  return request({
    url: `/base/material/modelPaper`,
    method: 'post',
    data: ids
  })
}

// 获取上道生产状态
export function getDuceState() {
  return request({
    url: `/base/enum/produceState`,
    method: 'get'
  })
}

// 获取生产状态
export function getProduceState() {
  return request({
    url: `/base/enum/produceState`,
    method: 'get'
  })
}

export default {
  tableColumn,
  queryAll,
  enabled,
  disabled,
  queryById,
  query,
  add,
  edit,
  del,
  queryBusinessType,
  getModelPaperType,
  getModelPaper,
  getDuceState,
  getProduceState
}
