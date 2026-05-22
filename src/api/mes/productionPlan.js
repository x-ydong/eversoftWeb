import request from '@/utils/request'

/**
 * 分页获取生产计划总表数据
 * @param params { workCode, deliveryBegin, deliveryEnd, page, size }
 */
export function getProductionPlanList(params) {
  return request({
    url: '/mes/productionPlan/list',
    method: 'get',
    params
  })
}

/**
 * 导出生产计划总表（后端生成 xlsx）
 * @param params { workCode, prodName, printMachineId, deliveryBegin, deliveryEnd }
 */
export function exportProductionPlan(params) {
  return request({
    url: '/mes/productionPlan/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}
