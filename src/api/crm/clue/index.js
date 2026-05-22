import request from '@/utils/request'
import qs from 'qs'

//线索查询

//领取/分配
export function allot(data) {
    return request({
        url: '/crm/clue/allot?' +  qs.stringify(data,{indices:false}),
        method: 'get',
    })
}
//删除
export function deletes(id) {
    return request({
        url: '/crm/clue/delete?id='+id,
        method: 'get',
    })
}
//批量转化
export function changes(data) {
    return request({
        url: '/crm/clue/changeBatch',
        method: 'post',
        data
    })
}
//转化
export function change(id) {
    return request({
        url: '/crm/clue/change?id='+id,
        method: 'get',
    })
}
//批量退回
export function backs(data) {
    return request({
        url: '/crm/clue/backBatch',
        method: 'post',
        data
    })
}
//退回
export function back(id) {
    return request({
        url: '/crm/clue/back?id='+id,
        method: 'get',
    })
}
//查询 id
export function getid(id) {
    return request({
        url: '/crm/clue/get?id='+id,
        method: 'get',
    })
}
//查询
export function getdata(data) {
    return request({
        url: `/crm/activity/query?size=${data.size}&current=${data.current}`,
        method: 'get',
    })
}
//查询列配置
export function getconfig() {
    return request({
        url: '/crm/clue/table',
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
//负责人
export function getuser() {
    return request({
        url: '/acl/combo/salesman',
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
//保存更新
export function save(data) {
    return request({
        url: '/crm/clue/save',
        method: 'post',
        data
    })
}
//线索池查询
export function queryPool(data) {
    return request({
        url: '/crm/cluePool/query?' +   qs.stringify(data,{indices:false}),
        method: 'get',
    })
}
//线索查询

export function query(data) {
    return request({
        url: '/crm/clue/query?' +  qs.stringify(data,{indices:false}),
        method: 'get',
    })
}
//客户行业 
export function trade() {
    return request({
        url: '/acl/combo/trade',
        method: 'get',
    })
}
//线索池
export function cluePool(id) {
    return request({
        url: '/crm/cluePool/get?id='+id,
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
//市场活动
export function activityType() {
    return request({
        url: '/acl/combo/activityType',
        method: 'get',
    })
}
export function cluePoolDdelete(id) {
    return request({
        url: '/crm/cluePool/delete?id='+ id,
        method: 'get',
    })
}
export function cluepollDownData(id) {
    return request({
        url: '/acl/combo/cluePool',
        method: 'get',
    })
}
//线索池保存
export function saveCluePool(data) {
    return request({
        url: '/crm/cluePool/save',
        method:'post',
        data
    })
}
//线索池查询
export function querypools(data) {
    return request({
        url: '/crm/clue/queryPool?' +  qs.stringify(data,{skipNulls:true}),
        method:'get',
    })
}
//获取客户区域

export function customerRegion() {
    return request({
        url: '/acl/combo/customerRegion',
        method:'get',
    })
}
//线索来源
export function clueSource() {
    return request({
        url: '/acl/combo/clueSource',
        method:'get',
    })
}
//导入
export function impIn(data) {
    return request({
        url: '/crm/clue/importExcel',
        method:'post',
        data
    })
}
//导出
export function impEnd() {
    return request({
        url: '/crm/clue/download',
        method:'get',
        responseType: 'blob'
    })
}
export function getActiveConfig() {
    return request({
        url: '/crm/activity/table',
        method: 'get',
    })
}
export function getdataActive(data) {
    return request({
        url: '/crm/activity/query?' +  qs.stringify(data,{indices:false}),
        method: 'get',
    })
}