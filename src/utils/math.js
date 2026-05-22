/**
 * 加法函数，用来得到精确的加法结果
 * @param {Object} arg1
 * @param {Object} arg2
 */
export function accAdd(arg1, arg2) {
  var r1 = deal(arg1);
  var r2 = deal(arg2);
  var m = Math.pow(10, Math.max(r1, r2))
  return ((arg1 * m + arg2 * m) / m)//.toFixed(2);
}

/**
 * 减法函数，用来得到精确的减法结果
 * @param {Object} arg1
 * @param {Object} arg2
 */
export function accSub(arg1, arg2) {
  return accAdd(arg1, -arg2);
}

/**
* 乘法函数，用来得到精确的乘法结果
* @param {Object} arg1
* @param {Object} arg2
*/
export function accMul(arg1, arg2, num) {
  var m = 0;
  m += deal(arg1);
  m += deal(arg2);
  var r1 = Number(arg1.toString().replace(".", ""));
  var r2 = Number(arg2.toString().replace(".", ""));
  if(num){
    return parseFloat(((r1 * r2) / Math.pow(10, m)).toFixed(num));
  }else{
    return parseFloat(((r1 * r2) / Math.pow(10, m)));
  }
}

/**
* 除法函数，用来得到精确的除法结果
* @param {Number} arg1
* @param {Number} arg2
*/
export function accDevide(arg1, arg2, num) {
  var t1 = 0, t2 = 0, r1, r2;
  try { t1 = arg1.toString().split(".")[1].length } catch (e) { }
  try { t2 = arg2.toString().split(".")[1].length } catch (e) { }
  r1 = Number(arg1.toString().replace(".", ""))
  r2 = Number(arg2.toString().replace(".", ""))
  if (r2 === 0){
    return parseFloat(r1);
  }
  if (num){
    return parseFloat(((r1 / r2) * Math.pow(10, t2 - t1)).toFixed(num));
  }
  else{
    return parseFloat(((r1 / r2) * Math.pow(10, t2 - t1)))
  }
  // var m = 0;
  // m += deal(arg1);
  // m += deal(arg2);
  // var r1 = Number(arg1.toString().replace(".", ""));
  // var r2 = Number(arg2.toString().replace(".", ""));
  // return (r1 / (r2 + 1)).toFixed(2);
}

/**
* 除法函数，用来得到精确的除法结果
* @param {Object} arg1
* @param {Object} arg2
*/
export function accDiv(arg1, arg2, num) {
  var t1 = deal(arg1);
  var t2 = deal(arg2);
  var r1 = Number(arg1.toString().replace(".", ""))
  var r2 = Number(arg2.toString().replace(".", ""))
  if (num){
    return parseFloat(((r1 / r2) * Math.pow(10, t2 - t1)).toFixed(num));
  }else{
    return parseFloat(((r1 / r2) * Math.pow(10, t2 - t1)))
  }
}
/**
* 求小数点后的数据长度
*/
export function deal(arg) {
  var t = 0;
  try {
    t = arg.toString().split(".")[1].length
  } catch (e) { }
  return t;
}
