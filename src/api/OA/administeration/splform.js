import request from '@/utils/request'
import qs from 'qs'

// 审批流保存
export function add(data) {
    return request({
        url: '/base/workflow',
        method: 'post',
        data
    })
}
// 审批流查看
export function getflowType(flowType) {
    return request({
        url: `/base/workflow?${qs.stringify(flowType, { indices: false })}`,
        method: 'get',
    })
}
