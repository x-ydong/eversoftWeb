import request from '@/utils/request'
import qs from 'qs'

export function tableData(data) {
  return request({
    url: '/erp/sale_order/query?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

export function htableData(data) {
  return request({
    url: '/erp/sale_order/getHistory?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

export function orderData(data) {
  return request({
    url: '/erp/sale_order/get?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

// 附件查询
export function fileQuery(data) {
  return request({
    url: '/erp/sale_order/file?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}


// 上传附件
export function uploadFile(data) {
  return request({
    url: '/erp/sale_order/upload',
    method: 'post',
    data
  })
}

export function addCustomer(data) {
  return request({
    url: '/base/customer',
    method: 'post',
    data
  })
}

export function saleOrderMaterial() {
  return request({
    url: '/erp/sale-order-material/saleOrderMaterial',
    method: 'get'
  })
}


// 订单 附件删除
export function fileDelete(id) {
  return request({
    url: '/erp/sale_order/file?id=' + id,
    method: 'delete',
  })
}

// 提取订单-历史数据
export function orderHistory(data) {
  return request({
    url: '/erp/sale_order/getHistory?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

// 新建订单保存
export function saleOrderSave(data) {
  return request({
    url: '/erp/sale_order/save',
    method: 'post',
    data
  })
}

// 订单审核
export function saleOrderReview(data) {
  return request({
    url: '/erp/sale_order/review',
    method: 'post',
    data
  })
}

// 订单反审核
export function saleOrderUnreview(data) {
  return request({
    url: '/erp/sale_order/unreview?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

// 订单提交
export function saleOrderSubmit(data) {
  return request({
    url: '/erp/sale_order/submit?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

// 订单作废
export function saleOrderInvalid(data) {
  return request({
    url: '/erp/sale_order/invalid?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

// 订单作废
export function saleOrderChange(data) {
  return request({
    url: '/erp/sale_order/change?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

// 根据业务员获取部门
export function findUserById(data) {
  return request({
    url: '/acl/user/findById?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

export function productionProcess(data) {
  return request({
    url: '/erp/sale_order/productionProcess?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

export function getWorkLog(data) {
  return request({
    url: '/mes/work/getWorkLog?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

// 删除生产规划
export function deletePlan(id) {
  return request({
    url: '/erp/planning/delete?id=' + qs.stringify(id, {
      indices: false
    }),
    method: 'get'
  })
}

// 查询
export function queryPlan(id) {
  return request({
    url: '/erp/planning/get?id=' + id,
    method: 'get'
  })
}

// 保存
export function savePlan(data) {
  return request({
    url: '/erp/planning/save',
    method: 'POST',
    data
  })
}

// 终止
export function shutDown(id) {
  return request({
    url: '/erp/sale_order/overDetails?detailsId=' + id,
    method: 'get'
  })
}

// 作废入库单
export function orderInvalid(data) {
  return request({
    url: '/erp/sale_order/invalid',
    method: 'get',
    params: data
  })
}

// 查询产品库存状态
export function productQuery(data) {
  return request({
    url: '/erp/sale_order/inventory?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

export function batchSubmit(data) {
  return request({
    url: '/erp/sale_order/submits',
    method: 'post',
    data
  })
}

export function getImportOutOrder(data) {
  return request({
    url: '/api/feihong/jd/JdGetSaleOrderVo?' + qs.stringify(data, {
      indices: false
    }),
    method: 'get'
  })
}

export function setImportOutOrder(data) {
  return request({
    url: '/api/feihong/jd/JdSaveSaleOrder',
    method: 'post',
    data
  })
}

// 同步客户
export function setFHSyncCustomer(params) {
  const {
    number,
    date
  } = params
  return request({
    url: `/api/feihong/jd/FHSyncCustomer?number=${number}&date=${date}`,
    method: 'get'
  })
}

// 同步供应商
export function setFHSyncSupplier(params) {
  const {
    number,
    date
  } = params
  return request({
    url: `/api/feihong/jd/FHSyncSupplier?number=${number}&date=${date}`,
    method: 'get'
  })
}

// 同步部门
export function setFHSyncDept(params) {
  const {
    number,
    date
  } = params
  return request({
    url: `/api/feihong/jd/FHSyncDept?number=${number}&date=${date}`,
    method: 'get'
  })
}

// 同步物料类别
export function setFHSyncMaterialType(params) {
  const {
    number,
    date
  } = params
  return request({
    url: `/api/feihong/jd/FHSyncMaterialType?number=${number}&date=${date}`,
    method: 'get'
  })
}

// 同步用户
export function setFHSyncUser(params) {
  const {
    number,
    date
  } = params
  return request({
    url: `/api/feihong/jd/FHSyncUser?number=${number}&date=${date}`,
    method: 'get'
  })
}

export function effectiveInventory(materialCode) {
  return request({
    url: `/api/feihong/jd/effectiveInventory?materialCode=${materialCode}`,
    method: 'get'
  })
}

export function isJD() {
  return request({
    url: `/api/feihong/jd/isJD`,
    method: 'get'
  })
}



// 分批发货保存
export function batchSave(data) {
  return request({
    url: `/erp/sale-order-batch-no/save`,
    method: 'post',
    data
  })
}

export function batchDel(id) {
  return request({
    url: `/erp/sale-order-batch-no/invalid?id=${id}`,
    method: 'get'
  })
}


export function orderPageFailExcel() {
  return request({
    url: `/erp/sale_order/page/failExcel`,
    method: 'get'
  })
}


export function orderFailExcel() {
  return request({
    url: `/erp/sale_order/failExcel`,
    method: 'post'
  })
}

export function orderInvoicing() {
  return request({
    url: `/crm/order/orderInvoicing`,
    method: 'get'
  })
}

export function sendEsko(id) {
  return request({
    url: `/erp/sale_order/esko?id=${id}`,
    method: 'get'
  })
}
// 下查数据
export function getDownData(query) {
  return request({
    url: "/erp/sale_order/relatedOrders?" + qs.stringify(query, {
      indices: false
    }),
    method: 'get'
  })
}
export default {
  orderPageFailExcel,
  orderFailExcel,
  batchSave,
  batchDel,
  effectiveInventory,
  isJD,
  shutDown,
  htableData,
  savePlan,
  queryPlan,
  deletePlan,
  saleOrderChange,
  tableData,
  addCustomer,
  saleOrderSave,
  orderData,
  fileQuery,
  saleOrderMaterial,
  fileDelete,
  orderHistory,
  uploadFile,
  saleOrderUnreview,
  saleOrderInvalid,
  saleOrderSubmit,
  findUserById,
  orderInvalid,
  productQuery,
  batchSubmit,
  getImportOutOrder,
  setImportOutOrder,
  orderInvoicing,
  sendEsko,
  getDownData
}
