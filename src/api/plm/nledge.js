import request from '@/utils/request'
export function del(id) {
  return request({
    url: `/plm/project/delete?id=${id}`,
    method: 'post'
  })
}

/* 请求所有客户 */
export function getClients(id) {
  return request({
    url: `/acl/combo/customer`,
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

/* 知识库管理通用表格列配置 */
export function tableCloTest() {
  return request({
    url: `/plm/bom/table/test`,
    method: 'get'
  })
}
/* 知识库管理通用表格列配置 */
export function tableClo() {
  return request({
    url: `/plm/bom/table`,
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
export default {
  del,
  tableClo,
  getClients,
  getPart,
  getColor,
  tableCloTest
}
