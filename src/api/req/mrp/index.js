import request from '@/utils/request'
import qs from 'qs'

export function del(ids) {
  return request({
    url: `mes/qc/sheet?id=${ids[0]}`,
    method: 'delete'

  })
}

// 获取物料需求计划列配置
export function getMterialPlanTable() {
  return request({
    url: '/mes/mrp/planTable',
    method: 'get'
  })
}
// 获取任务条数
export function getTaskNumber() {
  return request({
    url: '/mes/mrp/taskNumber',
    method: 'get'
  })
}
// 根据id获取任务明细
export function getDetailByid(id) {
  return request({
    url: '/mes/mrp/findById?id=' + id,
    method: 'get'
  })
}

// 到料状态显示列
export function materialStateColumn() {
  return request({
    url: '/mes/bind-plan/normalArriveMaterialColumn',
    method: 'get'
  })
}

export default { del, getMterialPlanTable, getTaskNumber, getDetailByid, materialStateColumn }
