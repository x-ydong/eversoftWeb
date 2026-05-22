import request from '@/utils/request'
import qs from 'qs'

//导入
export function toLead(data) {
  return request({
    url: '/erp/machine_upkeep/importExcel',
    method: 'post',
    data: data
  })
}

//删除
export function drop(id) {
  return request({
    url: '/erp/machine_upkeep/delete?id=' + id,
    method: 'get',
  })
}
//添加
export function add(data) {
  return request({
    url: '/erp/upkeep/save',
    method: 'post',
    data
  })
}
//基础添加
export function base_add(data) {
  return request({
    url: '/erp/machine_upkeep/save',
    method: 'post',
    data
  })
}
export function check(data) {
  return request({
    url: '/erp/upkeep/review',
    method: 'post',
    data
  })
}
//反审核
export function recheck(data) {
  return request({
    url: `/erp/upkeep/unreview?id=${data}`,
    method: 'get',
  })
}

export default {
  add,
  drop,
  toLead,
  base_add,
  check,
  recheck
}
