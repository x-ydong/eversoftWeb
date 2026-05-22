/**
 * 借纸 还纸
 */

import request from '@/utils/request'
import qs from 'qs'

// 查询借纸管理表列配置
export function getBorrowTable() {
  return request({
    url: '/erp/circulatePaper/borrowTable',
    method: 'get',
  })
}

// 详情
export function getDetail(id) {
  return request({
    url: '/erp/circulatePaper/get?id=' + id,
    method: 'get',
  })
}

// 作废
export function invalid(id) {
  return request({
    url: '/erp/circulatePaper/invalid?id=' + id,
    method: 'get',
  })
}

// 查询借纸
export function queryBorrowPaper(data) {
  return request({
    url: '/erp/circulatePaper/queryBorrowPaper?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}


// 查询还纸
export function queryReturnPaper(data) {
  return request({
    url: '/erp/circulatePaper/queryReturnPaper?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

// 查询还纸管理表列配置
export function returnTable() {
  return request({
    url: '/erp/circulatePaper/returnTable',
    method: 'get',
  })
}


// 审核
export function review(data) {
  return request({
    url: '/erp/circulatePaper/review',
    method: 'post',
    data
  })
}

// 保存
export function save(data) {
  return request({
    url: '/erp/circulatePaper/save',
    method: 'post',
    data
  })
}

// 反审核
export function unReview(data) {
  return request({
    url: '/erp/circulatePaper/unReview',
    method: 'post',
    data
  })
}





export default {
  getBorrowTable,
  getDetail,
  invalid,
  queryBorrowPaper,
  queryReturnPaper,
  returnTable,
  review,
  save,
  unReview
}