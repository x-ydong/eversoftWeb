import request from '@/utils/request'
import qs from 'qs'
// 获取补纸表格列配置
export function paperTableColumn() {
  return request({
    url: '/mes/job-append/paper/detailTable',
    method: 'get'
  })
}

// 获取补版表格列配置
export function plateTableColumn() {
  return request({
    url: '/mes/job-append/plate/detailTable',
    method: 'get'
  })
}

//   创建补纸单
export function createPaper(task) {
  return request({
    url: '/mes/job-append/paper/create?partId=' + task.partId + '&planId=' + task.id + '&groupEnum=' + task.groupEnum,
    method: 'get'
  })
}

//   创建补版单
export function createPlate(task) {
  return request({
    url: '/mes/job-append/plate/create?partId=' + task.partId + '&planId=' + task.id + '&groupEnum=' + task.groupEnum,
    method: 'get'
  })
}

//   生成补纸单
export function producePaper(data) {
  return request({
    url: '/mes/job-append/paper/save',
    method: 'post',
    data
  })
}

//   审核补纸单
export function reviewPaper(data) {
  return request({
    url: '/mes/job-append/paper/review',
    method: 'post',
    data
  })
}
//   反审核补纸单
export function unReviewPaper(id) {
  return request({
    url: `/mes/job-append/paper/unreview?id=${id}`,
    method: 'get'
  })
}

//  驳回补纸单
export function refusePaper(params) {
  return request({
    url: '/mes/job-append/paper/reject' + '?' + qs.stringify(params, { indices: false }),
    method: 'get'

  })
}

//   生成补版单
export function producePlate(data) {
  return request({
    url: '/mes/job-append/plate/save',
    method: 'post',
    data
  })
}

//   审核补版单
export function reviewPlate(data) {
  return request({
    url: '/mes/job-append/plate/review',
    method: 'post',
    data
  })
}
//   反审核补版单
export function unReviewPlate(id) {
  return request({
    url: `/mes/job-append/plate/unreview?id=${id}`,
    method: 'get'
  })
}
//   驳回补版单
export function refusePlate(params) {
  return request({
    url: '/mes/job-append/plate/reject' + '?' + qs.stringify(params, { indices: false }),
    method: 'get'
  })
}

//   专色+普色
export function queryColor() {
  return request({
    url: '/base/dict/colorAll',
    method: 'get'
  })
}

//   责任划分
export function queryDuty() {
  return request({
    url: '/base/enum/duty',
    method: 'get'
  })
}

//   获取补纸任务去向
export function queryPaper() {
  return request({
    url: '/mes/job-append/paper/task',
    method: 'get'
  })
}

// 分页查询数据列表
export function queryTableData(params) {
  return request({
    url: '/mes/job-append/query/paperPlate' + '?' + qs.stringify(params, { indices: false }),
    method: 'get'
  })
}

// 表格显示列
export function queryTableColumn() {
  return request({
    url: '/mes/job-append/paperPlate/table',
    methods: 'get'
  })
}

// 查询状态
export function queryState() {
  return request({
    url: '/mes/job-append/states',
    methods: 'get'
  })
}

// 根据id查询补纸详情
export function queryPerDetailById(id) {
  return request({
    url: '/mes/job-append/paper/getById?id=' + id,
    methods: 'get'
  })
}

// 根据id查询补版详情
export function queryPleDetailById(id) {
  return request({
    url: '/mes/job-append/plate/getById?id=' + id,
    methods: 'get'
  })
}

// 根据id查询补版详情
export function getWorkPaper() {
  return request({
    url: '/mes/work/getWorkPaper',
    methods: 'get'
  })
}

// 根据id查询补版详情
export function getWorkPlate() {
  return request({
    url: '/mes/work/getWorkPlate',
    methods: 'get'
  })
}

// 获取模块接口
export function getApis(model) {
  return request({
    url: `/edi/apis?module=${model}`,
    method: 'get'
  })
}

export default {
  queryPerDetailById,
  queryPleDetailById,
  queryTableData,
  queryTableColumn,
  queryState,
  reviewPaper,
  refusePaper,
  reviewPlate,
  refusePlate,
  unReviewPaper,

  queryPaper,
  paperTableColumn,
  plateTableColumn,
  createPlate,
  createPaper,
  producePaper,
  producePlate,
  queryColor,
  queryDuty,
  getWorkPlate,
  getWorkPaper,
  unReviewPlate,

  getApis

}
