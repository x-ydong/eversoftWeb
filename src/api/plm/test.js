import request from '@/utils/request'
export function del(id) {
  return request({
    url: `/plm/project/delete?id=${id}`,
    method: 'post'
  })
}
/* 开始 */
export function begin(id) {
  return request({
    url: `/plm/test/start?id=${id}`,
    method: 'post'
  })
}
/* 完成 */
export function complete(data) {
  return request({
    url: `/plm/test/finish`,
    method: 'post',
    data
  })
}
/* 确认 */
export function affirm(id) {
  return request({
    url: `/plm/test/confirm?id=${id}`,
    method: 'post'
  })
}
/* 驳回 */
export function trun(id, state) {
  return request({
    url: `/plm/test/reject?id=${id}&progressEnum=${state}`,
    method: 'get'
  })
}
/* 表格列配置 */
export function tableClo(id) {
  return request({
    url: `/plm/test/table`,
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

/* 根据id获取部件信息 */
export function getPart(id) {
  return request({
    url: `/plm/project/queryPart?projectId=${id}`,
    method: 'get'
  })
}
/* 根据部件id获取详细信息 */
export function findById(id) {
  return request({
    url: `/plm/test/findById?id=${id}`,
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
/* 获取完成人 */
export function getAccomplishPeople() {
  return request({
    url: `/acl/user/workPeople`,
    method: 'get'
  })
}
export default {
  del,
  begin,
  complete,
  affirm,
  trun,
  tableClo,
  getClients,
  getPart,
  findById,
  getColor,
  getAccomplishPeople
}
