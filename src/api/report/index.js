import request from '@/utils/request'

export function getMesWork(data) {
  return request({
    url: '/erp/report/getStockAgeVo',
    method: 'get',
    params: data
  })
}
export default { getMesWork }