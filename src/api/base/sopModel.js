import request from '@/utils/request'
import qs from 'qs'
// 分页查询sop模板
export function sopModel(params) {
  return request({
    url: '/base/sop-model?' + qs.stringify(params, {
      indices: false
    }),
    method: 'get'
  })
}

// 新增sop模板
export function sopModelCreate(data) {
  return request({
    url: '/base/sop-model',
    method: 'post',
    data
  })
}


// 启用sop模板
export function sopModelEnabled(id) {
  return request({
    url: '/base/sop-model/enabled?id=' + id,
    method: 'get'
  })
}


// 导入sop模板
export function importData(data,processId) {
  return request({
    url: '/base/sop-model/importData?processId=' + processId,
    method: 'post',
    data
  })
}


// 禁用sop模板
export function sopModelUnEnabled(id) {
  return request({
    url: '/base/sop-model/unEnabled',
    method: 'get'
  })
}


export function delSop(id) {
  return request({
    url:'/base/sop-model/delete?id=' + id,
    method:'get'
  })
}


export default {
  sopModel
}
