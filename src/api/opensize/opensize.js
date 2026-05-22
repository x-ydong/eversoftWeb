import request from '@/utils/request'

// 获取小料开数
export const getOpensize = (open) => {
  return request({
    url: `/base/open-size/${open}`,
    method: 'get'
  })
}
// 新增小料开数
export const addOpensize = (data) => {
    return request({
        url:`/base/open-size`,
        method:'post',
        data
    })
}
// 删除小料开数
export const delOpensize = (data) => {
    return request({
        url:`/base/open-size`,
        method:'delete',
        data
    })
}

