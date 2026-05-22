import request from '@/utils/request'
import qs from 'qs'

// 获取所有客户
export function customer () {
  return request({
    url: '/acl/combo/customer',
    method: 'get'
  })
}
// 获取编辑列配置
export function tableColumn () {
  return request({
    url: '/mes/record-salary/salaryColumn',
    method: 'get'
  })
}
// 获取编辑列配置
export function tableColumn2 () {
  return request({
    url: '/mes/record-salary/reviewSalaryColumn',
    method: 'get'
  })
}
// 获取单据状态
export function getStates () {
  return request({
    url: '/mes/record-salary/state',
    method: 'get'
  })
}

// 审核
export function review (data) {
  return request({
    url: '/mes/record-salary/review',
    method: 'post',
    data
  })
}

// 反审核
export function disReview (data) {
  return request({
    url: '/mes/record-salary/disReview',
    method: 'post',
    data
  })
}

// 保存
export function save (data) {
  return request({
    url: '/mes/record-salary/save',
    method: 'post',
    data
  })
}

// 作废
export function del (data) {
  return request({
    url: '/mes/record-salary/delete',
    method: 'post',
    data
  })
}
// 导出
export function downloadUpdate () {
  return request({
    url: '/mes/record-salary/downloadRecordSalary',
    method: 'get',
    responseType: 'blob'
  })
}
export function getProcessTypeClass () {
  return request({
    url: `/base/dict/processType`,
    method: 'get'
  })
}


//展开行 明细查询接口
export function queryReviewSalary (params) {
  return request({
    url: `/mes/record-salary/queryReviewSalary?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}

// 获取工艺类型
export function getProcessType () {
  return request({
    url: `/base/process-type`,
    method: 'get',
  })
}
// 获取工艺类型下的全部工艺
export function getProcessTypeDetails (id) {
  return request({
    url: `/base/process?processTypeId=${id}&enabled=true&current=1&size=999`,
    method: 'get',
  })
}


// 获取切纸操作人 
export function getCutPeoples () {
  return request({
    url: `/mes/plan-cut/cutPeoples?machId=null`,
    method: 'get',
  })
}
// 获取印前操作人 
export function getPrePeoples () {
  return request({
    url: `/mes/plan-pre/prePeoples?machId=null`,
    method: 'get',
  })
}
// 获取印刷操作人 
export function getPintPeoples () {
  return request({
    url: `/mes/plan-print/printPeoples?machId=null`,
    method: 'get',
  })
}
// 获取印后操作人 
export function getAfterPeoples () {
  return request({
    url: `/mes/plan-after/afterPeoples?machId=null`,
    method: 'get',
  })
}
export default { customer, tableColumn, tableColumn2, getStates, review, disReview, save, downloadUpdate, getProcessTypeClass, del, queryReviewSalary, getProcessType, getProcessTypeDetails, getCutPeoples, getPrePeoples, getPintPeoples, getAfterPeoples }
