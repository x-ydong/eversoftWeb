/*
 * headers：对照表
 */
export const formatJson = (headers, rows) => {
  return rows.map((item) => {
    return Object.keys(headers).map((key) => {
      return item[headers[key]]
    })
  })
}

/**
 * 交互对象的key val
 */
export const keyValueChange = (obj) => {
  const newObj = {
    ...obj
  }
  for (const key in newObj) {
    const val = newObj[key]
    newObj[val] = key
    delete newObj[key]
  }
  return newObj
}

export function downloadFile(obj, name, suffix) {
  const url = window.URL.createObjectURL(new Blob([obj]), {
    type: 'application/json'
  })
  const link = document.createElement('a')
  link.style.display = 'none'
  link.href = url
  const fileName = name + parseTime(new Date(), '{y}-{m}') + '.' + suffix
  link.setAttribute('download', fileName)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * Parse the time to string
 * @param {(Object|string|number)} time
 * @param {string} cFormat
 * @returns {string}
 */
export function parseTime(time, cFormat) {
  if (arguments.length === 0) {
    return null
  }
  const format = cFormat || '{y}-{m}-{d} {h}:{i}:{s}'
  let date
  if (typeof time === 'undefined' || time === null || time === 'null') {
    return ''
  } else if (typeof time === 'object') {
    date = time
  } else {
    if ((typeof time === 'string') && (/^[0-9]+$/.test(time))) {
      time = parseInt(time)
    }
    if ((typeof time === 'number') && (time.toString().length === 10)) {
      time = time * 1000
    }
    date = new Date(time)
  }
  const formatObj = {
    y: date.getFullYear(),
    m: date.getMonth() + 1,
    d: date.getDate(),
    h: date.getHours(),
    i: date.getMinutes(),
    s: date.getSeconds(),
    a: date.getDay()
  }
  const time_str = format.replace(/{(y|m|d|h|i|s|a)+}/g, (result, key) => {
    let value = formatObj[key]
    // Note: getDay() returns 0 on Sunday
    if (key === 'a') { return ['日', '一', '二', '三', '四', '五', '六'][value] }
    if (result.length > 0 && value < 10) {
      value = '0' + value
    }
    return value || 0
  })
  return time_str
}

// 直接使用 [item.title || item.label]
export  function layoutToExcelHeader(layout){
  const obj = {}
  layout.forEach(item => {
    for (const key in item) { 
      if(key === 'field' || key === 'fieldName'){
        obj[item.title || item.label] = item[key]
      }
    }
  })
  return obj
}

// 备选 [item.label]
export  function layoutDtosToExcelHeader(layout){
  const obj = {}
  layout.forEach(item => {
    for (const key in item) { 
      if(key === 'fieldName' || key === 'field'){
        obj[item.label] = item[key]
      }
    }
  })
  return obj
}