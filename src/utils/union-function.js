/**
 * 装损数计算
 * @export
 * @param {*} part
 * @param {*} form 表单
 * @return {*}
 */
export function unionLoseCalculation(part, form) {
  let afterLose = 0
  // 印后损耗--累加
  if (part.afterDtos && part.afterDtos.length > 0) {
    part.afterDtos.forEach(item => {
      afterLose += parseInt(item.loss || 0)
    })
  }
  // 结果向上取整
  const rst = Math.ceil(afterLose)
  return rst
}
