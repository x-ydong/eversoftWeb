import request from '@/utils/request'
import qs from 'qs'

// 主页面表格编辑列
export function getTableColumn() {
  return request({
    url: '/mes/salary/personalWage',
    method: 'get'
  })
}

// 员工计件工资明细编辑列
export function getStaffDetailTableColumn() {
  return request({
    url: '/mes/salary/DetailWage',
    method: 'get'
  })
}
// 获取岗位下拉数据
export function getStation() {
  return request({
    url: '/acl/combo/job',
    method: 'get'
  })
}

// 获取岗位下拉数据
export function queryPeoples() {
  return request({
    url: '/mes/salary/queryPeoples',
    method: 'get'
  })
}

export function getMachine() {
  return request({
    url: '/base/machine/list',
    method: 'get'
  })
}


export default {
  getTableColumn,
  getStaffDetailTableColumn,
  getStation,
  queryPeoples,
  getMachine
}

