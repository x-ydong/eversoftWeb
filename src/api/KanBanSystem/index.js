import request from "@/utils/request";
import qs from "qs";

/**
 * 生产总览看板
 */
export function prodOverview(params) {
  return request({
    url: `kanban/prodOverview`,
    method: "get",
    params,
  });
}

// 看板设置列
export function tableColumn() {
  return request({
    url: "mes/workTable/prodOverview",
    method: "get",
  });
}

// 总控室看板
export function mianWorkshop() {
  return request({
    url: "/kanban/mainWorkshop",
    method: "get",
  });
}
