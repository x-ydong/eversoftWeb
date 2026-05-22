import request from '@/utils/request'
import qs from 'qs'
//获得所有结转年度
export function findYear() {
    return request({
        url: '/erp/invoice_accounting/findYear',
        method: 'get',
    })
}

//根据year查询会计日期
export function findByYear(data) {
    return request({
        url: '/erp/invoice_accounting/findByYear?year=' + data,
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
        url: '/erp/invoice_accounting/settleAccount',
        method: 'get',
    })
}

//库存反结转
export function cancelSettleAccount() {
    return request({
        url: '/erp/invoice_accounting/cancelSettleAccount',
        method: 'get',
    })
}

export default {
}
