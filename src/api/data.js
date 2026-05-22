import request from '@/utils/request'
import qs from 'qs'

export function initData(url, params) {
  return request({
    url: url + '?' + qs.stringify(params, { indices: false }),
    method: 'get'
  })
}

export function download(url, params) {
  return request({
    url: url + '?' + qs.stringify(params, { indices: false }),
    method: 'get',
    responseType: 'blob'
  })
}

// 表格页面保存/修改列配置
export function updateColumn(data) {
  return request({
    url: '/acl/column',
    method: 'put',
    data
  })
}
// 表格页面删除 保存列配置
export function delSaveColumn(data) {
  return request({
    url: '/acl/column/init',
    method: 'POST',
    data
  })
}
