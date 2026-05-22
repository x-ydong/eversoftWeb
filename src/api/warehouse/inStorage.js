import request from '@/utils/request'
import qs from 'qs'
//查新入库单列表
export function inStorageQueryList(data) {
  return request({
    url: '/erp/in_storage/query?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

//作废入库单
export function inStorageInvalid(data) {
  return request({
    url: '/erp/in_storage/invalid',
    method: 'get',
    params: data
  })
}

//根据ID查询入库单
export function inStorageGetById(data) {
  return request({
    url: '/erp/in_storage/get',
    method: 'get',
    params: data
  })
}

//审核
export function inStorageReview(data) {
  return request({
    url: '/erp/in_storage/review',
    method: 'post',
    data: data
  })
}

//保存or更新
export function inStorageSaveOrUpdate(data) {
  return request({
    url: '/erp/in_storage/save',
    method: 'post',
    data: data
  })
}


//反审核
export function inStorageUnreview(data) {
  return request({
    url: '/erp/in_storage/unreview',
    method: 'get',
    params: data
  })
}

//导入单据
export function inStorageReception(data) {
  return request({
    url: '/erp/in_storage/resourceVo?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

//根据仓库ID查询库位列表
export function queryLocationListByWarehouseId(data) {
  return request({
    url: '/acl/combo/location',
    method: 'get',
    params: data
  })
}
// 根据物料编码查询物料信息
export function getMaterialDetails(blurry) {
  return request({
    url: `/base/material?current=1&size=10&blurry=${blurry}`,
    method: 'get'
  })
}
// 获取上查下查数据
export function getDownUpData(data) {
  return request({
    url: '/erp/in_storage/relatedOrders?'+ qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}
export default {
}
