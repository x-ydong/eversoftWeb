import request from '@/utils/request'
import { encrypt } from '@/utils/rsaEncrypt'
// 新增用户
export function add(data) {
  return request({
    url: '/acl/user',
    method: 'post',
    data: data
  })
}

// 删除
export function del(ids) {
  return request({
    url: '/acl/user',
    method: 'delete',
    data: ids
  })
}

// 编辑
export function edit(data) {
  return request({
    url: '/acl/user',
    method: 'put',
    data
  })
}

// 个人中心修改信息
export function editUser(data) {
  return request({
    url: '/acl/user/center',
    method: 'put',
    data
  })
}

// 修改密码
export function updatePass(user) {
  const data = {
    // oldPass: encrypt(user.oldPass),
    // newPass: encrypt(user.newPass)
    oldPass: user.oldPass,
    newPass: user.newPass
  }
  return request({
    url: '/acl/user/updatePass/',
    method: 'post',
    data
  })
}

// 获取列配置
export function tableColumn() {
  return request({
    url: '/acl/user/table',
    method: 'get'
  })
}

/* export function updateEmail(form) {
  const data = {
    password: encrypt(form.pass),
    email: form.email
  }
  return request({
    url: 'api/users/updateEmail/' + form.code,
    method: 'post',
    data
  })
} */

export const restPassword = id => {
  return request({
    url: `acl/user/resetPassword?id=${id}`,
    method: 'get'
  })
}

// 获取所有车间用户
export const getWorkPeople = id => {
  return request({
    url: `/acl/user/workPeople`,
    method: 'get'
  })
}

export default { add, edit, del, getWorkPeople }

