import request from '@/utils/request'

// 工单补纸
export function paper() {
  return request({
    url: '/mes/job-append/paper/work',
    method: 'get',
  })
}
// 工单补补版
export function plate() {
    return request({
      url: '/mes/job-append/plate/work',
      method: 'get',
    })
  }
