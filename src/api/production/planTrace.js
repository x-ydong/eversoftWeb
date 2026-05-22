import request from '@/utils/request'
import qs from 'qs'

// 甘特图外协
export function getTableData(params) {
  return request({
    url: `/ProductionPlanExecution?${qs.stringify(params, { indices: false })}`,
    method: "get"
  });
}
export default {
  getTableData
}