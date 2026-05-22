import store from "@/store/index.js";
import XLSX from "xlsx";
import FileSaver from "file-saver";
import * as commonApi from "@/api/common"; // 打印的接口
import { Notification } from "element-ui";
/**
 *  Plane Charts timeFormate
 * @param {*} date
 * @return {*}
 */
export function formatDate(date) {
  // 将2020/2/3这种日期格式，转换为2020-02-03
  const arr = date.toLocaleDateString().split("/");
  if (arr[1].length < 2) {
    // 对月份进行处理：如果月份的长度为1，则拼接上字符串0
    arr.splice(1, 1, "0" + arr[1]);
  }
  if (arr[2].length < 2) {
    // 对天数进行处理：如果天数的长度为2，则拼接上字符串0
    arr.splice(2, 1, "0" + arr[2]);
  }
  return arr.join("-");
}

/**
 * Parse the time to string
 * @param {(Object|string|number)} time
 * @param {string} cFormat
 * @returns {string}
 */
export function parseTime(time, cFormat) {
  if (arguments.length === 0) {
    return null;
  }
  const format = cFormat || "{y}-{m}-{d} {h}:{i}:{s}";
  let date;
  if (typeof time === "undefined" || time === null || time === "null") {
    return "";
  } else if (typeof time === "object") {
    date = time;
  } else {
    if (typeof time === "string" && /^[0-9]+$/.test(time)) {
      time = parseInt(time);
    }
    if (typeof time === "number" && time.toString().length === 10) {
      time = time * 1000;
    }
    date = new Date(time);
  }
  const formatObj = {
    y: date.getFullYear(),
    m: date.getMonth() + 1,
    d: date.getDate(),
    h: date.getHours(),
    i: date.getMinutes(),
    s: date.getSeconds(),
    a: date.getDay()
  };
  const time_str = format.replace(/{(y|m|d|h|i|s|a)+}/g, (result, key) => {
    let value = formatObj[key];
    // Note: getDay() returns 0 on Sunday
    if (key === "a") {
      return ["日", "一", "二", "三", "四", "五", "六"][value];
    }
    if (result.length > 0 && value < 10) {
      value = "0" + value;
    }
    return value || 0;
  });
  return time_str;
}

/**
 * @param {number} time
 * @param {string} option
 * @returns {string}
 */
export function formatTime(time, option) {
  if (("" + time).length === 10) {
    time = parseInt(time) * 1000;
  } else {
    time = +time;
  }
  const d = new Date(time);
  const now = Date.now();

  const diff = (now - d) / 1000;

  if (diff < 30) {
    return "刚刚";
  } else if (diff < 3600) {
    // less 1 hour
    return Math.ceil(diff / 60) + "分钟前";
  } else if (diff < 3600 * 24) {
    return Math.ceil(diff / 3600) + "小时前";
  } else if (diff < 3600 * 24 * 2) {
    return "1天前";
  }
  if (option) {
    return parseTime(time, option);
  } else {
    return (
      d.getMonth() +
      1 +
      "月" +
      d.getDate() +
      "日" +
      d.getHours() +
      "时" +
      d.getMinutes() +
      "分"
    );
  }
}

/**
 * @param {string} url
 * @returns {Object}
 */
export function getQueryObject(url) {
  url = url == null ? window.location.href : url;
  const search = url.substring(url.lastIndexOf("?") + 1);
  const obj = {};
  const reg = /([^?&=]+)=([^?&=]*)/g;
  search.replace(reg, (rs, $1, $2) => {
    const name = decodeURIComponent($1);
    let val = decodeURIComponent($2);
    val = String(val);
    obj[name] = val;
    return rs;
  });
  return obj;
}

/**
 * @param {string} input value
 * @returns {number} output value
 */
export function byteLength(str) {
  // returns the byte length of an utf8 string
  let s = str.length;
  for (var i = str.length - 1; i >= 0; i--) {
    const code = str.charCodeAt(i);
    if (code > 0x7f && code <= 0x7ff) s++;
    else if (code > 0x7ff && code <= 0xffff) s += 2;
    if (code >= 0xdc00 && code <= 0xdfff) i--;
  }
  return s;
}

