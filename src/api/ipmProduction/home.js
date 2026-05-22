import request from '@/utils/request'
import qs from "qs"

//根据 工艺类型获取报工端设备
export function getGroupMachine(groupType, data) {
	let url = ''
	switch (groupType) {
		case 'PREPRESS':
			url = '/base/machine/workPre'
			break;
		case 'CUTTING':
			url = '/base/machine/workCut'
			break;
		case 'PRINT':
			url = '/base/machine/workPrint'
			break;
		case 'POSTPRINT':
			url = '/base/machine/workAfterMach'
			break;
		case 'FORMING':
			url = '/base/machine/workFormMach'
			break;
	}
	return request({
		url,
		method: 'get',
		data
	})
}
//根据 工艺类型获取操作人
export function getOperator(groupType, data) {
	let url = ''
	switch (groupType) {
		case 'PREPRESS':
			url = '/mes/plan-pre/prePeoples'
			break;
		case 'CUTTING':
			url = '/mes/plan-cut/cutPeoples'
			break;
		case 'PRINT':
			url = '/mes/plan-print/printPeoples'
			break;
		case 'POSTPRINT':
			url = '/mes/plan-after/afterPeoples'
			break;
		case 'FORMING':
			url = '/mes/plan-after/afterPeoples'
			break;
	}
	return request({
		url: `${url}?${qs.stringify(data, { indices: false })}`,
		method: 'get'
	})
}
//根据 工艺类型获取报工端任务
export function getTask(groupType, data) {
	let url = ''
	switch (groupType) {
		case 'PREPRESS':
			url = '/mes/plan-pre'
			break;
		case 'CUTTING':
			url = '/mes/plan-cut'
			break;
		case 'PRINT':
			url = '/mes/plan-print'
			break;
		case 'POSTPRINT':
			url = '/mes/plan-after'
			break;
		case 'FORMING':
			url = '/mes/plan-after'
			break;
	}
	return request({
		url: `${url}?${qs.stringify(data, { indices: false })}`,
		method: 'get'
	})
}
//查询设备下操作人工资信息
export function getPerformance(machId) {
	return request({
		url: `/base/machine/getMachFinish?machId=${machId}`,
		method: 'get'
	})
}
// 查询印机状态枚举
export function getMachineState() {
	return request({
		url: '/base/enum/machState',
		method: 'get'
	})
}
// 更改设备状态
export function changeMachineState(data, id) {
	return request({
		url: `/base/machine/machState?machId=${id}`,
		method: 'post',
		data
	})
}
//查询任务详情
export function fastDetail(id) {
	return request({
		url: `/mes/card/fastDetail?planId=${id}`,
		method: 'post'
	})
}
// 准备
export function workReady(groupType, data) {
	let url = ''
	switch (groupType) {
		case 'PREPRESS':
			url = '/mes/plan-pre/workReady'
			break;
		case 'CUTTING':
			url = '/mes/plan-cut/workReady'
			break;
		case 'PRINT':
			url = '/mes/plan-print/workReady'
			break;
		case 'POSTPRINT':
			url = '/mes/plan-after/workReady'
			break;
		case 'FORMING':
			url = '/mes/plan-after/workReady'
			break;
	}
	return request({
		url: `${url}?${qs.stringify(data, { indices: false })}`,
		method: 'post'
	})
}
//开工
export function workBegin(groupType, data) {
	let url = ''
	switch (groupType) {
		case 'PREPRESS':
			url = '/mes/plan-pre/workBegin'
			break;
		case 'CUTTING':
			url = '/mes/plan-cut/workBegin'
			break;
		case 'PRINT':
			url = '/mes/plan-print/workBegin'
			break;
		case 'POSTPRINT':
			url = '/mes/plan-after/workBegin'
			break;
		case 'FORMING':
			url = '/mes/plan-after/workBegin'
			break;
	}
	return request({
		url: `${url}?${qs.stringify(data, { indices: false })}`,
		method: 'post'
	})
}
//取消准备 取消开工
export function cancelFinish(groupType, data) {
	let url = ''
	switch (groupType) {
		case 'PREPRESS':
			url = '/mes/plan-pre/cancelFinish'
			break;
		case 'CUTTING':
			url = '/mes/plan-cut/cancelFinish'
			break;
		case 'PRINT':
			url = '/mes/plan-print/cancelFinish'
			break;
		case 'POSTPRINT':
			url = '/mes/plan-after/cancelFinish'
			break;
		case 'FORMING':
			url = '/mes/plan-after/cancelFinish'
			break;
	}
	return request({
		url: `${url}?${qs.stringify(data, { indices: false })}`,
		method: 'get'
	})
}
//完工 报工
export function workFinish(groupType, data) {
	let url = ''
	switch (groupType) {
		case 'PREPRESS':
			url = '/mes/plan-pre/workFinish'
			break;
		case 'CUTTING':
			url = '/mes/plan-cut/workFinish'
			break;
		case 'PRINT':
			url = '/mes/plan-print/workFinish'
			break;
		case 'POSTPRINT':
			url = '/mes/plan-after/workFinish'
			break;
		case 'FORMING':
			url = '/mes/plan-after/workFinish'
			break;
	}
	return request({
		url: `${url}`,
		method: 'post',
		data
	})
}

// 获取执行报工设备绑定超损不良原因下拉框
export function getMachDamage(machId) {
	return request({
		url: `/base/machine/getMachDamage?machId=${machId}`,
		method: 'get'
	})
}
//查询所用板材
export function getPlateOptions() {
	return request({
		url: '/base/material/findPlate',
		method: 'get'
	})
}
//查询工艺等级
export function getProcess(id) {
	return request({
		url: `/base/process/${id}`,
		method: 'get'
	})
}
//查询到岗人员
export function getWorkPeoples(machId) {
	return request({
		url: `/base/machine/queryWorkPeoples?machId=${machId}`,
		method: "get"
	});
}
// 查询保养任务
export function maintenanceTask(data) {
	return request({
		url: `/erp/maintenanceTask/query?${qs.stringify(data, { indices: false })}`,
		method: 'get'
	})
}

// 报工历史
export function workRecord(data) {
  return request({
    url: `/mes/work-record?${qs.stringify(data, { indices: false })}`,
    method: 'get'
  })
}
