import request from '@/utils/request'
import qs from 'qs'

// 带分页查询
export function getAllJob(parms) {
  const params = {
    page: 0,
    size: 9999,
    enabled: true
  }
  return request({
    url: '/acl/job/page',
    method: 'get',
    params
  })
}

// 查询全部
export function getJobs(data) {
  return request({
    url: `acl/job?${qs.stringify(data, { indices: false })}`,
    method: 'get'
  })
}

export function add(data) {
  return request({
    url: '/acl/job',
    method: 'post',
    data
  })
}

export function del(ids) {
  return request({
    url: '/acl/job',
    method: 'delete',
    data: ids
  })
}

export function edit(data) {
  return request({
    url: '/acl/job',
    method: 'put',
    data
  })
}
// 获取列配置
export function tableColumn() {
  return request({
    url: '/acl/job/table',
    method: 'get'
  })
}
export default { add, edit, del }
