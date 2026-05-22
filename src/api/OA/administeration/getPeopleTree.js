import request from '@/utils/request'
import qs from 'qs'

// 根据id查询加班申请单
export function getPeopleTree() {
  return request({
    url: `/acl/dept/deptUser`,
    method: 'get'
  })
}
