
import request from '@/utils/request'
import qs from 'qs'

export function add(data) {
  return request({
    url: '/base/die',
    method: 'post',
    data
  })
}

export function del(ids) {
  return request({
    url: '/base/die',
    method: 'delete',
    data: ids
  })
}

export function edit(data) {
  return request({
    url: '/base/die',
    method: 'put',
    data
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/base/die/table',
    method: 'get'
  })
}

// 获取刀模详情
export function getDieInfo(id) {
  return request({
    url: `/base/die/${id}`,
    method: 'get'
  })
}

// 激活刀模
export function activateDie(params){
  return request({
    url: '/base/die/activate' + '?' + qs.stringify(params, { indices: false }),
    method: 'get'
  })
}

export default { add, edit, del, tableColumn, getDieInfo,activateDie }
