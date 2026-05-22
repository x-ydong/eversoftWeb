/*
 * @Author: your name
 * @Date: 2022-03-11 09:40:21
 * @LastEditTime: 2022-04-18 10:41:23
 * @LastEditors: Please set LastEditors
 * @Description: 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 * @FilePath: \erp4-web\src\api\sale\order.js
 */
import request from '@/utils/request'
import qs from 'qs'

//管理table查询
export function orderQuery(data) {
  return request({
    url: '/erp/sale_delivery/query?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}

//根据id 查询table数据
export function orderGetQuery(data) {
  return request({
    url: '/erp/sale_delivery/get?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}

//订单导入，订单明细数据查询
export function saleOrderDetailsVo(data) {
  return request({
    url: '/erp/sale_delivery/getSaleOrderDetailsVo?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}

//保存/更新
export function orderSave(data) {
  return request({
    url: '/erp/sale_delivery/save',
    method: 'post',
    data
  })
}

// 审核
export function orderReview(data) {
  return request({
    url: '/erp/sale_delivery/review',
    method: 'post',
    data
  })
}

//反审核
export function orderUnreview(data) {
  return request({
    url: '/erp/sale_delivery/unreview?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}

//作废
export function orderInvalid(data) {
  return request({
    url: '/erp/sale_delivery/invalid?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}

//结束
export function orderOver(data) {
  return request({
    url: '/erp/sale_delivery/over?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}

//获取批号列表
export function batchNo(data) {
  return request({
    url: '/erp/sale_delivery/batchNo?' + qs.stringify(data),
    method: 'get',
  })
}


export function getWorkVo(data) {
  return request({
    url: '/erp/sale_delivery/getWorkVo?'+ qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}
// 获取上查下查数据
export function getDownUpData(data) {
  return request({
    url: '/erp/sale_delivery/relatedOrders?'+ qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}
