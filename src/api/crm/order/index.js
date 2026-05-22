import request from '@/utils/request'
import qs from 'qs'

export function getid(data) {
    return request({
        url: '/crm/order/get?id=' +  data,
        method: 'get',
    })
}
//作废
export function invalid(data) {
    return request({
        url: '/crm/order/invalid?id='+data,
        method: 'get',
    })
}
//查询
export function query(data) {
    return request({
        url: '/crm/order/query?' + qs.stringify(data,{skipNulls:true}) ,
        method: 'get',
    })
}
//保存更新
export function save(data) {
    return request({
        url: '/crm/order/save'  ,
        method: 'post',
        data
    })
}
//列配置

export function getconfig() {
    return request({
        url: '/crm/order/table' ,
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
//业务员
export function salesman() {
    return request({
        url: '/acl/combo/salesman' ,
        method: 'get',
    })
}
//状态
export function state() {
    return request({
        url: '/acl/combo/state' ,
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
 //回款保存
 export function  backsave(data) { 
    return request({
        url: '/crm/orderPayment/save' ,
        method: 'post',
        data
    })
 }
 //配合人
 export function user() {
    return request({
        url: '/acl/combo/user' ,
        method: 'get',
    })
}
 //产品名称
 export function material() {
    return request({
        url: '/acl/combo/materialType' ,
        method: 'get',
    })
}
//回款方式
export function paymethod() {
    return request({
        url: '/acl/combo/paymentMethod' ,
        method: 'get',
    })
}
//申请开票
export function applyReceipt(data) {
    return request({
        url: '/crm/order/applyReceipt?id=' +data ,
        method: 'get',
    })
}
//文件上传查
export function fileGet(id) {
    return request({
        url: '/erp/sale_order/file?resourceId=' +id ,
        method: 'get',
    })
}
//文件删除
export function fileDel(id) {
    return request({
        url: '/erp/sale_order/file?id=' +id ,
        method: 'DELETE',
    })
}


//文件删除
export function crmFileDel(id) {
    return request({
        url: '/crm/order/file?id=' +id ,
        method: 'DELETE',
    })
}


//审核
export function review(data) {
    return request({
        url: '/crm/order/review'  ,
        method: 'post',
        data
    })
}
