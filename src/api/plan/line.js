import request from '@/utils/request'
// 删除质检方案
export function delslaveId(slaveId) {
  return request({
    url: `/erp/qc/plan/deletePlanSlave/${slaveId}`,
    method: 'delete',
    data: slaveId
  })
}

// 删除质检方案小标签
export function del(id) {
  return request({
    url: `/erp/qc/plan/deletePlan/${id}`,
    method: 'delete',
    data: id
  })
}

// 分页查询全部质检方案
export function pageSelectPlan(ids) {
  return request({
    url: `/erp/qc/plan/page/selectPlan`,
    method: 'get',
    data: ids
  })
}

// 根据id查询质检方案
export function plan(id) {
  return request({
    url: `/erp/qc/plan/plan/${id}`,
    method: 'get'
  })
}

// 新增质检方案
export function add(data) {
  return request({
    url: '/erp/qc/plan/savePlan',
    method: 'post',
    data
  })
}

// 查询全部质检方案
export function selectPlan() {
  return request({
    url: '/erp/qc/plan/selectPlan',
    method: 'get'
  })
}

// 查询质检方案列配置
export function tables() {
  return request({
    url: '/erp/qc/plan/table',
    method: 'get'
  })
}

// 修改质检方案
export function edit(data) {
  return request({
    url: '/erp/qc/plan/updatePlan',
    method: 'post',
    data
  })
}

// 查询质检方案编辑列配置
export function tableEdit() {
  return request({
    url: '/erp/qc/plan/tableEdit',
    method: 'get'
  })
}

// 获取检验标准
export function standards() {
  return request({
    url: '/mes/qc/standards',
    method: 'get'
  })
}

// 获取检验方式
export function qcmethods() {
  return request({
    url: '/mes/qc/methods',
    method: 'get'
  })
}

// 获取质检项目
export function projects() {
  return request({
    url: '/mes/qc/projects',
    method: 'get'
  })
}

export default {
  selectPlan, pageSelectPlan, del, plan, add, tables, edit, tableEdit, standards, qcmethods, projects, delslaveId

}
