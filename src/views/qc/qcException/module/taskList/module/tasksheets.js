import request from '@/utils/request'
import qs from 'qs'

export function del(ids) {
  const obj = {
    taskId: ids
  }
  return request({
    url: `mes/qc/task?${qs.stringify(obj, { indices: false })}`,
    method: 'delete'
  })
}

export function edit(data) {
  return request({
    url: '/mes/qc/review',
    method: 'put',
    data
  })
}

export default {
  edit,
  del
}
