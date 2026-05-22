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
    url: `/plm/plate/start?id=${id}`,
    method: 'post'
  })
}
/* 完成 */
export function complete(data) {
  return request({
    url: `/plm/plate/finish`,
    method: 'post',
    data
  })
}
/* 确认 */
export function affirm(id) {
  return request({
    url: `/plm/plate/confirm?id=${id}`,
    method: 'post'
  })
}
/* 驳回 */
export function trun(id, state) {
  return request({
    url: `/plm/plate/reject?id=${id}&progressEnum=${state}`,
    method: 'get'
  })
}
/* 表格列配置 */
export function tableClo(id) {
  return request({
    url: `/plm/plate/table`,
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

/* 请求所有拼版人 */
export function getDesigner() {
  return request({
    url: `/plm/plate/allPlater`,
    method: 'get'
  })
}
/* 指派任务到拼版人 */
export function designTaskAssignment(data) {
  return request({
    url: `/plm/plate/plateTaskAssignment`,
    method: 'post',
    data
  })
}

/* 根据部件id获取详细信息 */
export function findById(id) {
  return request({
    url: `/plm/plate/findById?id=${id}`,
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
// 文件列表
export function fileList(workId) {
  return request({
    url: '/plm/project/getFileByDetail?resourceDetailId=' + workId,
    method: 'get'
  })
}
// 获取对接地址
export function getHybrid() {
  return request({
    url: `/hybrid/address`,
    method: 'get'
  })
}
// 获取拼版设备的详细信息
export function getMachineDetails(workId) {
  return request({
    url: '/base/machine/' + workId,
    method: 'get'
  })
}
// 存储拼版信息
export function saveHybridParam(partId, plateSize, pnum) {
  return request({
    url: `/plm/plate/saveHybridParam?partId=${partId}&plateSize=${plateSize}&pnum=${pnum}`,
    method: 'post'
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
  fileList,
  getMachineDetails,
  getHybrid,
  saveHybridParam
}
