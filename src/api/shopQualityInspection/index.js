import request from '@/utils/request'
import qs from 'qs'

//根据工艺查询
export function InspectionQuery(processIds) {
  return request({
    url: `/erp/report/shopQualityInspection?${qs.stringify({processIds}, { indices: false })}`,
    method: 'get',
  })
}