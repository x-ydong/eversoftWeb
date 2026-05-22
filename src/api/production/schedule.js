import request from '@/utils/request'
import qs from 'qs'

// 获取客户
export function getClient(query) {
  return request({
    url: `/base/customer?${qs.stringify(query, { indices: false })}`,
    method: 'GET'
  })
}

// 获取订单详情
export function getOrderDetails(id) {
  return request({
    url: `/mes/work-plan/planReportDetail?workId=${id}`,
    method: 'GET'
  })
}

export function getMachine(groupType) {
  return request({
    url: groupType?`/base/machine?enabled=1&size=9999&groupType=${groupType}`:`/base/machine?enabled=1&size=9999`,
    method: 'GET'
  })
}
export default {
  getClient,
  getOrderDetails,
  getMachine
}
