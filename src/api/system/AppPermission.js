import request from '@/utils/request'
// 查询数据字典
export function getPermissions(data) {
  return request({
    url: '/acl/permissions/query?'+data,
    method: 'get'
  })
}

export function add(data) {
  return request({
    url: '/acl/permissions/save',
    method: 'post',
    data
  })
}

export function delect(data) {
    return request({
      url: '/acl/permissions/delete?'+ data,
      method: 'get'
    })
  }



export default { add,getPermissions,delect }
