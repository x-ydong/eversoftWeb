
import store from '@/store'
import request from '@/utils/request'

/**
 * 时间转换为yyyy-MM-dd hh:mm:ss
*/
export const formatDatetime = (time) => {
  let datetime = ''
  const year = time.getFullYear()
  const date = time.getDate()
  const month = time.getMonth() + 1
  const hour = time.getHours()
  const min = time.getMinutes()
  const seconds = time.getSeconds()
  datetime = year + '-' + month + '-' + date + ' ' + hour + ':' + min + ':' + seconds
  return datetime
}

// 根据id获取配置数据
export const findConfig = (id) => {
  let config = {}
  const layoutStr = sessionStorage.getItem('LAYOUT_DATA')
  const configuration = layoutStr ? JSON.parse(layoutStr) : []
  configuration.map((item) => {
    if (item.id == id) {
      config = item
      return item
    }
  })
  formatRules(config.layoutDetailsDtos)
  return config
}

// 根据businessType获取配置数据
export const findConfigAccordingBusinessType = (businessType = '') => {
  let config = {}
  const layoutStr = sessionStorage.getItem('LAYOUT_DATA')
  const configuration = layoutStr ? JSON.parse(layoutStr) : []
  configuration.map((item) => {
    if (item.businessType == businessType) {
      config = item
      return item
    }
  })
  formatRules(config.layoutDetailsDtos)
  return config
}

/**
 * 根据dataSource拿select数据
 * @param { [] }
 */
 export const getSelectData = async (data,params) => {
  for (let item of data){
    if ((item.inputType == 'select' || item.inputType == 'multi-select' || item.inputType == 'editable-select' || item.inputType == 'radio') && item.dataSource) {
      // debugger
      //console.log(Object.prototype.toString.apply(item.dataSource), item.dataSource, 3333)
      if (Object.prototype.toString.apply(item.dataSource) !== '[object String]'){
        continue;
      }
      const res = await getApiData(item.dataSource,params)
      // console.log(res)
      item.dataSource = res.data.content ? res.data.content : []
      item.dataSourceCopy = JSON.parse(JSON.stringify(item.dataSource))
    } else {
      item.dataSource = []
    }
  }
}

/**
 * 根据客户id获取地址select
 */
export const getDeliveryAddrAccordingCustomerId = async(id) => {
  const res = await getApiData('/acl/combo/deliveryAddress?id=' + id)
  return res
}

/**
 * 根据客户id获取地址select
 */
export const getDeliveryAddressKmCustomerId = async(id) => {
  const res = await getApiData('/erp/addressKm/get?id=' + id)
  return res
}

/**
 * 根据客户id获取地址select
 */
export const getLinkmanAccordingCustomerId = async(id) => {
  const res = await getApiData('/acl/combo/linkman?id=' + id)
  return res
}

/**
 * 根据api拿数据
 * @param {api}
 * @returns  []
 */
export const getApiData = (api,params) => {
  return new Promise((resolve, reject) => {
    request({
      url: api,
      method: 'get',
      params
    })
      .then((res) => {
        if (res.success) {
          resolve(res)
        }
      })
      .catch((err) => {
        reject(err)
      })
  })
}

/**
 * 人民币数字转大写
 */
export const numberToUpper = (money) => {
  var cnNums = new Array('零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖') // 汉字的数字
  var cnIntRadice = new Array('', '拾', '佰', '仟') // 基本单位
  var cnIntUnits = new Array('', '万', '亿', '兆') // 对应整数部分扩展单位
  var cnDecUnits = new Array('角', '分', '毫', '厘') // 对应小数部分单位
  var cnInteger = '整' // 整数金额时后面跟的字符
  var cnIntLast = '元' // 整型完以后的单位
  var maxNum = 999999999999999.9999 // 最大处理的数字
  var IntegerNum // 金额整数部分
  var DecimalNum // 金额小数部分
  var ChineseStr = '' // 输出的中文金额字符串
  var parts // 分离金额后用的数组，预定义
  if (money == '') {
    return ''
  }
  money = parseFloat(money)
  if (money >= maxNum) {
    alert('超出最大处理数字')
    return ''
  }
  if (money == 0) {
    ChineseStr = cnNums[0] + cnIntLast + cnInteger
    return ChineseStr
  }
  money = money.toString() // 转换为字符串
  if (money.indexOf('.') == -1) {
    IntegerNum = money
    DecimalNum = ''
  } else {
    parts = money.split('.')
    IntegerNum = parts[0]
    DecimalNum = parts[1].substr(0, 4)
  }
  if (parseInt(IntegerNum, 10) > 0) { // 获取整型部分转换
    var zeroCount = 0
    var IntLen = IntegerNum.length
    for (var i = 0; i < IntLen; i++) {
      var n = IntegerNum.substr(i, 1)
      var p = IntLen - i - 1
      var q = p / 4
      var m = p % 4
      if (n == '0') {
        zeroCount++
      } else {
        if (zeroCount > 0) {
          ChineseStr += cnNums[0]
        }
        zeroCount = 0 // 归零
        ChineseStr += cnNums[parseInt(n)] + cnIntRadice[m]
      }
      if (m == 0 && zeroCount < 4) {
        ChineseStr += cnIntUnits[q]
      }
    }
    ChineseStr += cnIntLast
    // 整型部分处理完毕
  }
  if (DecimalNum != '') { // 小数部分
    var decLen = DecimalNum.length
    for (var i = 0; i < decLen; i++) {
      var n = DecimalNum.substr(i, 1)
      if (n != '0') {
        ChineseStr += cnNums[Number(n)] + cnDecUnits[i]
      }
    }
  }
  if (ChineseStr == '') {
    ChineseStr += cnNums[0] + cnIntLast + cnInteger
  } else if (DecimalNum == '') {
    ChineseStr += cnInteger
  }
  return ChineseStr
}

/**
 * validate_rules格式化
 */
const formatRules = (arr = []) => {
  arr.map((item) => {
    item.validateRules = isJSON(item.validateRules) ? JSON.parse(item.validateRules) : item.validateRules
  })
}

/**
 * 判断是否为json对象
 */
function isJSON(str) {
  try {
    JSON.parse(str)
    return true
  } catch (e) {
    return false
  }
}

