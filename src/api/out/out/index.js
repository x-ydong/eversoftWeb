import request from '@/utils/request'
import qs from 'qs'

// 新增
export function add(data) {
  return request({
    url: '/acl/dept',
    method: 'post',
    data
  })
}

// 删除
export function del(id) {
  return request({
    // /mes/out/task
    url: `mes/out/task?id=${id}`,
    method: 'delete'
  })
}

// 作废
export function outDel(id, reason) {
  return request({
    url: `mes/out/out?id=${id}&reason=${reason}`,
    method: 'delete'
  })
}

// 作废
export function outTaskDel(id, reason) {
  return request({
    url: `mes/out/task?id=${id}&reason=${reason}`,
    method: 'delete'
  })
}

// 编辑
export function edit(data) {
  return request({
    url: '/acl/dept',
    method: 'put',
    data
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/mes/out/table',
    method: 'get'
  })
}

// 查询外协任务条数
export const getTaskCount = () => {
  return request({
    url: '/mes/out/count',
    method: 'get'
  })
}

// 获取单据状态
export const getOutState = () => {
  return request({
    url: '/mes/out/states',
    method: 'get'
  })
}

// 获取收货人
export const getOutPeoples = () => {
  return request({
    url: `mes/out/peoples`,
    method: 'get'
  })
}

// 回单确定
export const submitSaveReceive = data => {
  return request({
    url: `/mes/out/saveBatchReceive`,
    method: 'post',
    data
  })
}
// 驳回回单记录
export const rejectReceive = (receiveId) => {
  return request({
    url: `/mes/out/rejectReceive?receiveId=${receiveId}`,
    method: 'get'
  })
}

// 查询外协明细
export const getOutDetail = (id) => {
  return request({
    url: `mes/out/outDetail?outId=${id}`,
    method: 'get'
  })
}

// 外协单驳回
export const rejectOut = (id) => {
  return request({
    url: `/mes/out/rejectOut?outId=${id}`,
    method: 'get'
  })
}

// 查询是否显示审批
export const getExamine = () => {
  return request({
    url: `/erp/config/queryAll`,
    method: 'get'
  })
}

// 查询是否显示审批
export const getExamineBtn = () => {
  return request({
    url: `mes/out/isOpen`,
    method: 'get'
  })
}
// 获取外协回单列配置
export function receiptTableColumn() {
  return request({
    url: '/mes/out/taskReceive',
    method: 'get'
  })
}
// 获取上查下查数据
export function getDownUpData(data) {
  return request({
    url: '/mes/out/relatedOrders?'+ qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}
export default {
  add, edit, del, rejectReceive, rejectOut, getExamine, getExamineBtn,
  receiptTableColumn,
  getOutDetail,
  getTaskCount, getDownUpData
}
