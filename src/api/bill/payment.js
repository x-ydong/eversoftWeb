import request from "@/utils/request";
import qs from "qs";
// 单据查询
export function billPaymentQuery(data) {
  return request({
    url: "/erp/payment/query?" + qs.stringify(data, { indices: false }),
    method: "get",
    data
  });
}

// 单据保存
export function billPaymentSave(data) {
  return request({
    url: "/erp/payment/save",
    method: "post",
    data
  });
}
// 作废
export function billPaymentInvalid(data) {
  return request({
    url: "/erp/payment/invalid?" + qs.stringify(data, { indices: false }),
    method: "get",
    data
  });
}
// 审核
export function billPaymentReview(data) {
  return request({
    url: "/erp/payment/review",
    method: "post",
    data
  });
}
// 反审核
export function billPaymentUnreview(data) {
  return request({
    url: "/erp/payment/unreview?" + qs.stringify(data, { indices: false }),
    method: "get",
    data
  });
}
// 根据ID查询
export function billPaymentGetById(data) {
  return request({
    url: "/erp/payment/findById?" + qs.stringify(data, { indices: false }),
    method: "get",
    data
  });
}

// 获取销售出库单
export function getPurchaseInStorageVo(data) {
  return request({
    url:
      "/erp/payment/getPurchaseInStorageVo?" +
      qs.stringify(data, { indices: false }),
    method: "get"
  });
}
// 获取采购预付款数据
export function getPrePaymentVo(data) {
  return request({
    url: "/erp/payment/prePaymentVo?" + qs.stringify(data, { indices: false }),
    method: "get"
  });
}

// 根据contactType查询相关单位列表
export function getContactListBycontactType(data) {
  return request({
    url: "acl/combo/contact?" + qs.stringify(data, { indices: false }),
    method: "get"
  });
}

// 预付冲抵删除
export function deleteOffset(id) {
  return request({
    url: "/erp/payment/deleteOffset?id=" + id,
    method: "get"
  });
}
// 获取上查下查数据
export function getDownUpData(data) {
  return request({
    url: '/erp/payment/relatedOrders?'+ qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}
