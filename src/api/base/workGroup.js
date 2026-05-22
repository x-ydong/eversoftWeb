import request from '@/utils/request'

export function queryGroup() {
  return request({
    url: '/base/work-group',
    method: 'get'
  })
}

export default { queryGroup }
