import request from '@/utils/request'

// 获取热力图数据
export function getProductChoke({ beginDate, lineId, endDate }) {
  return request({
    url: `/product-choke?beginDate=${beginDate}&endDate=${endDate}&lineId=${lineId}`,
    method: 'GET'
  })
}

// 获取热力图详情
export function getDetail(processId, date) {
  return request({
    url: `/product-choke/detail?processTypeId=${processId}&date=${date}`,
    method: 'GET'
  })
}

export default {
  getProductChoke,
  getDetail
}
