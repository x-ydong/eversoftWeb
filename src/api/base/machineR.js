import request from '@/utils/request'
import qs from 'qs'
// 设备维修

// 新增、更新维修单
export function save(data) {
  return request({
    url: '/mes/mach-repair',
    method: 'post',
    data
  })
}

// 列表
export function list(data) {
  return request({
    url: '/mes/mach-repair/list?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}




//   完成
export function finish(id) {
  return request({
    url: '/mes/mach-repair/finish?id=' + id,
    method: 'get'
  })
}

//   作废
export function drop(id) {
  return request({
    url: '/mes/mach-repair/delete?id=' + id,
    method: 'get'
  })
}

//  根据id获取
export function queryById(id) {
  return request({
    url: '/mes/mach-repair/get?id=' + id,
    method: 'GET'
  })
}

// 查询单据状态
export function queryState() {
  return request({
    url: `/mes/mach-repair/states`,
    method: 'GET'
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/mes/mach-repair/table',
    method: 'get'
  })
}

// 获取维修明细列配
export function detailTableColumn() {
  return request({
    url: '/mes/mach-repair/tableDetail',
    method: 'get'
  })
}

// 审核
export function review(id) {
  return request({
    url: '/mes/mach-repair/review?id=' + id,
    method: 'get'
  })
}

// 反审核
export function disReview(id) {
  return request({
    url: '/mes/mach-repair/unReview?id=' + id,
    method: 'get'
  })
}

// 获取所有维修类型
export function queryAllType() {
  return request({
    url: '/mes/mach-repair/type',
    method: 'get'
  })
}

// 获取所有维修人
export function queryAllWorkPeople() {
  return request({
    url: '/acl/user/workPeople',
    method: 'get'
  })
}

// 获取所有岗位为业务员的用户
export function queryAlBusinessPeople() {
  return request({
    url: '/acl/user/queryAllBusinessPeople',
    method: 'get'
  })
}
export default {
  queryAlBusinessPeople,
  queryAllWorkPeople,
  queryAllType,
  review,
  disReview,
  save,
  list,
  finish,
  drop,
  queryById,
  queryState,
  tableColumn,
  detailTableColumn
}
