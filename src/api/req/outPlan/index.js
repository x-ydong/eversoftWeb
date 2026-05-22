import request from '@/utils/request'
import qs from 'qs'

export function del(ids) {
  return request({
    url: `/mes/orp/cancel/${ids[0]}`,
    method: 'delete'

  })
}

// 获取物料需求计划列配置
export function getOutPlanTable() {
  return request({
    url: '/mes/orp/table/plan',
    method: 'get'
  })
}
// 获取任务条数
export function getTaskNumber() {
  return request({
    url: '/mes/orp/count',
    method: 'get'
  })
}
// 根据id获取任务明细
export function getDetailByid(id) {
  return request({
    url: `/mes/orp/orpDetail/${id}`,
    method: 'get'
  })
}

export default { del, getOutPlanTable, getTaskNumber, getDetailByid }
