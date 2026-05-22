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
    url: `/plm/proofing/start?id=${id}`,
    method: 'post'
  })
}
/* 完成 */
export function complete(data) {
  return request({
    url: `/plm/proofing/finish`,
    method: 'post',
    data
  })
}
/* 确认 */
export function affirm(id) {
  return request({
    url: `/plm/proofing/confirm?id=${id}`,
    method: 'post'
  })
}
/* 驳回 */
export function trun(id, state) {
  return request({
    url: `/plm/proofing/reject?id=${id}&progressEnum=${state}`,
    method: 'get'
  })
}
/* 表格列配置 */
export function tableClo(id) {
  return request({
    url: `/plm/proofing/table`,
    method: 'get'
  })
}
/* 请求所有客户 */
export function getClients(id) {
  return request({
    url: `/acl/combo/customer`,
    method: 'get'
  })
}
/* 请求所有印刷机设备 */
export function getDesigner() {
  return request({
    url: `/plm/proofing/allMachine`,
    method: 'get'
  })
}
/* 指派任务到设备 */
export function designTaskAssignment(data) {
  return request({
    url: `/plm/proofing/proofTaskAssignment`,
    method: 'post',
    data
  })
}

/* 根据部件id获取详细信息 */
export function findById(id) {
  return request({
    url: `/plm/proofing/findById?id=${id}`,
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
// 文件列表
export function fileList(workId) {
  return request({
    url: '/plm/project/file?resourceDetailId=' + workId,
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
  getDesigner,
  designTaskAssignment,
  findById,
  getColor,
  getAccomplishPeople,
  fileList
}
