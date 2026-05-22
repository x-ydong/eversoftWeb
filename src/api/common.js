import request from "@/utils/request";

// 工单
export function getMesWork(data) {
  return request({
    url: "/erp/purchase_requisition/work",
    method: "get",
    params: data
  });
}

export function getComboCascade(url, data) {
  return request({
    url: url,
    method: "get",
    params: data
  });
}

export function previewForm(data) {
  return request({
    url:
      process.env.NODE_ENV === "development"
        ? process.env.VUE_APP_PRINT_REPORT_API + "/Reporting/PrintReport"
        : window.PRINT_REPORT_API + "/Reporting/PrintReport",
    method: "post",
    data: data
  });
}

export function getTemplatesByName(data) {
  return request({
    url: "/mes/work/getFactoryReport",
    method: "get",
    params: data
  });
}

export function getReportList(data) {
  return request({
    url: "/mes/work/getReportList",
    method: "get",
    params: data
  });
}

export function getReportList2(data) {
  return request({
    url: "/mes/work/getReportSPList",
    method: "get",
    params: data
  });
}


export function printFormBySql(factoryId, templateId, param) {
  return request({
    url:
      window.PRINT_REPORT_API +
      `/Reporting/PrintReportBySql?factoryId=${factoryId}&templateId=${templateId}&param=${param}`,
    method: "get"
  });
}

// 空转 停机原因
export function getMachReason() {
  return request({
    url: "/acl/combo/mach_shutdown_reason",
    method: "get"
  });
}


// 工单说明 横竖式
export function getHvType() {
  return request({
    url: "/acl/combo/hvType",
    method: "get"
  });
}
