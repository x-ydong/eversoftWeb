import request from '@/utils/request'
import qs from 'qs'

export function add(data) {
	return request({
		url: '/mes/qc/save',
		method: 'post',
		data
	})
}

export function del(ids) {
	return request({
		url: `mes/qc/sheet?id=${ids[0]}`,
		method: 'delete',
		
	})
}

export function edit(data) {
	return request({
		url: '/mes/qc/review',
		method: 'put',
		data
	})
}

// 获取列配置
export const tableColumn = () => {
	return request({
		url: '/mes/qc/table',
		method: 'get'
	})
}

// 单张质检单列配置
export const getEditCulomn =() => {
	return request({
	  url:'/mes/qc/table/edit',
	  method:'get'
	})
  }

// 获取检验类别
export const getQcType = () => {
	return request({
		url: '/mes/qc/types',
		method: 'get'
	})
}
// 分类查询质检结果
export const getQcResult = () => {
	return request({
		url: '/mes/qc/results',
		method: 'get'
	})
}
// 获取任务条数
export const getTaskNum = () => {
	return request({
		url: '/mes/qc/count',
		method: 'get'
	})
}

// 单据状态
export const getQcState = () => {
	return request({
		url: '/mes/qc/states',
		method: 'get'
	})
}

// 质检来源
export const getQcSources = () => {
	return request({
		url: '/mes/qc/sources',
		method: 'get'
	})
}

// 质检项目
export const getQcProjects = () => {
	return request({
		url: '/mes/qc/projects',
		method: 'get'
	})
}

// 质检工序
export const getQcProcess = () => {
	return request({
		url: '/mes/qc/process',
		method: 'get'
	})
}

// 检验标准
export const getQcStandards = () => {
	return request({
		url: '/mes/qc/standards',
		method: 'get'
	})
}

// 检验方式
export const getQcMethods = () => {
	return request({
		url: '/mes/qc/methods',
		method: 'get'
	})
}

// 质检保存
export const qcSave = data => {
	return request({
		url: `mes/qc/save`,
		method: 'post',
		data
	})
}

// 审核
export const qcReview = id => {
	return request({
		url: `mes/qc/review?id=${id}`,
		method: 'put',
	})
}

//反审核
export const unReview = id => {
	return request({
		url: `mes/qc/unReview?id=${id}`,
		method: 'put',
	})
}

// 完成质检单
export const qcFinish = id => {
	return request({
		url: `mes/qc/finish?id=${id}`,
		method: 'put',
	})
}
// 查询质检人
export const qcOperating = () => {
	return request({
		url: '/mes/qc/peoples',
		method: 'get'
	})
}

// 质检任务开单
export const getQcSheets = taskId => {
	return request({
		url: `mes/qc/sheet?taskId=${taskId}`,
		method: 'put'
	})
}

// 获取单张质检单
export const getSingleQc = (id) => {
	return request({
		url:`mes/qc?id=${id}`,
		method:'get'
	})
}

export default { add, edit, del}
