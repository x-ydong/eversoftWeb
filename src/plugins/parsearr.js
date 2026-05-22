/**
 * 对象转数组
 * 返回数组
 * @param {Object} data
 * @return {Array}
 */

export const parseArr = (data) => {
  const arr = []
  Object.keys(data).forEach(item => {
    const obj = {
      value: item,
      label: data[item]
    }
    arr.push(obj)
  })
  return arr
}
/**
 * 合格率保留两位
 * @param {Number} val
 * @return {Number}
 */
export const rateFilter = (val) => {
  console.log(val)
  if (val) {
    return (val * 100).toFixed(2)
  } else {
    return 0
  }
}

export default {
  parseArr
}
