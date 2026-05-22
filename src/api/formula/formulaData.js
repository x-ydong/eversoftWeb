import request from '@/utils/request'

export function del(id) {
  return request({
    url: `/base/formula-source/delete/${id}`,
    method: 'get'
  })
}
export function getById(id) {
  return request({
    url: `/base/formula-source/getById/${id}`,
    method: 'get'
  })
}
export function pageQueryList(data) {
  return request({
    url: `/base/formula-source/pageQueryList`,
    method: 'get',
    params: data
  })
}
export function saveOrUpdate(data) {
  return request({
    url: `/base/formula-source/saveOrupdate`,
    method: 'post',
    data: data
  })
}
export function autopreparation(data) {
  return request({
    url: `/base/formula-source/autopreparation`,
    method: 'post',
    data: data
  })
}
