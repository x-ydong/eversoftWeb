import request from '@/utils/request'
import qs from 'qs'

// 获取首页四项汇总
export function getTitleParam(time) {
  return request({
    url: `/homePage/titleParam?type=${time}`,
    method: 'get'
  })
}
// 获取工单汇总
export function getWorkCollect(type, time) {
  return request({
    url: `/homePage/workCollect?businessType=${type}&type=${time}`,
    method: 'get'
  })
}

// 获取完工准时率
export function getFinishRatio(type, time) {
  return request({
    url: `/homePage/finishRatio?businessType=${type}&type=${time}`,
    method: 'get'
  })
}
// 获取完工准时率
export function getAttritionRate(type, time) {
  return request({
    url: `/homePage/attritionRate?businessType=${type}&type=${time}`,
    method: 'get'
  })
}
// 获取计划达成率
export function getPlanFinishRatio(data) {
  return request({// 这里的businesstype其实是基础工艺类型 与上面的不同
    url: `/homePage/planFinishRatio?businessType=${data.type}&type=${data.time}&planFinishType=${data.FinishType}`,
    method: 'get'
  })
}
// 获取表格数据
export function billPaymentQuery(data) {
  return request({
    url: '/base/material/inventoryWarning?' + qs.stringify(data, { indices: false }),
    method: 'get',
    data
  })
}
// 获取成品超期数据
export function productEnds(data) {
  return request({
    url: '/base/material/withinWarning?' + qs.stringify(data, { indices: false }),
    method: 'get',
    data
  })
}

export default { getWorkCollect, getFinishRatio, getAttritionRate, getPlanFinishRatio, getTitleParam }
