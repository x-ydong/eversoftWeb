import request from '@/utils/request'
import qs from 'qs'

//获取左边的数据
export function JobStatistics(data) {
    return request({
        url: '/acl/job/JobStatistics?time='+data,
        method: 'get',
    })
}
//获取右边的数据
export function rightlist(data) {
    return request({
        url: '/erp/staff/query?',
        method: 'get',
        params: data
    })
}
//根据左边查询右边的数据
export function right(id,current,time) {
    return request({
        url: '/erp/staff/findByJob?jobId='+id+'&current='+current+'&time='+time,
        method: 'get',
    })
}

//编辑的表单数据
export function getLayout(id) {
    return request({
        url: '/erp/wage/getLayout?jobId='+id,
        method: 'get',
    })
}
//五险一金的数据
export function five(id) {
    return request({
        url: '/erp/staff/get?id='+id,
        method: 'get',
    })
}
//获取时间
export function defaultTime() {
    return request({
        url: '/erp/salary_settlement/defaultTime',
        method: 'get',
    })
}

//获取工资
export function findM(id,time) {
    return request({
        url: '/erp/field_log/save/find?staffId='+id+"&time="+time,
        method: 'get',
    })
}
//工资保存
export function save(data) {
    return request({
        url: '/erp/field_log/save/save',
        method: 'post',
        data:data
    })
}
//工资修改
export function update() {
    return request({
        url: '/erp/field_log/save/update',
        method: 'post',
    })
}
//岗位工资
export function jobSalary() {
    return request({
        url: '/acl/job/page',
        method: 'get',
    })
}


export default {
}
