import request from '@/utils/request'
import qs from 'qs'
//查新调拨单列表
export function transVoucherQueryList(data) {
  return request({
    url: '/erp/trans_voucher/query?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}

//作废调拨单
export function transVoucherInvalid(data) {
  return request({
    url: '/erp/trans_voucher/invalid',
    method: 'get',
    params: data
  })
}

//根据ID查询调拨单
export function transVoucherGetById(data) {
  return request({
    url: '/erp/trans_voucher/get',
    method: 'get',
    params: data
  })
}

// 批次号字段信息下拉框选择
export function inStorageBatchNo(data) {
  return request({
    url: '/acl/combo/inStorageBatchNo',
    method: 'get',
    params: data
  })
}


//审核
export function transVoucherReview(data) {
  return request({
    url: '/erp/trans_voucher/review',
    method: 'post',
    data: data
  })
}

//保存or更新
export function transVoucherSaveOrUpdate(data) {
  return request({
    url: '/erp/trans_voucher/save',
    method: 'post',
    data: data
  })
}

//反审核
export function transVoucherUnreview(data) {
  return request({
    url: '/erp/trans_voucher/unreview',
    method: 'get',
    params: data
  })
}

//根据ID查询调拨单
export function queryStockNumberByWarahouseAndLocation(data) {
  return request({
    url: '/erp/trans_voucher/get',
    method: 'get',
    params: data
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

//根据仓库ID、库位ID和物料ID查询物料库存数量
export function queryStockNumberByLocationId(data) {
  return request({
    url: '/erp/trans_voucher/getStockNumber',
    method: 'get',
    params: data
  })
}

//根据仓库ID、物料ID查询批量物料库存数量
export function batchQueryStockNumber(data) {
  return request({
    url: '/erp/check_voucher/getStockNumber?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

export function currentStockQueryAll(data) {
  return request({
    url: "/erp/current_stock/queryAll",
    method: "get",
    params: data
  });
}

export default {}
