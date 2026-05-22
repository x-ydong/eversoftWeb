import request from '@/utils/request'
import qs from 'qs'

//领取分配
export function allot(data) {
    return request({
        url: '/crm/chance/allot?'  +  qs.stringify(data,{indices:false}),
        method: 'get',
    })
}
// 退回
export function back(data) {
    return request({
        url: '/crm/chance/back?id='+ data,
        method: 'get',
    })
}
// 批量退回
export function backs(data) {
    return request({
        url: '/crm/chance/backBatch',
        method: 'post',
        data
    })
}
//转化
export function change(data) {
    return request({
        url: '/crm/chance/change?id='+data,
        method: 'get',
    })
}
//批量转化
export function changes(data) {
    return request({
        url: '/crm/chance/changeBatch',
        method: 'post',
        data
    })
}
//根据id查询
export function inquireid(data) {
    return request({
        url: '/crm/chance/get?id='+data,
        method: 'get', 
    })
}
//查询
export function query(data) {
    return request({
        url: '/crm/chance/query?' +  qs.stringify(data,{indices:false}),
        method: 'get', 
    })
}
//保存更新
export function save(data) {
    return request({
        url: '/crm/chance/save',
        method: 'post',
        data 
    })
}
//查询列配置
export function getconfig() {
    return request({
        url: '/crm/chance/table',
        method: 'get',
    })
}
export function getuser() {
    return request({
        url: '/acl/combo/salesman',
        method: 'get',
    })
}
//部门
export function getDept() {
    return request({
        url: '/acl/combo/dept',
        method: 'get',
    })
}
//客户级别
export function customerLv() {
    return request({
        url: '/acl/combo/customerLv',
        method: 'get',
    })
}
//商机池查询
export function chancePoolget() {
    return request({
        url: '/crm/chancePool/query',
        method: 'get',
    })
}
//商机池保存更新
export function poolsave(data) {
    return request({
        url: '/crm/chancePool/save',
        method: 'post',
        data
    })
}
//根据id查询
export function poolgetid(data) {
    return request({
        url: '/crm/chancePool/get?id='+ data,
        method: 'get',
    })
}
//删除
export function pooldel(id) {
    return request({
        url: '/crm/chancePool/delete?id='+id,
        method: 'get',
    })
}
//公海池
export function chancePoolDowndata() {
    return request({
        url: '/acl/combo/chancePool' ,
        method: 'get',
    })
}
//客户行业
export function trade() {
    return request({
        url: '/acl/combo/trade' ,
        method: 'get',
    })
}
//查询公海
export function queryPool(data) {
    return request({
        url: '/crm/chance/queryPool?' +  qs.stringify(data,{indices:false}),
        method: 'get',
    })
}
//省市区
export function city(id) {
    if(!id){
        return request({
            url: '/acl/combo/provinceCityRegion' ,
            method: 'get',
        })
    }else{
        return request({
            url: '/acl/combo/provinceCityRegion?id='+id ,
            method: 'get',
        })
    }
  
}

//客户
export function customer(data) {
    return request({
        url: '/acl/combo/customer?id='+data ,
        method: 'get',
    })
}

//公海删除
export function seaDel(data) {
    return request({
        url: '/crm/chance/delete?id='+data ,
        method: 'get',
    })
}
//客户来源
export function clueSource(data) {
    return request({
        url: '/acl/combo/clueSource',
        method: 'get',
    })
}

//查询商机跟进
export function getFollow(id) {
    return request({
        url: `/crm/follow/get?id=${id}`,
        method: 'get',
    })
}

//保存商机跟进
export function saveFollow(data) {
    return request({
        url: `/crm/follow/save`,
        method: 'post',
        data
    })
}

//获取跟进形式字典
export function getFollowShape() {
    return request({
        url: `/acl/combo/form`,
        method: 'get'
    })
}


//查询案情报告
export function getReport(id) {
    return request({
        url: `/crm/case-report/get?id=${id}`,
        method: 'get',
    })
}

//保存商机跟进
export function saveReport(data) {
    return request({
        url: `/crm/case-report/save`,
        method: 'post',
        data
    })
}

//获取商机类型字典
export function getChanceType() {
    return request({
        url: `/acl/combo/chanceType`,
        method: 'get'
    })
}
