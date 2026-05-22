import request from '@/utils/request'
import qs from 'qs'

//查新出库单列表
export function outStorageQueryList(data) {
  return request({
    url: '/erp/out_storage/query?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

//作废出库单
export function outStorageInvalid(data) {
  return request({
    url: '/erp/out_storage/invalid',
    method: 'get',
    params: data
  })
}

//根据ID查询出库单
export function outStorageGetById(data) {
  return request({
    url: '/erp/out_storage/get',
    method: 'get',
    params: data
  })
}

//审核
export function outStorageReview(data) {
  return request({
    url: '/erp/out_storage/review',
    method: 'post',
    data: data
  })
}

//保存or更新
export function outStorageSaveOrUpdate(data) {
  return request({
    url: '/erp/out_storage/save',
    method: 'post',
    data: data
  })
}


//反审核
export function outStorageUnreview(data) {
  return request({
    url: '/erp/out_storage/unreview',
    method: 'get',
    params: data
  })
}

//导入单据
export function outStorageReception(data) {
  return request({
    url: '/erp/out_storage/resourceVo?' + qs.stringify(data, { indices: false }),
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


//部门id查出所有领料人
export function querypeople(data) {
  return request({
    url: '/acl/combo/deptPeople',
    method: 'get',
    params: data
  })
}
//绑定工位卡
export function bindCard(data) {
  return request({
    url: '/mes/card/parts',
    method: 'get',
    params: data
  })
}
//保存工位卡
export function saveCard(data) {
  return request({
    url: '/mes/card/bind',
    method: 'post',
    data: data
  })
}
//解绑工位卡
export function unBind(params) {
  return request({
    url: '/mes/card/unbind?cardId=' + params,
    method: 'get',
  })
}



// 作废工单
export function delit(urlit, id) {
  return request({
    url: `${urlit}?id=${id}&reason="导入单据作废"`,
    method: 'get'
  })
}
// 作废工单
export function ok(urlit, id) {
  return request({
    url: `${urlit}?id=${id}&reason="导入单据完成"`,
    method: 'get'
  })
}

// 根据物料编码查询物料信息
export function getMaterialDetails(blurry) {
  return request({
    url: `/base/material?current=1&size=10&blurry=${blurry}`,
    method: 'get'
  })
}

// 根据物料编码扫码查询物料信息
export function getScanDetails(code) {
  return request({
    url: `/erp/volume/scan?code=${code}`,
    method: "get"
  });
}



// 物料批次号查询
export function inStorageBatchNo(materialId) {
  return request({
    url: `/acl/combo/inStorageBatchNo?materialId=${materialId}`,
    method: "get"
  });
}

// 物料批次号查询2
export function inStorageBatchNo2(materialId) {
  return request({
    url: `/acl/combo/inStorageBatchNo2?materialId=${materialId}`,
    method: "get"
  });
}

// 物料批次号查询3
export function inStorageBatchNo3(materialId) {
  return request({
    url: `/acl/combo/inStorageBatchNo3?materialId=${materialId}`,
    method: "get"
  });
}
// 获取上查下查数据
export function getDownUpData(data) {
  return request({
    url: '/erp/out_storage/relatedOrders?'+ qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}

export default {
}
