import request from '@/utils/request'

export function add(data) {
    return request({
        url: '/erp/location',
        method: 'post',
        data
    })
}

export function del(ids) {
    return request({
        url: '/erp/location',
        method: 'delete',
        data: ids
    })
}

export function edit(data) {
    return request({
        url: '/erp/location',
        method: 'put',
        data
    })
}

// 获取列配置
export function tableColumn() {
    return request({
        url: '/erp/location/table',
        method: 'get'
    })
}

// 获取库位详情
export function getLocationInfo(id) {
    return request({
        url: `/erp/location/${id}`,
        method: 'get'
    })
}
export default { add, edit, del, tableColumn, getLocationInfo }
