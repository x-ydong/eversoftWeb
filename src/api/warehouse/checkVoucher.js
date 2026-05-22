import request from '@/utils/request'
import qs from 'qs'
//查新盘点单列表
export function checkVoucherQueryList(data) {
  return request({
    url: '/erp/check_voucher/query?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

//作废盘点单
export function checkVoucherInvalid(data) {
  return request({
    url: '/erp/check_voucher/invalid',
    method: 'get',
    params: data
  })
}

//根据ID查询盘点单
export function checkVoucherGetById(data) {
  return request({
    url: '/erp/check_voucher/get',
    method: 'get',
    params: data
  })
}

//审核
export function checkVoucherReview(data) {
  return request({
    url: '/erp/check_voucher/review',
    method: 'post',
    data: data
  })
}

//保存or更新
export function checkVoucherSaveOrUpdate(data) {
  return request({
    url: '/erp/check_voucher/save',
    method: 'post',
    data: data
  })
}


//反审核
export function checkVoucherUnreview(data) {
  return request({
    url: '/erp/check_voucher/unreview',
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


// 点击批次号，库位下拉框
export function sumMaterialCombo(data){
	return request({
		url:'/erp/current_stock/sumMaterialCombo?' + qs.stringify(data, { indices: false }),
		method:'get'
	})
}

//根据仓库ID、物料ID查询批量物料库存数量
export function batchQueryStockNumber(data) {
  return request({
    url: '/erp/check_voucher/getStockNumber?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

//锁定盘点物料
export function locking(params) {
  return request({
    url: '/erp/current_stock/lock',
    method: 'get',
    params
  })
}
//解锁盘点物料
export function unlock(params) {
  return request({
    url: '/erp/current_stock/unLock',
    method: 'get',
    params
  })
}
//自动同步
export function synchronization(params) {
  return request({
    url: '/erp/check_voucher/autoSync',
    method: 'get',
    params
  })
}

export function selectPrice(data) {
  return request({
    url: '/erp/settle_accounts/selectPrice?'  + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}


export default {
}
