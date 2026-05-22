import request from '@/utils/request'

// 获取组装单列表列配置
export function tableColumn() {
  return request({
    url: '/mes/bind/bindTable',
    method: 'get'
  })
}

// 查询组装任务表列配置
export function taskTableColumn() {
  return request({
    url: '/mes/bind/bindTaskTable',
    method: 'get'
  })
}

// 查询查询组装明细表列配置
export function taskDetailTableColumn() {
  return request({
    url: '/mes/bind/detailTable',
    method: 'get'
  })
}

// 查询组装物料表列配置
export function materialTableColumn() {
  return request({
    url: '/mes/bind/materialTable',
    method: 'get'
  })
}

// 查询组装工艺表列配置
export function processTableColumn() {
  return request({
    url: '/mes/bind/processTable',
    method: 'get'
  })
}

// 获取状态下拉框
export function getState() {
  return request({
    url: '/mes/bind/state',
    method: 'get'
  })
}

// 查询组装单数据
export function queryBindData() {
  return request({
    url: '/mes/bind/binds',
    method: 'get'
  })
}

// 查询组装单任务表数据
export function queryTaskData() {
  return request({
    url: '/mes/bind/bindTasks',
    method: 'get'
  })
}

// 查询组装单物料表数据
export function queryMaterialData() {
  return request({
    url: '/mes/bind/materialTable',
    method: 'get'
  })
}

// 新增
export function add(data) {
  return request({
    url: '/mes/bind',
    method: 'post',
    data
  })
}

// 更新
export function update(data) {
  return request({
    url: '/mes/bind',
    method: 'put',
    data
  })
}

// 完成
export function finish(data) {
  return request({
    url: '/mes/bind/finish',
    method: 'put',
    data
  })
}

// 审核
export function review(id) {
  return request({
    url: '/mes/bind/review?id=' + id,
    method: 'get'
  })
}

// 反审核
export function disReview(id) {
  return request({
    url: '/mes/bind/disReview?id=' + id,
    method: 'get'
  })
}

// 确认
export function sure(data) {
  return request({
    url: '/mes/bind/sure',
    method: 'post',
    data
  })
}

// 根据id查询组装单
export function queryById(id) {
  return request({
    url: '/mes/bind/findById?id=' + id,
    method: 'get'
  })
}

// 终止
export function termination(id, reason) {
  return request({
    url: `/mes/bind/cancel?id=${id}&reason=${reason}`,
    method: 'get'
  })
}

// 作废
export function deleteOrder(id, reason) {
  return request({
    url: `/mes/bind/delete?id=${id}&reason=${reason}`,
    method: 'get'
  })
}

// 提交
export function submitOrder(id) {
  return request({
    url: `/mes/bind/submit?id=${id}`,
    method: 'get'
  })
}

// 获取组装工艺
export function getBindProcess() {
  return request({
    url: `/base/process/bindProcess`,
    method: 'get'
  })
}

// 获取完成情况
export function getBindFinish(id) {
  return request({
    url: `/mes/bind/finish?id=${id}`,
    method: 'get'
  })
}
// 物料变更
export function materialChange(data, id) {
  return request({
    url: `/mes/bind/changeBindMaterial?bindId=${id}`,
    method: 'post',
    data
  })
}
// 组装单改单
export function bindOrderChange(id) {
  return request({
    url: `/mes/bind/modifyBind?bindId=${id}`,
    method: 'get'
  })
}

export default {
  queryById,
  sure,
  disReview,
  review,
  finish,
  add,
  update,
  queryBindData,
  tableColumn,
  taskTableColumn,
  taskDetailTableColumn,
  materialTableColumn,
  termination,
  deleteOrder,
  submitOrder,
  getBindProcess,
  processTableColumn,
  getBindFinish,
  getState,
  materialChange,
  bindOrderChange
}

