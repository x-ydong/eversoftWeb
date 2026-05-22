import request from '@/utils/request'
import qs from 'qs'

export function del(id) {
  return request({
    url: `mes/salary/invalid?id=${id}`,
    method: "get"
  });
}

// 主页面表格编辑列
export function getTableColumn() {
  return request({
    url: '/mes/salary/pieceworkWage',
    method: 'get'
  })
}

// 主页面查看
export function getById(id) {
  return request({
    url: `/mes/salary?salaryId=${id}`,
    method: 'get'
  })
}

// 单据页面上部分表格编辑列
export function getTableColumnTop() {
  return request({
    url: '/mes/salary/payrollTable',
    method: 'get'
  })
}
// 单据页面下部分表格编辑列
export function getTableColumnBottom() {
  return request({
    url: '/mes/salary/staffTable',
    method: 'get'
  })
}

// 查询单条单据详情
export function getDetails(id) {
  return request({
    url: `/erp/staff/query?id=${id}`,
    method: 'get'
  })
}


// 状态筛选下拉框
export function getStates() {
  return request({
    url: '/erp/staff/query',
    method: 'get'
  })
}

// 新增生成单据
export function addInvoicesSubmit(params) {
  return request({
    url: `/mes/salary/recordToSalary?${qs.stringify(params, { indices: false })}`,
    method: 'post'
  })
}

// 点击报工任务查询报工人员
export function getRecordPeople(id,recordId) {
  return request({
    url: `/mes/salary/recordToStaff?salaryRecordId=${id}&workRecordId=${recordId}`,
    method: 'get'
  })
}

// 保存
export function save(data) {
  return request({
    url: `/mes/salary/save`,
    method: 'post',
    data
  })
}
// 审核
export function review(id) {
  return request({
    url: `/mes/salary/review?id=${id}`,
    method: 'post'
  })
}
// 反审核
export function unreview(id) {
  return request({
    url: `/mes/salary/unreview?id=${id}`,
    method: 'post'
  })
}

//输入工单号校验
export function workCodeVerify(workCode) {
  return request({
    url: `/mes/salary/checkWorkCode?workCode=${workCode}`,
    method: 'get'
  })
}



/* 以下为计件项目接口         */

// 计件项目删除单条
export function pieceProjectDelete(id) {
  return request({
    url: `/mes/salary/price/delete?id=${id}`,
    method: 'DELETE'
  })
}
//计件项目保存
export function pieceProjectSave(data) {
  return request({
    url: `/mes/salary/price/save`,
    method: 'post',
    data
  })
}

//计件项目显示列
export function getTableColumnPieceProject() {
  return request({
    url: `/mes/salary/price/table`,
    method: 'get'
  })
}

//查询设备
export function getMachine(params) {
  return request({
    url: `/base/machine/machId?${qs.stringify(params, { indices: false })}`,
    method: 'get'
  })
}

//查询工艺树
export function getProcessTypeTree() {
  return request({
    url: `/base/process-type/enabledType`,
    method: 'get'
  })
}

//根据工艺id查询设备
export function getMachByProcessTypeId(id) {
  return request({
    url: `/base/machine/getMachByProcessTypeId?processTypeId=${id}`,
    method: 'get'
  })
}

// 获取主设备下的子设备
export function getSubMach(id) {
  return request({
    url: `/base/machine/querySubMach?machId=${id}`,
    method: 'get'
  })
}



// 获取工艺类型
export function getProcessType () {
  return request({
    url: `/base/process-type`,
    method: 'get',
  })
}
// 获取工艺类型下的全部工艺
export function getProcessTypeDetails (id) {
  return request({
    url: `/base/process?processTypeId=${id}&enabled=true&current=1&size=999`,
    method: 'get',
  })
}

export default {
  getProcessType,
  getProcessTypeDetails,
  del,
  getTableColumn,
  getById,
  getTableColumnTop,
  getTableColumnBottom,
  getDetails,
  getStates,
  addInvoicesSubmit,
  getRecordPeople,
  save,
  review,
  unreview,
  pieceProjectDelete,
  pieceProjectSave,
  getTableColumnPieceProject,
  workCodeVerify,
  getMachine,
  getProcessTypeTree,
  getMachByProcessTypeId    ,
  getSubMach     

}

