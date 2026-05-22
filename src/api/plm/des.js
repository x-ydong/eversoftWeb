import request from '@/utils/request'
/*  */
export function del(id) {
  return request({
    url: `/plm/project/delete?id=${id}`,
    method: 'post'
  })
}
/* 开始 */
export function begin(id) {
  return request({
    url: `/plm/design/start?id=${id}`,
    method: 'post'
  })
}
/* 完成 */
export function complete(data) {
  return request({
    url: `/plm/design/finish`,
    method: 'post',
    data
  })
}

/* 确认 */
export function affirm(id) {
  return request({
    url: `/plm/design/confirm?id=${id}`,
    method: 'post'
  })
}
/* 驳回 */
export function trun(id, state) {
  return request({
    url: `/plm/design/reject?id=${id}&progressEnum=${state}`,
    method: 'get'
  })
}
/* 表格列配置 */
export function tableClo(id) {
  return request({
    url: `/plm/design/table
    `,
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
/* 请求所有设计人 */
export function getDesigner() {
  return request({
    url: `/plm/design/allDesigner`,
    method: 'get'
  })
}
/* 指派任务到设计人 */
export function designTaskAssignment(data) {
  return request({
    url: `/plm/design/designTaskAssignment`,
    method: 'post',
    data
  })
}

/* 根据部件id获取详细信息 */
export function findById(id) {
  return request({
    url: `/plm/design/findById?id=${id}`,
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

/* 获取原始文件 */
export function getFile(id) {
  return request({
    url: `/plm/project/getFileByDetail?detailId=${id}`,
    method: 'get'
  })
}

/* 获取打样设备 */
export function getProofingMachine() {
  return request({
    url: `/base/machine/getDigitalMachine`,
    method: 'get'
  })
}

/* 获取印前自动化下拉框 */
export function getPrepressConfig() {
  return request({
    url: `mes/prepress-auto-plan/queryAll?states=${true}`,
    method: 'get'
  })
}
export default {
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
  getFile,
  getProofingMachine,
  getPrepressConfig
}
