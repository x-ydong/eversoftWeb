import request from "@/utils/request";
import qs from "qs";

export function add(data) {
  return request({
    url: "/base/notice-config/save",
    method: "post",
    data
  });
}

export function del(id) {
  return request({
    url: ``,
    method: "post"
  });
}

export function save(data) {
  return request({
    url: "/base/notice-config/save",
    method: "post",
    data
  });
}

// 获取列配置
export function tableColumn() {
  return request({
    url: "/base/notice-config/table",
    method: "get"
  });
}

export function queryOne(id) {
  return request({
    url: `/base/notice-config/get?id=${id}`,
    method: "get"
  });
}

export function enabled(id) {
  return request({
    url: `/base/notice-config/enabled?id=${id}`,
    method: "get"
  });
}

export function disabled(id) {
  return request({
    url: `/base/notice-config/disabled?id=${id}`,
    method: "get"
  });
}


export function getList(data) {
  return request({
    url: `/base/notice-config?${qs.stringify(data, { indices: false })}`,
    method: "get"
  });
}

export default { add, save, del, tableColumn, queryOne, enabled, disabled,getList };
