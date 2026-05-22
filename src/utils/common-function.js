export function pzNumCalc(openNum, plateData, form,businessType) {
  console.log(openNum, plateData, form, 'openNum, plateData')
  let res = 0
  if (businessType === 'BOOK') {
    if (form.pasteupType === "SINGLE") {
      // 拼版策略为单面印刷：印张数=(页数*部件张数)/(拼版数*联拼数)/1
      res = (form.prepressDtos[0].pageNumber * form.zhang) / (form.prepressDtos[0].spellNumber * form.prepressDtos[0].comboNumber) / 1
    }
    if (form.pasteupType === "DOUBLE" || form.pasteupType === "LR_TURN" || form.pasteupType === "UD_TURN") {
      // 拼版策略为'正反套印、左右自翻和天地自翻： 印张数=(页数*部件张数)/(拼版数*联拼数)/2
      res = (form.prepressDtos[0].pageNumber * form.zhang) / (form.prepressDtos[0].spellNumber * form.prepressDtos[0].comboNumber) / 2
    }
  } else {
    // 拼版策略  非书刊：印张数=(页数*部件张数)/(拼版数*联拼数)/开数
    res = (plateData.pageNumber * form.zhang) / (plateData.comboNumber * plateData.spellNumber) / openNum
  }
  return excuteResult(res)
}
export function combinePzNumCalc(openNum, plateData, form,businessType) {
  let res = 0
  if (businessType === 'BOOK') {
    if (form.pasteupType === "SINGLE") {
      // 拼版策略为单面印刷：印张数=页数/(拼版数*联拼数)/1
      res = form.prepressDtos[0].pageNumber / (form.prepressDtos[0].spellNumber * form.prepressDtos[0].comboNumber) / 1
    }
    if (form.pasteupType === "DOUBLE" || form.pasteupType === "LR_TURN" || form.pasteupType === "UD_TURN") {
      // 拼版策略为'正反套印、左右自翻和天地自翻： 印张数=页数/(拼版数*联拼数)/2
      res = form.prepressDtos[0].pageNumber / (form.prepressDtos[0].spellNumber * form.prepressDtos[0].comboNumber) / 2
    }
  } else {
    // 拼版策略  非书刊：印张数=页数/(拼版数*联拼数)/开数
    res = plateData.pageNumbe / (plateData.comboNumber * plateData.spellNumber) / openNum
  }
  return excuteResult(res)
}

/**
 * 拆分枚举
 * 返回数组
 * @export
 * @param {*} data
 * @return {*}
 */
export function EnumToArray(data) {
  const e = data
  const list = []
  for (const key in e) {
    const obj = {}
    obj.value = key
    obj.label = e[key]
    list.push(obj)
  }
  return list
}

/**
 * 通用处理结果为NaN和Infinity时结果为0
 * @export
 * @param {*} res
 * @return {*}
 */
export function excuteResult(res) {
  const rst = isNaN(res)
  if (rst || res === Infinity) {
    res = 0
  }
  return res
}

/**
 * 套数计算-setNumber
 * @export
 * @param {*} row
 * @return {*}
 */
export function setCalculation(row) {
  row.setNumber = row.pageNumber / row.spellNumber
  // 处理无限大和非数字
  const rst = isNaN(row.setNumber)
  if (rst || row.setNumber === Infinity) {
    row.setNumber = 0
  }
  row.setNumber = Math.ceil(row.setNumber) // 向上取整
  return row
}

/**
 * 非包装工单正数计算
 * @export
 * @param {*} part 部件
 * @param {*} pageNum 张数
 * @return {*}
 */
export function posNumCalculation(part, pageNum) {
  part.znumber = (part.productNumber * pageNum) / part.partOpen
  // 处理无限大和非数字
  const rst = isNaN(part.znumber)
  if (rst || part.znumber === Infinity) {
    part.znumber = 0
  }
  part.znumber = Math.ceil(part.znumber) // 向上取整
  return part
}

/**
 * 包装工单正数计算
 * @export
 * @param {*} part 部件
 * @return {*}
 */
export function packPosNumCalculation(part) {
  const data = part.prepressDtos.find(item => {
    return item.isDefault === true
  })
  console.log('part.prepressDtos', data, part.openNumber)
  part.znumber = (part.productNumber || 0) / (data.comboNumber || 0) / (part.openNumber || 0)
  // 处理无限大和非数字
  const rst = isNaN(part.znumber)
  if (rst || part.znumber === Infinity) {
    part.znumber = 0
  }
  part.znumber = Math.ceil(part.znumber) // 向上取整
  return part
}

/**
 * 版数计算
 * @export
 * @param {*} part
 * @return {*}
 */
