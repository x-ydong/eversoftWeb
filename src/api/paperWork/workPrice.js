import request from '@/utils/request'
import qs from 'qs'

// 查询报纸计价
export function getWorkPrice(data) {
  return request({
    url: '/erp/work-price?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

//更新报纸计价
export function upDataWorkPrice(data) {
  return request({
    url: '/erp/work-price',
    method: 'put',
    data
  })
}

// 审核报纸计价
export function reviewWorkPrice(id) {
  return request({
    url: '/erp/work-price/review?id='+id,
    method: 'get'
  })
}
// 反审核报纸计价
export function unReviewWorkPrice(id) {
  return request({
    url: '/erp/work-price/unReview?id='+id,
    method: 'get'
  })
}



// 查询报纸计价状态下拉框
export function workPriceState() {
  return request({
    url: '/erp/work-price/state',
    method: 'get'
  })
}


// 报纸计价明细列表配置
export function workPriceDetailTable(data) {
  return request({
    url: '/erp/work-price/workPriceDetailTable',
    method: 'get',
    data
  })
}


// 报纸计价列表配置
export function getTableColumn(data) {
  return request({
    url: '/erp/work-price/workPriceTable',
    method: 'get',
    data
  })
}

// 报纸详情
export function getWorkPriceDetail(id) {
  return request({
    url: '/erp/work-price/get?id=' + id,
    method: 'get'
  })
}
