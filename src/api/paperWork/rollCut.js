import request from '@/utils/request'
import qs from 'qs'

//获取数据
export function getResourceVo(params) {
  return request({
    url: '/erp/rc_roll_cut/query' + '?' + qs.stringify(params, { indices: false }),
    method: 'get',
  })
}
//作废
export function del(id) {
  return request({
    url: '/erp/rc_roll_cut/invalid?id=' + id,
    method: 'get',
  })
}
//获取订单
export function getResource(params) {
  return request({
    url: '/erp/rc_roll_cut/getResourceVo' + '?' + qs.stringify(params, { indices: false }),
    method: 'get',
  })
}


// 新建保存
export function saleOrderSave(data) {
  return request({
    url: '/erp/rc_roll_cut/save',
    method: 'post',
    data
  })
}
// 订单审核
export function saleOrderReview(data) {
  return request({
    url: '/erp/rc_roll_cut/review',
    method: 'post',
    data
  })
}
// 订单反审核
export function saleOrderUnreview(data) {
  return request({
    url: '/erp/rc_roll_cut/unReview',
    method: 'post',
    data
  })
}
// 成品类别下拉数据
export function prodName() {
  return request({
    url: '/acl/combo/productType',
    method: 'get',

  })
}
// 客户名称下拉数据
export function customerName() {
  return request({
    url: '/acl/combo/customer',
    method: 'get',

  })
}
// 计量单位下拉数据
export function materialUnit() {
  return request({
    url: '/acl/combo/unit',
    method: 'get',
  })
}
// 完工
export function getRc(id) {
  return request({
    url: '/erp/rc_finish/get?pid=' + id,
    method: 'get',
  })
}
// 编辑
export function cutid(id) {
  return request({
    url: '/erp/rc_roll_cut/get?id=' + id,
    method: 'get',
  })
}
//完工记录驳回
export function delRc(id) {
  return request({
    url: '/erp/rc_finish/invalid?id=' + id,
    method: 'get',
  })
}
// 完工确认
export function okSave(data) {
  return request({
    url: '/erp/rc_finish/save',
    method: 'post',
    data
  })
}

//记录的表单
export function rejecttable(params) {
  return request({
    url: '/erp/rc_finish/list' + '?' + qs.stringify(params, { indices: false }),
    method: 'get',
  })
}
//完成
export function okSavelist(data) {
  return request({
    url: '/erp/rc_roll_cut/finish',
    method: 'post',
    data
  })
}

//驳回
export function rejectSavelist(data) {
  return request({
    url: '/erp/rc_roll_cut/turnDown',
    method: 'post',
    data
  })
}

// 批次号下拉数据
export function batchNo(id) {
  return request({
    url: '/erp/sale_delivery/batchNo?materialId='+id,
    method: 'get',
  })
}

export default {
}
