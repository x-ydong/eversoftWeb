import request from '@/utils/request'
import qs from "qs"
export function add(data) {
    return request({
        url: '/mes/work-load/save',
        method: 'post',
        data
    })
}
//作废
export function del(id) {
    return request({
        url: `/mes/work-load/delete?id=${id}`,
        method: 'post',
    })
}

export function edit(data) {
    return request({
        url: '/mes/work-load/save',
        method: 'post',
        data
    })
}

export function review(id) {
    return request({
        url: `/mes/work-load/review?id=${id}`,
        method: 'post'
    })
}

export function unreview(id) {
    return request({
        url: `/mes/work-load/unreview?id=${id}`,
        method: 'post'
    })
}

// 编辑列
export function tableColumn() {
    return request({
        url: `/mes/work-load/table`,
        method: 'get'
    })
}


export function getStates() {
    return request({
        url: `/mes/work-load/states`,
        method: 'get'
    })
}

export function queryOne(id) {
    return request({
        url: `/mes/work-load/queryOne?id=${id}`,
        method: 'get'
    })
}

export function getTableColumnImport() {
    return request({
        url: ``,
        method: 'get'
    })
}


export default { add, del, edit, review, unreview, tableColumn, getStates, queryOne, getTableColumnImport }