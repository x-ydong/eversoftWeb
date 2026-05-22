import request from '@/utils/request'
import qs from 'qs'

// 查询物料存量
export function queryMatStoack(id) {
  return request({
    url: '/erp/current_stock/getStock?materialId=' + id,
    method: 'get'
  })
}

// 查询仓库现存量
export function queryStock(data) {
  return request({
    url: '/erp/current_stock/query' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

export default { queryMatStoack, queryStock }