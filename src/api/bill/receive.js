import request from "@/utils/request";
import qs from "qs";
// 单据查询
export function billReceiveQuery(data) {
  return request({
    url: "erp/arap_receive/query?" + qs.stringify(data, { indices: false }),
    method: "get"
  });
}

// 单据保存
export function billReceiveSave(data) {
  return request({
    url: "erp/arap_receive/save",
    method: "post",
    data
  });
}
// 作废
export function billReceiveInvalid(data) {
  return request({
    url: "erp/arap_receive/invalid?" + qs.stringify(data, { indices: false }),
    method: "get",
    data
  });
}
// 审核
export function billReceiveReview(data) {
  return request({
    url: "erp/arap_receive/review",
    method: "post",
    data
  });
}
// 反审核
export function billReceiveUnreview(data) {
  return request({
    url: "erp/arap_receive/unreview?" + qs.stringify(data, { indices: false }),
    method: "get",
    data
  });
}
// 根据ID查询
export function billReceiveGetById(data) {
  return request({
    url: "erp/arap_receive/findById?" + qs.stringify(data, { indices: false }),
    method: "get"
  });
}

// 获取销售出库单
export function getSaleOutStorageVo(data) {
  return request({
    url:
      "erp/arap_receive/getSaleOutStorageVo?" +
      qs.stringify(data, { indices: false }),
    method: "get"
  });
}

// 获取销售预收款数据
export function getPreReceiveVo(data) {
  return request({
    url:
      "erp/arap_receive/preReceiveVo?" + qs.stringify(data, { indices: false }),
    method: "get"
  });
}

// 收款管理 预收冲抵查看删除
export function deleteOffset(id) {
  return request({
    url: "/erp/arap_receive/deleteOffset?id=" + id,
    method: "get"
  });
}
// 获取上查下查数据
export function getDownUpData(data) {
  return request({
    url: '/erp/arap_receive/relatedOrders?'+ qs.stringify(data, {
      indices: false
    }),
    method: 'get',
  })
}
