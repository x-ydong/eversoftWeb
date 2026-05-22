import request from '@/utils/request'
// 获取对接地址
export function getHybrid() {
  return request({
    url: `/hybrid/address`,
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
  getHybrid,
  getPrepressConfig
}