export function formingNumberCalculation(part) {
  part.postNum === 0  ? part.postNum = 1 : '';
  Object.is(part.postNum, NaN) ? part.postNum = 1 : '';
  let num = 0
  if (part.printDtos) {
    part.printDtos.forEach(item => {
      if (part.pasteupType === 'DOUBLE') {
        num +=
          (item.backC && item.backC.length > 0 ? item.backC.length : 0) +
          (item.backSc && item.backSc.length > 0 ? item.backSc.length : 0) +
          (item.frontC && item.frontC.length > 0 ? item.frontC.length : 0) +
          (item.frontSc && item.frontSc.length > 0 ? item.frontSc.length : 0)
      }
      /*  else if (part.pasteupType === 'LR_TURN' || part.pasteupType === 'UD_TURN') {
         num +=
           (item.frontC && item.frontC.length > 0 ? item.frontC.length : 0) +
           (item.frontSc && item.frontSc.length > 0 ? item.frontSc.length : 0)
       } */
      else {
        const clength = item.frontC && item.frontC.length > 0 ? item.frontC.length : 0
        const sclength = item.frontSc && item.frontSc.length > 0 ? item.frontSc.length : 0
        num += clength + sclength
      }
    })
  }
  return num * part.postNum
}

/**
 * 装损数计算
 * @export
 * @param {*} part  当前部件
 * @param {*} form 表单
 * @return {*}
 */
export function loseCalculation(part, form) {
  let afterLose = 0
  // 印后损耗--累加
  if (part.afterDtos && part.afterDtos.length > 0) {
    part.afterDtos.forEach(item => {
      afterLose += parseInt(item.loss || 0)
    })
  }

  let formingLose = 0
  // 成型总损耗计算：各工艺成型损耗/生产数量*正数*开数
  if (form.formings && form.formings.length > 0) {
    form.formings.forEach(item => {
      let lose = 0
      lose =
        (parseInt(item.loss || 0) / parseInt(form.prodNumber)) * parseInt(part.znumber) * parseInt(part.openNumber)
      formingLose += excuteResult(lose)
    })
  }
  // 结果向上取整
  const rst = Math.ceil(afterLose + formingLose)
  return rst
}

/**
 * 总申放计算
 * @export
 * @param {*} part
 * @return {*}
 */
export function lostNumberCalculation(part) {
  // 印损总和
  let printLoss = 0
  if (part.printDtos) {
    part.printDtos.forEach(item => {
      printLoss += parseInt(item.printLoss) || 0
    })
  }
  // 装损--取第一行数值即可
  let postprintLoss = 0
  if (part.printDtos && part.printDtos.length > 0) {
    postprintLoss = excuteResult(part.printDtos[0].postprintLoss)
  }
  //  贴数
  const postNum = part.postNum ? parseInt(part.postNum) : 1
  // 小料开数
  const openNum = part.openNumber ? parseInt(part.openNumber) : 0
  // 结果计算
  let rst = 0
  if (!openNum || !(openNum * postNum + postprintLoss)) {
    return rst
  } else {
    rst = (printLoss / openNum) * postNum + postprintLoss / openNum
    rst = Math.ceil(excuteResult(rst))
    return rst
  }
}

/**
 * 领料合计计算
 * @export
 * @param {*} part
 */
export function materialNumberCalculation(part) {
  const materialNumber =
    parseInt(part.lostNumber || 0) + parseInt(part.znumber || 0)
  return materialNumber
}

/**
 * 上机小料数计算
 * @export
 * @param {*} part
 */
export function printNumberCalculation(part) {
  console.log('领料合计:', part.materialNumber);
  console.log('开数:', part.openNumber);
  let printNumber
  if (
    part.prepressDtos &&
    part.prepressDtos.length > 0
  ) {
    printNumber = parseInt(part.materialNumber || 0) * parseInt(part.openNumber || 0)
  }
  return printNumber
}

/**
 * 第一道印刷工艺下机小料数计算 (((正数 * 开数) + 装损 ) / 印次) + 印损 目前作废
 * @export
 * @param {*} part
 */
export function machFinishNumberCalculation(part, bsType) {
  let rst = 0
  let postprintLoss = 0
  if (part.printDtos && part.printDtos.length > 0) {
    postprintLoss = excuteResult(part.printDtos[0].postprintLoss)
  }
  bsType === 'PACKING' ? part.postNum = 1 : ''
  rst = ((parseInt(part.znumber || 0) * parseInt(part.openNumber || 0) + postprintLoss) / parseInt(part.postNum || 1)) + parseInt(part.printDtos[0].printLoss)
  rst = Math.ceil(excuteResult(rst))
  return rst
}

/**
 * 第一道印后任务数计算
 * @modify 11.23 印后第一道任务数 = 印刷最后一道的下机小料数*帖数
 * @export
 * @param {*} part
 */
export function firstAfterWorkNumCalculation(part) {
  let rst = 0
  if (part.printDtos) {
    rst =
      parseInt(part.postNum || 1) *
      parseInt(
        excuteResult(part.printDtos && part.printDtos.length > 0 ? part.printDtos[part.printDtos.length - 1].machFinishNumber : 0)
      )
  }
  return rst
}

/**
 * 成型任务数计算
 * @export
 * @param {*} form
 */
export function formaingWorkNumCalculation(form) {
  let num = 0
  let lose = 0
  if (form.formings && form.formings.length > 0) {
    form.formings.forEach(item => {
      lose += parseInt(item.loss || 0)
    })
  }
  num = parseInt(form.prodNumber || 0) + lose
  return num
}
