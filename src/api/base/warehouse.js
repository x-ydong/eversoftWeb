import request from '@/utils/request'

export function add(data) {
    return request({
        url: '/erp/warehouse',
        method: 'post',
        data
    })
}

export function del(ids) {
    return request({
        url: '/erp/warehouse',
        method: 'delete',
        data: ids
    })
}

export function edit(data) {
    return request({
        url: '/erp/warehouse',
        method: 'put',
        data
    })
}

// 获取列配置
export function tableColumn() {
    return request({
        url: '/erp/warehouse/table',
        method: 'get'
    })
}

// 获取刀模详情
export function getWarehouseInfo(id) {
    return request({
        url: `/erp/warehouse/${id}`,
        method: 'get'
    })
}
export default { add, edit, del, tableColumn, getWarehouseInfo }
