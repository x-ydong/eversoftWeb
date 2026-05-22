import request from '@/utils/request'
import qs from 'qs'
//获得所有结转年度
export function findYear() {
    return request({
        url: '/erp/accounting_period/findYear',
        method: 'get',
    })
}

//根据year查询会计日期
export function findByYear(data) {
    return request({
        url: '/erp/accounting_period/findByYear?year=' + data,
        method: 'get',
    })
}

//确认启用会计日期
export function savePeriod(data) {
    return request({
        url: '/erp/config/save/period',
        method: 'post',
        data: data
    })
}

//库存结转
export function settleAccount() {
    return request({
        url: '/erp/accounting_period/settleAccount',
        method: 'post',
    })
}

//库存反结转
export function cancelSettleAccount() {
    return request({
        url: '/erp/accounting_period/cancelSettleAccount',
        method: 'post',
    })
}

export default {
}
