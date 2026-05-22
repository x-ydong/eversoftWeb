import request from '@/utils/request'
import qs from 'qs'

//保存or更新
export function save(data) {
    return request({
        url: '/crm/activity/save',
        method: 'post',
        data:data
    })
}
//完成
export function finish(data) {
    return request({
        url: '/crm/activity/finish',
        method: 'post',
        data:data
    })
}
//终止
export function over(data) {
    return request({
        url: '/crm/activity/over',
        method: 'post',
        data:data
    })
}

//查询 id
export function getid(id) {
    return request({
        url: '/crm/activity/get?id='+id,
        method: 'get',
    })
}
//查询
export function getdata(data) {
    return request({
        url: '/crm/activity/query?' +  qs.stringify(data,{indices:false}),
        method: 'get',
    })
}
//查询列配置
export function getconfig() {
    return request({
        url: '/crm/activity/table',
        method: 'get',
    })
}
//获取类型
export function gettype() {
    return request({
        url: '/acl/combo/activityType',
        method: 'get',
    })
}
//获取联系人
export function getuser() {
    return request({
        url: '/acl/combo/user',
        method: 'get',
    })
}
//获取状态
export function getstate() {
    return request({
        url: '/acl/combo/activityState',
        method: 'get',
    })
}