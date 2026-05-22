import request from '@/utils/request'
import qs from 'qs'

export function getid(data) {
    return request({
        url: '/crm/receipt/get?id='+data,
        method: 'get',
    })
}
//完成
export function finish(data) {
    return request({
        url: '/crm/receipt/finish',
        method: 'post',
        data
    })
}
//查询
export function query(data) {
    return request({
        url: '/crm/receipt/query?' + qs.stringify(data,{indices:false }) ,
        method: 'get',
    })
}
//保存更新
export function save(data) {
    return request({
        url: '/crm/receipt/save'  ,
        method: 'post',
        data
    })
}
//列配置

export function getconfig() {
    return request({
        url: '/crm/receipt/table' ,
        method: 'get',
    })
}

//业务员
export function salesman() {
    return request({
        url: '/acl/combo/salesman' ,
        method: 'get',
    })
}
//区域
export function region() {
    return request({
        url: '/acl/combo/customerRegion' ,
        method: 'get',
    })
}
//开票类型
export function invoiceStyle() {
    return request({
        url: '/acl/combo/invoiceStyle' ,
        method: 'get',
    })
}
//获取所有客户
export function  customer() { 
    return request({
        url: '/acl/combo/customer' ,
        method: 'get',
    })
 }

 //订单查询 
export function orderquery() {
    return request({
        url: '/crm/order/query' ,
        method: 'get',
    })
}
 //开票查询 
 export function billquery(data) {
    return request({
        url: '/crm/applyReceipt/query?' +   qs.stringify(data,{indices:false})  ,
        method: 'get',
    })
}

//所有用户
export function getuser() {
    return request({
        url: '/acl/combo/user' ,
        method: 'get',
    })
}

