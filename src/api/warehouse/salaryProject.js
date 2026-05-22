import request from '@/utils/request'
import qs from 'qs'


//查询岗位
export function pay_job() {
    return request({
        url: '/erp/pay_job',
        method: 'get',
    })
}
//岗位数据统计
export function JobStatistics() {
    return request({
        url: '/acl/job/JobStatistics',
        method: 'post',
    })
}
//新增岗位
export function add(data) {
    return request({
        url: '/acl/job',
        method: 'post',
        data:data
    })
}
//修改岗位
export function update(data) {
    return request({
        url: '/acl/job',
        method: 'put',
        data:data
    })
}
//删除工资字段
export function del(id) {
    return request({
        url: '/erp/wage/delete?id='+id,
        method: 'get',
    })
}
//根据岗位查询工资字段
export function findByJob(data) {
    return request({
        url: '/erp/wage/findByJob?jobId='+data,
        method: 'get',
        // data:data
    })
}
//根据岗位新增单个
export function saveOne(data) {
    return request({
        url: '/erp/wage/saveOne',
        method: 'post',
        data:data
    })
}
//修改工资字段
export function updates(data) {
    return request({
        url: '/erp/wage/update',
        method: 'post',
        data:data
    })
}
//删除工资字段
export function enable(en,id) {
    return request({
        url: '/erp/pay_job/enable?id='+id+'&enable='+en,
        method: 'get',
    })
}

//获取下拉数据
export function wageType() {
    return request({
        url: '/acl/combo/wageType',
        method: 'get',
    })
}

//插入字段
export function insert(data) {
    return request({
        url: '/erp/wage/insert',
        method: 'post',
        data:data
    })
}
//左侧数据
export function payjobleft(params) {
    return request({
        url: '/acl/job/page',
        method: 'get',
        params:params
    })
}
//修改左侧数据的状态enabled
export function enabled(data) {
    return request({
        url: '/acl/job',
        method: 'put',
        data:data
    })
}

export default {
}
