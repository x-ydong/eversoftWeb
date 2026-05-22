import request from '@/utils/request'

export function del(id) {
  return request({
    url: `/base/formula/delete/${id}`,
    method: 'get',
  })
}
export function getById(id) {
  return request({
    url: `/base/formula/getById/${id}`,
    method: 'get',
  })
}
export function pageQueryList(data) {
  return request({
    url: `/base/formula/pageQueryList`,
    method: 'get',
    params: data
  })
}
export function saveOrUpdate(data) {
  return request({
    url: `/base/formula/saveOrupdate`,
    method: 'post',
    data: data
  })
}
export function getFormulaType(data) {
  return request({
    url: `/acl/combo/getFormulaType`,
    method: 'get',
    params: data
  })
}
export function getBySourceId(data) {
  return request({
    url: `/base/formula-source-variable/getBySourceId`,
    method: 'post',
    data: data
  })
}