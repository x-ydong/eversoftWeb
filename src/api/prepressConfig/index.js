import request from '@/utils/request'

// 表格配置列
export function getConfig() {
  return request({
    url: `/mes/prepress-auto-plan/table`,
    method: 'get'
  })
}

// 查询单条
export function getDetails(id) {
  return request({
    url: `/mes/prepress-auto-plan/queryOne?id=${id}`,
    method: 'get'
  })
}

// 查询单条
export function SaveForm(data) {
  return request({
    url: `/mes/prepress-auto-plan/modify`,
    method: 'post',
    data
  })
}

// 禁用状态修改
export function stateChange(id, boolean) {
  return request({
    url: `/mes/prepress-auto-plan/changeState?id=${id}&boolean=${boolean}`,
    method: 'post'
  })
}
// 获取对应关系
export function getTypes() {
  return request({
    url: `/mes/prepress-auto-plan/getCorrespondence`,
    method: 'get'
  })
}

// 获取下拉框数据
export function getSelect(type) {
  return request({
    url: `/mes/prepress-auto-plan/getByType?type=${type}`,
    method: 'get'
  })
}

export default {
  getConfig,
  getDetails,
  SaveForm,
  stateChange,
  getTypes,
  getSelect

}
