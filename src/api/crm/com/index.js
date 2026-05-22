import request from '@/utils/request'
import qs from 'qs'
//跟进记录save
export function recordSave(data) {
    return request({
        url: '/crm/followRecord/save' ,
        method: 'post',
        data
    })
}
export function recordDel(id) {
    return request({
        url: '/crm/followRecord/delete?id='+id ,
        method: 'get',
    })
}

