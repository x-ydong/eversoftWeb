import request from '@/utils/request'
import qs from 'qs'

//管理table查询
export function processQuery(data) {
  return request({
    url: '/erp/sale_order/orderTracking?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}