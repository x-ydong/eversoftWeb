import request from '@/utils/request'
import qs from 'qs'


//生成数据
export function settlement(data) {
    return request({
        url: '/erp/salary_settlement?date=' + data,
        method: 'get',
        data: data
    })
}
//查找工资结算时间信息
export function findByYear(data) {
    return request({
        url: '/erp/salary_settlement/findByYear?year=' + data,
        method: 'get',
    })
}
//查找工资结算年份
export function getYear() {
    return request({
        url: '/erp/salary_settlement/getYear',
        method: 'get',
    })
}
//归档
export function setFile() {
    return request({
        url: '/erp/salary_settlement/archive',
        method: 'get',
    })
}
//取消归档
export function delFile() {
    return request({
        url: '/erp/salary_settlement/unArchive',
        method: 'get',
    })
}
//查看配置是否有值
export function find() {
    return request({
        url: '/erp/config/find?configEnum=' + 'WAGE',
        method: 'get',
    })
}
//查看配置的值在几月几号
export function looktime() {
    return request({
        url: '/erp/config?key=' + 'WAGE',
        method: 'get',
    })
}


export default {
}
