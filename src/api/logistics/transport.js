import request from '@/utils/request'
import qs from 'qs'
//附件查询
export function fileQuery(data) {
  return request({
    url: '/erp/transport/file?' + qs.stringify(data, { indices: false }),
    // url: '/mes/work/planFile?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

// 附件删除
export function fileDelete(id) {  
  return request({
    url: '/erp/transport/file?id=' + id ,
    // url: '/erp/logistics/file?id=' + id ,
    method: 'delete',
  })
}

//物流回单列表
export function transportList(data) {
  return request({
    url: '/erp/transport_receive/get?id=' + data.id,
    method: 'get',
  })
}
//物流回单列表--确定
export function transportListSure(data) {
  return request({
    url: '/erp/transport_receive/save',
    method: 'post',
    data: data
  })
}
//物流回单列表--记录
export function transportListRecord(data) {
  return request({
    url: '/erp/transport_receive/log?id=' + data.id,
    method: 'get',
  })
}
//查新物流单列表
export function transportQueryList(data) {
  return request({
    url: '/erp/transport/query?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

//查询运输单导入
export function transportQueryImport(data) {
  return request({
    url: '/erp/transport/getOutStorageVo?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

//作废物流单
export function transportInvalid(data) {
  return request({
    url: '/erp/transport/invalid',
    method: 'get',
    params: data
  })
}

//根据ID查询物流单
export function transportGetById(data) {
  return request({
    url: '/erp/transport/get',
    method: 'get',
    params: data
  })
}

//审核
export function transportReview(data) {
  return request({
    url: '/erp/transport/review',
    method: 'post',
    data: data
  })
}

//保存or更新
export function transportSaveOrUpdate(data) {
  return request({
    url: '/erp/transport/save',
    method: 'post',
    data: data
  })
}

//反审核
export function transportUnreview(data) {
  return request({
    url: '/erp/transport/unreview',
    method: 'get',
    params: data
  })
}

//根据物流公司ID查询司机列表
export function queryDireversByLogisticsId(data) {
  return request({
    url: '/acl/combo/driver?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}

//根据物流公司ID查询车列表
export function queryCarsByLogisticsId(data) {
  return request({
    url: '/acl/combo/car?' + qs.stringify(data, { indices: false }),
    method: 'get',
  })
}
//根据物流公司ID---完成
export function transportFinish(data) {
  return request({
    url: '/erp/transport/finish',
    method: 'get',
    params: data
  })
}


export default {
}
