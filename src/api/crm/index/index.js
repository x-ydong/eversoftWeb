import request from '@/utils/request'
import qs from 'qs'

//查询
export function home(data) {
    return request({
        url: '/crm/home/query?' +  qs.stringify(data,{indices:false}),
        method: 'get',
    })
}