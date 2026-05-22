import request from '@/utils/request'

export function resourceCode(data) {
  return request({
    url: '/mes/work/resourceCode',
    method: 'get',
    params: data
  })
}
export default { resourceCode }