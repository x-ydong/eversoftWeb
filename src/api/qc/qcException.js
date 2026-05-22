import request from '@/utils/request'
import qs from 'qs'

export function queryTable(params) {
  return request({
    url: '/erp/qualityAbnormal/query?' + qs.stringify(params, { indices: false }),
    method: 'get'
  })
}

export function getDeatail(id) {
  return request({
    url: `/erp/qualityAbnormal/get?id=${id}`,
    method: 'post'
  })
}

export function save(data) {
  return request({
    url: `/erp/qualityAbnormal/save`,
    method: 'post',
    data
  })
}

export function review(data) {
  return request({
    url: `/erp/qualityAbnormal/review`,
    method: 'put',
    data
  })
}

export function unReview(params) {
  return request({
    url: `/erp/qualityAbnormal/unReview?` + qs.stringify(params, { indices: false }),
    method: 'put'
  })
}

export function finish(params) {
  return request({
    url: `/erp/qualityAbnormal/finish?` + qs.stringify(params, { indices: false }),
    method: 'put'
  })
}

export function getImportList(params) {
  return request({
    url: `/erp/quality/query?` + qs.stringify(params, { indices: false }),
    method: 'get'
  })
}

export function orderQuery(data) {
  return request({
    url: '/erp/qualityAbnormal/queryImport?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

// 获取上传列表
export function getUpdataTable(id) {
  return request({
    url: `/erp/abnormalPrevent/file?resourceId=${id}`,
    method: 'get'
  })
}

// 删除
export function removeDown(id) {
  return request({
    url: `/erp/abnormalPrevent/file?id=` + id,
    method: 'delete'
  })
}

// 文件列表
export function abnormalFile(id) {
  return request({
    url: '/erp/qualityAbnormal/file?resourceId=' + id,
    method: 'get'
  })
}
export function invalid(params) {
  return request({
    url: '/erp/qualityAbnormal/invalid',
    method: 'get',
    params
  })
}
