/**
 * Created by PanJiaChen on 16/11/18.
 */

/**
 * @param {string} path
 * @returns {Boolean}
 */
export function isExternal(path) {
	return /^(https?:|mailto:|tel:)/.test(path)
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validUsername(str) {
	const valid_map = ['admin', 'editor']
	return valid_map.indexOf(str.trim()) >= 0
}

/**
 * @param {string} url
 * @returns {Boolean}
 */
export function validURL(url) {
	const reg = /^(https?|ftp):\/\/([a-zA-Z0-9.-]+(:[a-zA-Z0-9.&%$-]+)*@)*((25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9][0-9]?)(\.(25[0-5]|2[0-4][0-9]|1[0-9]{2}|[1-9]?[0-9])){3}|([a-zA-Z0-9-]+\.)*[a-zA-Z0-9-]+\.(com|edu|gov|int|mil|net|org|biz|arpa|info|name|pro|aero|coop|museum|[a-zA-Z]{2}))(:[0-9]+)*(\/($|[a-zA-Z0-9.,?'\\+&%$#=~_-]+))*$/
	return reg.test(url)
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validLowerCase(str) {
	const reg = /^[a-z]+$/
	return reg.test(str)
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validUpperCase(str) {
	const reg = /^[A-Z]+$/
	return reg.test(str)
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validAlphabets(str) {
	const reg = /^[A-Za-z]+$/
	return reg.test(str)
}

/**
 * @param {string} email
 * @returns {Boolean}
 */
export function validEmail(email) {
	const reg = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
	return reg.test(email)
}

export function isvalidPhone(phone) {
	const reg = /^1[3|4|5|7|8][0-9]\d{8}$/
	return reg.test(phone)
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function isString(str) {
	if (typeof str === 'string' || str instanceof String) {
		return true
	}
	return false
}

/**
 * @param {Array} arg
 * @returns {Boolean}
 */
export function isArray(arg) {
	if (typeof Array.isArray === 'undefined') {
		return Object.prototype.toString.call(arg) === '[object Array]'
	}
	return Array.isArray(arg)
}

/**
 * 是否合法IP地址
 * @param rule
 * @param value
 * @param callback
 */
export function validateIP(rule, value, callback) {
	if (value === '' || value === undefined || value == null) {
		callback()
	} else {
		const reg = /^(\d{1,2}|1\d\d|2[0-4]\d|25[0-5])\.(\d{1,2}|1\d\d|2[0-4]\d|25[0-5])\.(\d{1,2}|1\d\d|2[0-4]\d|25[0-5])\.(\d{1,2}|1\d\d|2[0-4]\d|25[0-5])$/
		if (!reg.test(value) && value !== '') {
			callback(new Error('请输入正确的IP地址'))
		} else {
			callback()
		}
	}
}

/* 是否手机号码或者固话*/
export function validatePhoneTwo(rule, value, callback) {
	const reg = /^(\(\d{3,4}\)|\d{3,4}-|\s)?\d{7,14}$/
	if (value === '' || value === undefined || value == null) {
		callback(new Error('电话不能为空'))
	} else {
		if (!reg.test(value) && value !== '') {
			callback(new Error('请输入正确的电话号码或者固话号码'))
		} else {
			callback()
		}
	}
}

/* 是否固话*/
export function validateTelephone(rule, value, callback) {
	const reg = /0\d{2}-\d{7,8}/
	if (value === '' || value === undefined || value == null) {
		callback()
	} else {
		if (!reg.test(value) && value !== '') {
			callback(new Error('请输入正确的固话（格式：区号+号码,如010-1234567）'))
		} else {
			callback()
		}
	}
}

/* 是否手机号码*/
export function validatePhone(rule, value, callback) {
	const reg = /^[1][3,4,5,7,8,9][0-9]{9}$/
	if (value === '' || value === undefined || value == null) {
		callback()
	} else {
		if (!reg.test(value) && value !== '') {
			callback(new Error('请输入正确的电话号码'))
		} else {
			callback()
		}
	}
}

/* 是否身份证号码*/
export function validateIdNo(rule, value, callback) {
	const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
	if (value === '' || value === undefined || value == null) {
		callback()
	} else {
		if (!reg.test(value) && value !== '') {
			callback(new Error('请输入正确的身份证号码'))
		} else {
			callback()
		}
	}
}

// 姓名校验
export function validateName(rule, value, callback) {
	// const reg = /^[a-zA-Z\u4e00-\u9fa5]+$/
	const reg = /(^[\u4e00-\u9fa5]{2,4}$)|(^[a-zA-Z]+$)/
	if (value === '' || value === undefined || value == null) {
		callback(new Error('姓名不能为空'))
	} else {
		if (!reg.test(value)) {
			callback(new Error('姓名格式不正确'))
		} else {
			callback()
		}
	}
}

// 地址校验
export function validateAddr(rule, value, callback) {
	const reg = /(^[\u4e00-\u9fa5]{2,4}$)|(^[a-zA-Z]+$)/
	if (value === '' || value === undefined || value == null) {
		callback(new Error('地址不能为空'))
	} else {
		callback()
	}
}
// 金额保留两位
export function validateAmount(rule, value, callback) {
	const reg = /^(\d|([1-9]\d+))(\.\d{1,2})?$/

	if (
		value === '' ||
		value === undefined ||
		value == null ||
		Number(value) === 0
	) {
		callback(new Error('金额不能为空'))
	} else {
		if (!reg.test(value)) {
			callback(new Error('金额格式不对'))
		} else {
			callback()
		}
	}
}
// 单价保留两位
export function validatePrice(rule, value, callback) {
	const reg = /^(\d|([1-9]\d+))(\.\d{1,2})?$/

	if (
		value === '' ||
		value === undefined ||
		value == null ||
		Number(value) === 0
	) {
		callback(new Error('单价不能为空'))
	} else {
		if (!reg.test(value)) {
			callback(new Error('单价格式不对'))
		} else {
			callback()
		}
	}
}
// 数量保留两位
export function validateNumber(rule, value, callback) {
	const reg = /^(\d|([1-9]\d+))(\.\d{1,2})?$/
	if (
		value === '' ||
		value === undefined ||
		value == null ||
		Number(value) === 0
	) {
		callback(new Error('数量不能为空'))
	} else {
		if (!reg.test(value)) {
			callback(new Error('数量格式不对'))
		} else {
			callback()
		}
	}
}

export function validateWorkCode(rule, value, callback) {
	if (value === '' || value === undefined || value === null) {
		callback(new Error('工单号不能为空'))
	} else {
		callback()
	}
}

/**
 * 校验表格中必填项，将必填项以消息提示的方式展示
 * @param {*} validateObj  未通过的字段对象
 * @param {*} layoutDetailsDtos 布局集合
 * @returns string/boolean
 */
export function validateTable(validateObj, layoutDetailsDtos) {
	if (!layoutDetailsDtos.length || !validateObj) return false
	for (const key in validateObj) {
		const [content, index, fieldName] = key.split('.')
		const res = layoutDetailsDtos.filter(item => item.fieldName === fieldName && item.validateRules.length)
		if (res.length) {
			return `第${index * 1 + 1}行的${res[0].label}未填写`
		}
	}
	return false
}