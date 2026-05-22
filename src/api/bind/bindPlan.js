import request from '@/utils/request'

// 获取列表列配置
export function tableColumn() {
  return request({
    url: '/mes/bind-plan/bindPlanColumn',
    method: 'get'
  })
}

// 获取组装人
export function getBindPeoples() {
  return request({
    url: '/mes/bind-plan/bindPeoples',
    method: 'get'
  })
}

// 获取工艺名称
export function getBindProcess() {
  return request({
    url: '/base/process/bindProcess',
    method: 'get'
  })
}

// 保存排序按钮
export function saveSort(data) {
  return request({
    url: '/mes/bind-plan/planSchSaveSort',
    method: 'post',
    data
  })
}

// 取消加急/挂起
export function cancelEmerg(planId) {
  return request({
    url: `/mes/bind-plan/cancelEmerg?planId=${planId}`,
    method: 'get'
  })
}
// 加急/挂起
export function emerg(params) {
  return request({
    url: `/mes/bind-plan/emerg`,
    method: 'get',
    params
  })
}

// 终止任务
export function finishPlan(params) {
  return request({
    url: `/mes/bind-plan/finishPlan`,
    method: 'get',
    params
  })
}

// 终止,完工接口成功后调用
export function savePlans(bindPeopleId) {
  return request({
    url: `/mes/bind-plan/savePlans?bindPeopleId=${bindPeopleId}`,
    method: 'get'
  })
}

// 分配任务
export function planSch(data) {
  return request({
    url: `/mes/bind-plan/planSch`,
    method: 'post',
    data
  })
}

// 准备
export function bindReady(bindPeopleId, planId) {
  return request({
    url: `/mes/bind-plan/bindReady?bindPeopleId=${bindPeopleId}&planId=${planId}`,
    method: 'post'
  })
}

// 开工
export function bindBegin(bindPeopleId, planId) {
  return request({
    url: `/mes/bind-plan/bindBegin?bindPeopleId=${bindPeopleId}&planId=${planId}`,
    method: 'post'
  })
}

// 获取完工情况
export function getFinish(id) {
  return request({
    url: `/mes/bind-plan/finish?planId=${id}`,
    method: 'get'
  })
}

// 完工
export function bindFinish(data) {
  return request({
    url: `/mes/bind-plan/bindFinish`,
    method: 'post',
    data
  })
}
// 取消完工
export function cancelFinish(planId) {
  return request({
    url: `/mes/bind-plan/cancelFinish?planId=${planId}`,
    method: 'get'
  })
}

// 打印
export function printOrder(params) {
  return request({
    url: `/mes/bind-plan/print`,
    method: 'get',
    params
  })
}

// 获取报工记录 table列
export function getHistoryTableCol() {
  return request({
    url: `/mes/bind-record/bindRecordTable`,
    method: 'get'
  })
}

export default {
  tableColumn,
  getBindPeoples,
  getBindProcess,
  saveSort,
  cancelEmerg,
  emerg,
  finishPlan,
  savePlans,
  planSch,
  bindReady,
  bindBegin,
  bindFinish,
  cancelFinish,
  getFinish,
  printOrder,
  getHistoryTableCol
}

