import request from '@/utils/request'
import qs from 'qs'

// 根据ID查询
export function getid(id) {
  return request({
    url: '/crm/pay-style/get?id=' + id,
    method: 'get',
  })
}

// 根据pid查询
export function geList(id) {
  return request({
    url: '/crm/pay-style/list?id=' + id,
    method: 'get',
  })
}

// 保存or更新
export function save(data) {
  return request({
    url: '/crm/pay-style/save',
    method: 'post',
    data
  })
}