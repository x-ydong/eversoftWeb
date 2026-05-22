import request from '@/utils/request'

// 获取模块接口
export function getApis(model) {
  return request({
    url: `/edi/apis?module=${model}`,
    method: 'get'
  })
}

// get对接请求封装
export function buttJoinGet(item, params) {
  return request({
    url: `${item.url}`,
    method: 'get',
    params
  })
}

// post对接请求封装
export function buttJoinPost(item, data) {
  return request({
    url: `${item.url}`,
    method: 'post',
    data
  })
}

export default { getApis, buttJoinGet, buttJoinPost }
