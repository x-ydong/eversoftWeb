import request from '@/utils/request'

// 新增
export function add(data) {
  return request({
    url: '/acl/dept',
    method: 'post',
    data
  })
}

// 删除
export function del(ids) {
  return request({
    url: `mes/out/task?id=${ids[0]}`,
    method: 'delete'

  })
}

// 编辑
export function edit(data) {
  return request({
    url: '/acl/dept',
    method: 'put',
    data
  })
}
// 获取所有工艺
export const getProcessType = () => {
  return request({
    url: `/base/process-type/enabledType`,
    method: 'get'
  })
}
// 获取所有子工艺
export const getProcessSon = id => {
  return request({
    url: `/base/process/children?processTypeId=${id}`,
    method: 'get'
  })
}

// 任务转明细
export const taskToDetail = (data) => {
  return request({
    url: `mes/out/taskToDetail`,
    method: 'post',
    data
  })
}

// 获取所有交货方式
export const getDeliverTypes = () => {
  return request({
    url: `/mes/out/deliverTypes`,
    method: 'get'
  })
}

// 获取外协单位
export const getOutCompany = (enabled) => {
  return request({
    url: `/base/outsourcer?enabled=${enabled}`,
    method: 'get'
  })
}

// 保存
export const outSave = (data) => {
  return request({
    url: `mes/out/out`,
    method: 'post',
    data
  })
}
// 保存
export const outCheckPrice = (data) => {
  return request({
    url: `/mes/out/checkPrice`,
    method: 'post',
    data
  })
}

// 审核
export const outReview = (id) => {
  return request({
    url: `mes/out/review?id=${id}`,
    method: 'put'
  })
}

// 反审核
export const outUnReview = (id) => {
  return request({
    url: `mes/out/unReview?id=${id}`,
    method: 'put'
  })
}

// 终止外协单
export const outFinish = (id) => {
  return request({
    url: `mes/out/finish?id=${id}`,
    method: 'put'
  })
}

// 工单工艺转详情
export const workProcessToDetail = (data) => {
  return request({
    url: `mes/out/workProcessToDetail`,
    method: 'post',
    data
  })
}

// 获取所有交货方式
export const outExamine = (id) => {
  return request({
    url: `/mes/out/approve?id=${id}`,
    method: 'put'
  })
}

// 获取所有交货方式
export const outListColumn = () => {
  return request({
    url: `/mes/out/taskTable`,
    method: 'get'
  })
}

export default { add, edit, del, outListColumn }
