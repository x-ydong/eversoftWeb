import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/plm/project/add',
    method: 'post',
    data
  })
}

export function del(id) {
  return request({
    url: `/plm/project/delete?id=${id}`,
    method: 'post'
  })
}
/* 分页查询 */
export function getPaging() {
  return request({
    url: '/base/exception',
    method: 'get'
  })
}

/* 查询列配置 */
export function getTable() {
  return request({
    url: '/base/exception/table',
    method: 'get'
  })
}

/* 查询异常单据类型*/
export function getExceptionForm() {
  return request({
    url: '/base/enum/exceptionForm',
    method: 'get'
  })
}

/* 查询异常类型*/
export function getExceptionTypeEnum() {
  return request({
    url: '/base/enum/exceptionTypeEnum',
    method: 'get'
  })
}

export default {
  add,
  del,
  getPaging,
  getTable,
  getExceptionForm,
  getExceptionTypeEnum
}
