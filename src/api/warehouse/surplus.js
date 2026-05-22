import request from '@/utils/request'
import qs from 'qs'

// 查询
export function query(data) {
  return request({
    url: '/erp/surplus/query?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

// 详情
export function getDetail(id) {
  return request({
    url: '/erp/surplus/get?id=' + id,
    method: 'get',
  })
}

// 删除
export function del(id) {
  return request({
    url: '/erp/surplus/invalid?id=' + id,
    method: 'get',
  })
}

// 反审核
export function unReview(id) {
  return request({
    url: '/erp/surplus/unReview?id=' + id,
    method: 'get',
  })
}

// 审核
export function review(data) {
  return request({
    url: '/erp/surplus/review',
    method: 'post',
    data
  })
}

// 保存
export function save(data) {
  return request({
    url: '/erp/surplus/save',
    method: 'post',
    data
  })
}

// 编辑列
export function getTable() {
  return request({
    url: '/erp/surplus/table',
    method: 'get'
  })
}

export default {
  query,
  getDetail,
  del,
  unReview,
  review,
  save,
  getTable
}