import request from '@/utils/request'
import qs from 'qs'

export function getTableData(data) {
	return request({
		url: `/erp/qc/plan/page/selectPlan?${qs.stringify(data, { indices: false })}`,
		method: 'get'
	})
}
export function savePlan(data) {
	return request({
		url: `/erp/qc/plan/savePlan`,
		method: 'post',
		data
	})
}
export function updatePlan(data) {
	return request({
		url: `/erp/qc/plan/updatePlan`,
		method: 'post',
		data
	})
}

export function queryOne(id) {
	return request({
		url: `/erp/qc/plan/plan/${id}`,
		method: 'get'
	})
}
export default {
	getTableData,
	savePlan,
	updatePlan,
	queryOne
}