/**
 * @param {Array} actual
 * @returns {Array}
 */
export function cleanArray(actual) {
  const newArray = [];
  for (let i = 0; i < actual.length; i++) {
    if (actual[i]) {
      newArray.push(actual[i]);
    }
  }
  return newArray;
}

/**
 * @param {Object} json
 * @returns {Array}
 */
export function param(json) {
  if (!json) return "";
  return cleanArray(
    Object.keys(json).map(key => {
      if (json[key] === undefined) return "";
      return encodeURIComponent(key) + "=" + encodeURIComponent(json[key]);
    })
  ).join("&");
}

/**
 * @param {string} url
 * @returns {Object}
 */
export function param2Obj(url) {
  const search = url.split("?")[1];
  if (!search) {
    return {};
  }
  return JSON.parse(
    '{"' +
    decodeURIComponent(search)
      .replace(/"/g, '\\"')
      .replace(/&/g, '","')
      .replace(/=/g, '":"')
      .replace(/\+/g, " ") +
    '"}'
  );
}

/**
 * @param {string} val
 * @returns {string}
 */
export function html2Text(val) {
  const div = document.createElement("div");
  div.innerHTML = val;
  return div.textContent || div.innerText;
}

/**
 * Merges two objects, giving the last one precedence
 * @param {Object} target
 * @param {(Object|Array)} source
 * @returns {Object}
 */
export function objectMerge(target, source) {
  if (typeof target !== "object") {
    target = {};
  }
  if (Array.isArray(source)) {
    return source.slice();
  }
  Object.keys(source).forEach(property => {
    const sourceProperty = source[property];
    if (typeof sourceProperty === "object") {
      target[property] = objectMerge(target[property], sourceProperty);
    } else {
      target[property] = sourceProperty;
    }
  });
  return target;
}

/**
 * @param {HTMLElement} element
 * @param {string} className
 */
export function toggleClass(element, className) {
  if (!element || !className) {
    return;
  }
  let classString = element.className;
  const nameIndex = classString.indexOf(className);
  if (nameIndex === -1) {
    classString += "" + className;
  } else {
    classString =
      classString.substr(0, nameIndex) +
      classString.substr(nameIndex + className.length);
  }
  element.className = classString;
}

/**
 * @param {string} type
 * @returns {Date}
 */
export function getTime(type) {
  if (type === "start") {
    return new Date().getTime() - 3600 * 1000 * 24 * 90;
  } else {
    return new Date(new Date().toDateString());
  }
}

/**
 * @param {Function} func
 * @param {number} wait
 * @param {boolean} immediate
 * @return {*}
 */
export function debounce(func, wait, immediate) {
  let timeout, args, context, timestamp, result;

  const later = function () {
    // 据上一次触发时间间隔
    const last = +new Date() - timestamp;

    // 上次被包装函数被调用时间间隔 last 小于设定时间间隔 wait
    if (last < wait && last > 0) {
      timeout = setTimeout(later, wait - last);
    } else {
      timeout = null;
      // 如果设定为immediate===true，因为开始边界已经调用过了此处无需调用
      if (!immediate) {
        result = func.apply(context, args);
        if (!timeout) context = args = null;
      }
    }
  };

  return function (...args) {
    context = this;
    timestamp = +new Date();
    const callNow = immediate && !timeout;
    // 如果延时不存在，重新设定延时
    if (!timeout) timeout = setTimeout(later, wait);
    if (callNow) {
      result = func.apply(context, args);
      context = args = null;
    }

    return result;
  };
}

/**
 * This is just a simple version of deep copy
 * Has a lot of edge cases bug
 * If you want to use a perfect deep copy, use lodash's _.cloneDeep
 * @param {Object} source
 * @returns {Object}
 */
export function deepClone(source) {
  if (!source && typeof source !== "object") {
    throw new Error("error arguments", "deepClone");
  }
  const targetObj = source.constructor === Array ? [] : {};
  Object.keys(source).forEach(keys => {
    if (source[keys] && typeof source[keys] === "object") {
      targetObj[keys] = deepClone(source[keys]);
    } else {
      targetObj[keys] = source[keys];
    }
  });
  return targetObj;
}

/**
 * @param {Array} arr
 * @returns {Array}
 */
export function uniqueArr(arr) {
  return Array.from(new Set(arr));
}

/**
 * @returns {string}
 */
export function createUniqueString() {
  const timestamp = +new Date() + "";
  const randomNum = parseInt((1 + Math.random()) * 65536) + "";
  return (+(randomNum + timestamp)).toString(32);
}

/**
 * Check if an element has a class
 * @param {HTMLElement} elm
 * @param {string} cls
 * @returns {boolean}
 */
export function hasClass(ele, cls) {
  return !!ele.className.match(new RegExp("(\\s|^)" + cls + "(\\s|$)"));
}

/**
 * Add class to element
 * @param {HTMLElement} elm
 * @param {string} cls
 */
export function addClass(ele, cls) {
  if (!hasClass(ele, cls)) ele.className += " " + cls;
}

/**
 * Remove class from element
 * @param {HTMLElement} elm
 * @param {string} cls
 */
export function removeClass(ele, cls) {
  if (hasClass(ele, cls)) {
    const reg = new RegExp("(\\s|^)" + cls + "(\\s|$)");
    ele.className = ele.className.replace(reg, " ");
  }
}

// 替换邮箱字符
export function regEmail(email) {
  if (String(email).indexOf("@") > 0) {
    const str = email.split("@");
    let _s = "";
    if (str[0].length > 3) {
      for (var i = 0; i < str[0].length - 3; i++) {
        _s += "*";
      }
    }
    var new_email = str[0].substr(0, 3) + _s + "@" + str[1];
  }
  return new_email;
}

// 替换手机字符
export function regMobile(mobile) {
  if (mobile.length > 7) {
    var new_mobile = mobile.substr(0, 3) + "****" + mobile.substr(7);
  }
  return new_mobile;
}

// 下载文件
export function downloadFile(obj, name, suffix) {
  const url = window.URL.createObjectURL(new Blob([obj]), {
    type: "application/json"
  });
  const link = document.createElement("a");
  link.style.display = "none";
  link.href = url;
  const fileName = name + parseTime(new Date(), "{y}-{m}") + "." + suffix;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// 默认弹窗窗体大小
export function defaultWindowSize() {
  return document.body.clientWidth < "1280"
    ? ["1000px", "500px"]
    : ["1100px", "750px"];
}
// 计算弹窗窗体位置
export function iframeLocation(a = 1100, b = 750) {
  const leftWidth = store.state.app.sidebar.opened ? 205 : 54;
  const left = `${(window.innerWidth - leftWidth - a) / 2 + leftWidth}`;
  const top = `${(window.innerHeight - b) / 2}`;
  return [left, top];
}

// 不走crud的按钮权限
export function handleDisabled(store, permission) {
  return (
    store.state.user.user.permission.some(item => {
      return permission.includes(item);
    }) ||
    store.state.user.roles.some(item => {
      return permission.includes(item);
    })
  );
}

// 导出功能前端(tabledata表单的$el数据, excelName表单名称)
export function exportExcel(tabledata, excelName) {
  try {
    // 如果表格加了fixed属性，则导出的文件会生产两份一样的数据，所以可在这里判断一下
    let $table = null;
    if (tabledata.querySelector(".el-table__fixed")) {
      $table = tabledata.querySelector(".el-table__fixed");
    } else {
      $table = tabledata.querySelector(".el-table__fixed-right");
    }
    if (!$table) {
      $table = tabledata;
    }
    // 为了返回单元格原始字符串，设置{ raw: true }
    const wb = XLSX.utils.table_to_book($table, { raw: true });
    const wbout = XLSX.write(wb, {
      bookType: "xlsx",
      bookSST: true,
      type: "array"
    });
    FileSaver.saveAs(
      new Blob([wbout], { type: "application/octet-stream" }),
      excelName + ".xlsx"
    );
  } catch (e) {
    if (typeof console !== "undefined") console.error(e);
  }
}

// 打印通用(templateId为后端要传的，tableSelected为打印的数据)
export function print(templateId, tableSelected, much) {
  let objs = [];
  if (much === "much") {
    objs = tableSelected;
  } else {
    objs.push(tableSelected);
  }
  const params = {
    templateId: templateId,
    json: JSON.stringify(objs),
    format: "pdf",
    inline: true
  };
  commonApi
    .previewForm(params)
    .then(res => {
      if (res.code == 0 && res.data) {
        window.open(
          `${process.env.NODE_ENV === "development"
            ? process.env.VUE_APP_PRINT_REPORT_API
            : window.PRINT_REPORT_API
          }/pdf/${res.data}`
        );
      } else {
        Notification.error({
          title: res.msg
        });
      }
    })
    .catch(() => { });
}

/**
 * 数值 转 字符串
 * @param {*} arr 数据
 */
export function numberToString(arr) {
  if (Object.prototype.toString.call(arr) !== "[object Array]") {
    console.error("请传入数组");
    return;
  }
  for (let i = 0; i < arr.length; i++) {
    const item = arr[i];
    for (let key in item) {
      if (Object.prototype.toString.call(item[key]) === "[object Number]") {
        item[key] = item[key] + ""; //  数字遇到 + ''自动转换为 String
      }
    }
  }
  return arr;
}

/**
 * 模块名: 去重
 * 代码描述: 去除数组中重复的对象
 * @param {Array} arr
 * @param {string} key
 * @return {Array}
 */
export function clearDuplication(arr, key) {

  if (Object.prototype.toString.call(arr) !== "[object Array]" || !key) {
    return "请传入一个数组和对象对应的标识唯一的键";
  }
  const res = new Map();
  return arr.filter(item => !res.has(item[key]) && res.set(item[key], 1));
}

//num 传入的数值，n 返回字符串的长度
export function padLeft(num, n) {
  if (num) {
    let y = '00000000000000000000000000000' + num.trim(); //爱几个0就几个，自己够用就行  
    return y.substr(y.length - n);
  } else {
    let y = '00000000000000000000000000000'
    return y.substr(y.length - n);
  }
}

/**
 * 连接下载
 * @param {string} fileUrl 文件路径
 * @param {string} name 下载文件名
 */
export function openWindowsLink(fileUrl, name) {
  const link = document.createElement('a');
  link.style.display = 'none';
  // 设置下载地址
  link.setAttribute('href', fileUrl);
  // 设置文件名
  link.setAttribute('download', name);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link)
}

/**
 * js类型
 * @param {*} str
 * @returns string
 */
export function returnType(str) {
  return Object.prototype.toString.call(str);
  // [object String] [object Number] [object Boolean] [object Array] [object Null]
  // [object Undefined] [object Object] [object Function] [object Date] [object RegExp] [object Symbol]
}


export function getNowTime(type = 'YYYY-MM-DD hh:mm:ss') {
  let now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth() + 1;
  let date = now.getDate();
  let hours = now.getHours();
  let minutes = now.getMinutes();
  let seconds = now.getSeconds();

  // 格式化日期和时间字符串
  month = month.toString().padStart(2, "0");
  date = date.toString().padStart(2, "0");
  hours = hours.toString().padStart(2, "0");
  minutes = minutes.toString().padStart(2, "0");
  seconds = seconds.toString().padStart(2, "0");
  if (type == 'YYYY-MM-DD hh:mm:ss') return `${year}-${month}-${date} ${hours}:${minutes}:${seconds}`;
  if (type == 'YYYY-MM-DD') return `${year}-${month}-${date}`;
}

// 节流
export function throttle(func, delay) {
  let timer = null;
  return function () {
    if (!timer) {
      func.apply(this, arguments);
      timer = setTimeout(() => {
        timer = null;
      }, delay);
    }
  };
}