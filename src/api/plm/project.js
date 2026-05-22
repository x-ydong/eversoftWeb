import request from '@/utils/request'

export function add(data) {
  return request({
    url: '/plm/project/add',
    method: 'post',
    data
  })
}

export function del(id) {
  return request({
    url: `/plm/project/delete?id=${id}`,
    method: 'post'
  })
}

/* 审核 */
export function getAudit(id) {
  return request({
    url: `/plm/project/review?id=${id}`,
    method: 'post'
  })
}
/* 反审核 */
export function getUnAudit(id) {
  return request({
    url: `/plm/project/unreview?id=${id}`,
    method: 'post'
  })
}
/* 完成 */
export function getAccomplish(id) {
  return request({
    url: `/plm/project/finish?id=${id}`,
    method: 'post'
  })
}
/* 提交 */
export function getSubmit(id) {
  return request({
    url: `/plm/project/submit?id=${id}`,
    method: 'post'
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/plm/project/table',
    method: 'get'
  })
}

// 获取状态
export function getState() {
  return request({
    url: '/plm/project/state',
    method: 'get'
  })
}
/* 根据id获取部件信息 */
export function getPart(id) {
  return request({
    url: `/plm/project/queryPart?projectId=${id}`,
    method: 'get'
  })
}

/* 根据id获取单条项目管理数据 */
export function getById(id) {
  return request({
    url: `/plm/project/getById?id=${id}`,
    method: 'get'
  })
}

/* 获取印色 */
export function getColor() {
  return request({
    url: `/base/dict/colorAll`,
    method: 'get'
  })
}
/* 请求所有客户 */
export function getClients() {
  return request({
    url: `/acl/combo/customer`,
    method: 'get'
  })
}
/* 项目跟踪 */
export function getTracking(id) {
  return request({
    url: `/plm/project/tracking?id=${id}`,
    method: 'get'
  })
}

// 查询文件类别
export function queryFileType() {
  return request({
    url: '/base/enum/file',
    method: 'get'
  })
}

// 获取上传列表
export function getUpdataTable(id) {
  return request({
    url: `/plm/project/file?resourceId=${id}`,
    method: 'get'
  })
}

// 下载
export function Download(url) {
  return request({
    url: `/oss/download/${url}`,
    method: 'get'
  })
}
// 删除
export function removeDown(id) {
  return request({
    url: `/plm/project/file?id=` + id,
    method: 'delete'
  })
}

// 获取项目类型
export function getBusinessOption() {
  return request({
    url: `/plm/project/getType`,
    method: 'get'
  })
}

export default {
  add,
  Download,
  del,
  removeDown,
  tableColumn,
  getState,
  getPart,
  getColor,
  getClients,
  getAccomplish,
  getSubmit,
  getAudit,
  getUnAudit,
  getById,
  getTracking,
  queryFileType,
  getUpdataTable
}
