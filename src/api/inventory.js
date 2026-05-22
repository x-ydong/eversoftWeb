import request from '@/utils/request'
import qs from 'qs'


//生成数据
export function getStockAgeCustVo(params) {
    return request({
        url: '/erp/report/getStockAgeCustVo',
        method: 'get',
        params
    })
}
//生成数据
export function getStockAgeMaterialVo(params) {
    return request({
        url: '/erp/report/getStockAgeMaterialVo',
        method: 'get',
        params
    })
}
//生成数据
export function getStockAgeVo(params) {
    return request({
        url: '/erp/report/getStockAgeVo',
        method: 'get',
        params
    })
}
//生成数据
export function getStockVo(params) {
    return request({
        url: '/erp/report/getStockVo',
        method: 'get',
        params
    })
}
//生成数据
export function getStockYearVo(params) {
    return request({
        url: '/erp/report/getStockYearVo',
        method: 'get',
        params
    })
}

//生成数据
export function salesman() {
    return request({
        url: '/acl/combo/salesman',
        method: 'get',
    })
}

//生成数据
export function customer() {
    return request({
        url: '/acl/combo/customer',
        method: 'get',
    })
}

export default {
}
