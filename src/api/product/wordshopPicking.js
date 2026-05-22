import request from '@/utils/request'
import qs from 'qs'

// 订单，工单。新增单据打开占用功能；
export function orderCacheAddCache(orderNo){
  return request({
    url: '/base/orderCache/addCache',
    method: 'get',
    params:{
      orderNo
    }
  })
} 
export function orderCacheDeleteCache(orderNo){
  return request({
    url: '/base/orderCache/deleteCache',
    method: 'get',
    params:{
      orderNo
    }
  })
} 

// 管理员删除单据占用
export function orderCacheAdminDeleteCache(orderNo){
  return request({
    url: '/base/orderCache/adminDeleteCache',
    method: 'get',
    params:{
      orderNo
    }
  })
} 


// 作废
export function del(id) {
  return request({
    url: `/mes/material-config/delete?id=${id}`,
    method: 'DELETE'
  })
}

// 确认单据
export function affirmReceipts(id) {
  return request({
    url: `/mes/material-config/finish?id=${id}`,
    method: 'get'
  })
}

// 保存单据
export function saveReceipts(data) {
  return request({
    url: `/mes/material-config/save`,
    method: 'POST',
    data
  })
}

// 审核单据
export function auditReceipts(data) {
  return request({
    url: `/mes/material-config/verify`,
    method: 'post',
    data
  })
}

// 反审核单据
export function unreView(id) {
  return request({
    url: `/mes/material-config/verifyBack?id=${id}`,
    method: 'put'
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/mes/material-config/table',
    method: 'get'
  })
}

// 获取状态下拉框
export function getState() {
  return request({
    url: '/mes/material-config/states',
    method: 'get'
  })
}

// 查询单条数据
export function GetById(id) {
  return request({
    url: `/mes/material-config/queryOne?id=${id}`,
    method: 'get'
  })
}
// 获取部门下拉数据
export function getdeptList() {
  return request({
    url: '/acl/combo/dept',
    method: 'get'
  })
}

// 根据获取用户
export function getDeptUser(id) {
  return request({
    url: '/acl/combo/deptUser?id='+id,
    method: 'get'
  })
}

// 仓库下拉框
export function getWarehouse() {
  return request({
    url: '/acl/combo/warehouse',
    method: 'get'
  })
}

// 导入数据
export function outStorageReception(params) {
  return request({
    url: '/mes/material-config/resourceVo?' + qs.stringify(params, { indices: false }),
    method: 'get'
  })
}

// 获取机台下拉框
export function getFacility(params) {
  return request({
    url: '/acl/combo/machine',
    method: 'get'
  })
}

// 车间领料确认列表配置
export function affirmTableColumn() {
  return request({
    url: '/mes/material-config/confirmTable',
    method: 'get'
  })
}

// 车间领料记录配置
export function affirmRecordColumn() {
  return request({
    url: '/mes/material-config/recordTable',
    method: 'get'
  })
}

// 车间领料确认列表配置确认
export function confirmSave(data) {
  return request({
    url: `/mes/material-confirm/save`,
    method: 'post',
    data
  })
}

// 车间领料记录驳回
export function confirmReject(data) {
  return request({
    url: `/mes/material-confirm/reject`,
    method: 'post',
    data
  })
}
// 完成
export function accomplish(id) {
  return request({
    url: `/mes/material-config/over?id=${id}`,
    method: 'get'
  })
}

export default {
  del,
  getDeptUser,
  affirmReceipts,
  saveReceipts,
  auditReceipts,
  unreView,
  tableColumn,
  getState,
  GetById,
  getdeptList,
  getWarehouse,
  outStorageReception,
  getFacility,
  affirmTableColumn,
  affirmRecordColumn,
  confirmSave,
  confirmReject,
  accomplish
}
