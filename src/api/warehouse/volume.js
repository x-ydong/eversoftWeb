import request from '@/utils/request'
import qs from 'qs'

// export function getRoll(id){
//   return request({
//     url:'/erp/volume/queryByMaterialId?id=' + id,
//     method:'post'
//   })
// }

export function getRoll(params){
  return request({
    url:'/erp/volume/queryByMaterialId',
    method:'post',
    params
  })
}