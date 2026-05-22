import request from '@/utils/request'

// 查询报工任务详情
export function getDetaills(id) {
  return request({
    url: '/mes/card/fastDetail?planId=' + id,
    method: 'post'
  })
}

// 报工
export function fastFinish(data) {
  return request({
    url: '/mes/card/fastFinishV2',
    method: 'post',
    data
  })
}

// 根据工号获取员工信息
export function getUserDetails(blurry) {
  return request({
    url: '/acl/user?current=1&size=10&sort=id%2Cdesc&onJob=true&enabled=true&blurry=' + blurry,
    method: 'get'
  })
}
export function getByUserId(userId) {
  return request({
    url: `/erp/staff/getByUserId?userId=${userId}`,
    method: 'get'
  })
}

export function getByUserHeadImg(userId) {
  return request({
    url: `/erp/staff/file?resourceId=${userId}&type=员工头像`,
    method: 'get'
  })
}

export function process(id) {
  return request({
    url: `/base/process/${id}`,
    method: 'get'
  })
}
export default {
  getDetaills,
  fastFinish,
  getUserDetails,
  process,
  getByUserId,
  getByUserHeadImg
}
