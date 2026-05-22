import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/base/customer',
    method: 'post',
    data
  })
}

export function del(ids) {
  return request({
    url: '/base/customer',
    method: 'delete',
    data: ids
  })
}

export function edit(data) {
  return request({
    url: '/base/customer',
    method: 'put',
    data
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/base/customer/table',
    method: 'get'
  })
}

export function getDetails(id) {
  return request({
    url: '/base/customer/' + id,
    method: 'get'
  })
}

// 获取客户类型
export function getCustomerType() {
  return request({
    url: '/base/customer/customerType',
    method: 'get'
  })
}

// 获取业务员
export function getCounterman() {
  return request({
    url: '/acl/user/queryAllBusinessPeople',
    method: 'get'
  })
}

// 获取跟单员
export function getFollowman() {
  return request({
    url: '/base/customer/mercPepple',
    method: 'get'
  })
}

// 新增联系人
export function addLink(data) {
  return request({
    url: '/base/friend-contact',
    method: 'post',
    data
  })
}

// 删除联系人
export function delLink(data, id) {
  return request({
    url: `/base/friend-contact/delete/${id}`,
    method: 'delete',
    data
  })
}

// 修改联系人
export function editLink(data) {
  return request({
    url: '/base/friend-contact',
    method: 'put',
    data
  })
}

// 根据客户id查询联系人
export function queryLinkById(id) {
  return request({
    url: `/base/friend-contact/friendId/${id}`,
    method: 'get'
  })
}

// 根据id查询联系人
export function getLinkById(id) {
  return request({
    url: `/base/friend-contact/${id}`,
    method: 'get'
  })
}

// 查询客户等级字典
export function getCustomerLvDict() {
  return request({
    url: `/base/dict/customerLv`,
    method: 'get'
  })
}

// 根据客户id获取业务员
export function getBusManByCusId(id) {
  return request({
    url: `/base/customer/saleMans?id=` + id,
    method: 'get'
  })
}

// 根据客户id获取跟单员
export function getFowManByCusId(id) {
  return request({
    url: `/base/customer/follows?id=` + id,
    method: 'get'
  })
}

// 获取结算方式
export function getSettleStyle() {
  return request({
    url: '/acl/combo/settleStyle',
    method: 'get'
  })
}
// 获取开票方式
export function getInvoiceStyle() {
  return request({
    url: '/acl/combo/invoiceStyle',
    method: 'get'
  })
}
// 获取付款方式
export function getPayStyle() {
  return request({
    url: '/acl/combo/payStyle',
    method: 'get'
  })
}
// 获取运费承担
export function getFreightPay() {
  return request({
    url: '/acl/combo/freightPay',
    method: 'get'
  })
}
// 获取交货方式
export function getArriveStyle() {
  return request({
    url: '/acl/combo/arriveStyle',
    method: 'get'
  })
}

// 获取客户下拉框
export function getCustomers() {
  return request({
    url: '/acl/combo/customer',
    method: 'get'
  })
}

// 获取全部子公司的列表
export function subCustomer(id) {
  return request({
    url: '/acl/combo/subCustomer?id=' + id,
    method: 'get'
  })
}

// 保存指定公司的子公司
export function saveByParent(params) {
  return request({
    url: '/base/customer/saveByParent',
    method: 'get',
    params
  })
}

// 删除指定公司的子公司
export function deleteByParent(id) {
  return request({
    url: '/base/customer/deleteByParent?id=' + id,
    method: 'get'
  })
}

// 获取所属行业
export function getTrade() {
  return request({
    url: '/acl/combo/trade',
    method: 'get'
  })
}

// 获取区域
export function getCustomerRegion() {
  return request({
    url: '/acl/combo/customerRegion',
    method: 'get'
  })
}

// 客户来源
export function getCustomerSource() {
  return request({
    url: '/acl/combo/customerSource',
    method: 'get'
  })
}

// 删除文件
export function deleteFile(id, path) {
  return request({
    url: `/base/customer/deleteFile/?id=${id}&filePath=${path}`,
    method: 'post'
  })
}
// 根据id删除地址
export function addressKmDelete(id) {
  return request({
    url: "/erp/addressKm/delete?id=" + id,
    method: "get"
  });
}
// 客户地址
export function addressKmSave(data) {
  return request({
    url: "/erp/addressKm/save",
    method: "post",
    data
  });
}
// 根据客户id查询所有地址
export function addressKmGet(id) {
  return request({
    url: "/erp/addressKm/get?id=" + id,
    method: "get"
  });
}

export default {
  getFowManByCusId,
  getLinkById,
  add,
  edit,
  getCustomerSource,
  del,
  tableColumn,
  getCustomerType,
  getCounterman,
  addLink,
  delLink,
  editLink,
  queryLinkById,
  getCustomerLvDict,
  getFollowman,
  getBusManByCusId,
  getSettleStyle,
  getInvoiceStyle,
  getPayStyle,
  getFreightPay,
  getArriveStyle,
  getCustomers,
  subCustomer,
  saveByParent,
  deleteByParent,
  getTrade,
  getCustomerRegion,
  getDetails,
  deleteFile,
  addressKmDelete,
  addressKmSave,
  addressKmGet
}
