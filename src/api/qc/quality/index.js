import request from '@/utils/request'
import qs from 'qs'

// 查询表格数据
export function queryTable(params) {
  return request({
    url: `/erp/quality/query?` + qs.stringify(params, { indices: false }),
    method: 'get'
  })
}
export function queryTableOne(id) {
  return request({
    url: `/erp/quality/get?id=${id}`,
    method: 'post'
  })
}

// 保存
export function save(data) {
  return request({
    url: `/erp/quality/save`,
    method: 'post',
    data
  })
}

// 审核
export function review(data) {
  return request({
    url: `/erp/quality/review`,
    method: 'put',
    data
  })
}

// 反审核
export function unReview(params) {
  return request({
    url: `/erp/quality/unReview`,
    method: 'put',
    params
  })
}

// 完成
export function finish(params) {
  return request({
    url: `/erp/quality/finish`,
    method: 'put',
    params
  })
}

// 查询导入任务
export function queryTask(params) {
  return request({
    url: `/erp/qualityTask/query?` + qs.stringify(params, { indices: false }),
    method: 'get'
  })
}

export function qcclock(id) {
  return request({
    url: `/erp/qc/plan/plan/${id}`,
    method: 'get'
  })
}
// 禁用启用
export function enabled(id) {
  return request({
    url: `/erp/qc/plan/enabled?id=${id}`,
    method: 'DELETE'
  })
}

export function deletePlan(id) {
  return request({
    url: `/erp/qc/plan/deletePlan/${id}`,
    method: 'DELETE'
  })
}

export function invalid(params) {
  return request({
    url: `/erp/quality/invalid`,
    method: 'get',
    params
  })
}