import request from "@/utils/request";

// 工单Hybrid
export function WorkToHybrid() {
  return request({
    url: "/hybrid/address",
    // url: '/erp/file/workToHybrid?workId='+workId,
    method: "get"
  });
}

// 列配置
export function tableColumn() {
  return request({
    url: "mes/bom/bom",
    method: "get"
  });
}

// 更新
export function update(data) {
  return request({
    url: "mes/bom",
    method: "put",
    data
  });
}

// 保存
export function save(data) {
  return request({
    url: "mes/bom",
    method: "post",
    data
  });
}

// 用料列配
export function matColumn() {
  return request({
    url: "/mes/bom/bomWorkMaterial",
    method: "get"
  });
}

// 印前列配
export function preColumn() {
  return request({
    url: "/mes/bom/bomWorkPrepress",
    method: "get"
  });
}

// 印刷列配
export function printColumn() {
  return request({
    url: "/mes/bom/bomWorkPrint",
    method: "get"
  });
}
// BOM提取列表配置
export function bomExtractColumn() {
  return request({
    url: "/mes/bom/bomExtract",
    method: "get"
  });
}
// BOM提取转工单
export function bomToWork(data) {
  return request({
    url: "/mes/bom/bomToWork",
    method: "post",
    data
  });
}

// 根据id查询bom
export function queryById(id) {
  return request({
    url: "/mes/bom/get?id=" + id,
    method: "get"
  });
}

// 根据id查询bom
export function getprintList(data) {
  return request({
    url: "/mes/work/corrugationPrint",
    method: "post",
    data
  });
}

// Bom禁用
export function bomDisEnabled(id) {
  return request({
    url: "/mes/bom/disEnabled?id=" + id,
    method: "post"
  });
}

// Bom启用
export function bomEnabled(id) {
  return request({
    url: "/mes/bom/enabled?id=" + id,
    method: "post"
  });
}

export default {
  bomDisEnabled,
  bomEnabled,
  WorkToHybrid,
  queryById,
  printColumn,
  preColumn,
  matColumn,
  tableColumn,
  update,
  save,
  bomExtractColumn,
  bomToWork
};
