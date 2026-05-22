import request from '@/utils/request'
import qs from 'qs'

// 查询
export function query(data) {
  return request({
    url: '/erp/staff/query?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}
// 根据ID查询
export function getDetail(data) {
  return request({
    url: '/erp/staff/getByUserId?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}
// 删除
export function deleteItem(data) {
  return request({
    url: '/erp/staff/delete?' + qs.stringify(data, { indices: false }),
    method: 'get'
  })
}

// 保存or更新
export function save(data) {
  return request({
    url: '/erp/staff/save',
    method: 'post',
    data: data
  })
}

// 获取下拉数据
export function wageType() {
  return request({
    url: '/acl/combo/job',
    method: 'get'
  })
}

// 获取下拉数据
export function getdeptList() {
  return request({
    url: '/acl/combo/dept',
    method: 'get'
  })
}

export function staffList(resourceId){
  return request({
    url: `/erp/staff/file?resourceId=${resourceId}&type=员工头像`,
    method: 'get'
  })
}

export function saveSalary(data) {
  return request({
    url: `/erp/standard-salary/save`,
    method: 'post',
    data
  })
}