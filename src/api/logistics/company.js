import request from '@/utils/request'
import qs from 'qs'
// 单据查询
export function logisticsQuery(data) {
  return request({
    url: '/erp/logistics/query?' + qs.stringify(data, { indices: false }),
    method: 'get',
    // params: data
  })
}

// 单据保存
export function logisticsSave(data) {
  return request({
    url: '/erp/logistics/save',
    method: 'post',
    data: data
  })
}
// 作废
export function logisticsDelete(data) {
  return request({
    url: '/erp/logistics?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

// 根据ID查询
export function logisticsGetById(data) {
  return request({
    url: '/erp/logistics/get',
    method: 'get',
    params: data
  })
}
