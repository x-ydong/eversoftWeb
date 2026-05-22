import request from '@/utils/request'
import qs from "qs";


export function del(id) {
  return request({
    url: `/mes/workSheet/invalid?id=${id}`,
    method: 'get'
  })
}

export function save(data) {
  return request({
    url: '/mes/workSheet/save',
    method: 'post',
    data
  })
}

export function review(params) {
  return request({
    url: `/mes/workSheet/review?id=${params.id}`,
    method: 'post',
  })
}

export function unReview(params) {
  return request({
    url: `/mes/workSheet/unReview?id=${params.id}`,
    method: 'post',
  })
}

export function invalid(id) {
  return request({
    url: `/mes/workSheet/invalid?id=${id}`,
    method: 'get',
  })
}

// 编辑列
export function tableColumn() {
  return request({
    url: `/mes/workSheet/workSheetTable`,
    method: 'get'
  })
}

// 查询单条
export function findById(id) {
  return request({
    url: `/mes/workSheet/getById?id=${id}`,
    method: 'get'
  })
}

// 查询导入单据的数据
export function queryTask(params) {
  return request({
    url: `/mes/workSheet/queryWork?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}


export default { del, save, review, unReview, invalid, tableColumn, findById, queryTask }
