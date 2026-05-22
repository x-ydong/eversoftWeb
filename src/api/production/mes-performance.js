import request from '@/utils/request'
/*
  生产执行--报业  和印刷一样
*/

//  1.印刷生产执行列表查询
export function query(params) {
  return request({
    url: '/mes/plan-print',
    method: 'GET',
    params
  })
}
export function getByUserId(userId) {
  return request({
    url: `/erp/staff/getByUserId?userId=${userId}`,
    method: 'get'
  })
}
export function queryPieceworkWage(data) {
  return request({
    url: `mes/salary/queryPieceworkWage`,
    params: data,
    method: 'get'
  })
}
export function getDept() {
  return request({
    url: `/acl/combo/dept`,
    method: 'get'
  })
}
export function getJob() {
  return request({
    url: `/acl/combo/job`,
    method: 'get'
  })
}
export function performanceCenter(data) {
  return request({
    url: `kanban/performanceCenter`,
    method: 'get',
    params: data
  })
}