import request from "@/utils/request";
import qs from "qs";

// 终止工序排程
export function delPREPRESS(id, reason) {
  return request({
    url: `/mes/work-plan/finishPlan?planId=${id}&delReason=${reason}&workGroup=PREPRESS`,
    method: "post"
  });
}
export function delPRINT(id, reason) {
  return request({
    url: `/mes/work-plan/finishPlan?planId=${id}&delReason=${reason}&workGroup=PRINT`,
    method: "post"
  });
}
export function delCUTTING(id, reason) {
  return request({
    url: `/mes/work-plan/finishPlan?planId=${id}&delReason=${reason}&workGroup=CUTTING`,
    method: "post"
  });
}
export function delPOSTPRINT(id, reason) {
  return request({
    url: `/mes/work-plan/finishPlan?planId=${id}&delReason=${reason}&workGroup=POSTPRINT`,
    method: "post"
  });
}
export function delFORMING(id, reason) {
  return request({
    url: `/mes/work-plan/finishPlan?planId=${id}&delReason=${reason}&workGroup=FORMING`,
    method: "post"
  });
}

// 2.工序单排
export function singlePlan(data) {
  return request({
    url: "/mes/work-plan/planOne",
    method: "POST",
    data
  });
}

// 3.工单排入
export function sheetPlan(data) {
  return request({
    url: "/mes/work-plan/planWork/v2",
    method: "POST",
    data
  });
}
// 提交
export function Submit(data, state, planDate) {
  return request({
    url: `/mes/work-plan/planSubmit?workGroup=${state}&planDate=${planDate}`,
    method: "POST",
    data
  });
}
// 锁定
export function lock(data) {
  return request({
    url:
      "/mes/work-plan/lock?group=" +
      data.group +
      "&id=" +
      data.id +
      "&isCache=" +
      data.isCache,
    method: "POST"
  });
}

// 解锁
export function unlock(data) {
  return request({
    url:
      "/mes/work-plan/unLock?group=" +
      data.group +
      "&id=" +
      data.id +
      "&isCache=" +
      data.isCache,
    method: "POST"
  });
}

// 整单锁定
export function wholeListLock(data) {
  return request({
    url: `/mes/work-plan/workLock?isCache=${data.isCache}&workId=${data.workId
      }`,
    method: "POST"
  });
}

// 整单解锁
export function wholeListUnlock(data) {
  return request({
    url: `/mes/work-plan/unWorkLock?isCache=${data.isCache}&workId=${data.workId
      }`,
    method: "POST"
  });
}

// 查询任务详情
export function queryTask(data) {
  return request({
    url:
      "/mes/work-plan/plan?group=" +
      data.group +
      "&id=" +
      data.id +
      "&isCache=" +
      data.isCache,
    method: "get"
  });
}

// 变更机台
export function changeMachine(data) {
  return request({
    url: "/mes/work-plan/machChange/v2",
    method: "POST",
    data
  });
}

// 加急/挂起
export function option(data) {
  console.log('data', data);
  return request({
    url: `/mes/work-plan/emerg?${qs.stringify(data, { indices: false })}`,
    method: "POST"
  });
}

// 取消加急/挂起
export function cancelOption(data) {
  return request({
    url: "/mes/work-plan/cancel?id=" + data.planId + "&workGroup=" + data.workGroup,
    method: "PUT",
    data
  });
}

// MES拉取报工同步测试请求
export function testFetchMesData(startTime, endTime) {
  const data = {};
  if (startTime) data.startTime = startTime;
  if (endTime) data.endTime = endTime;
  return request({
    url: '/mes/work-sync/test-fetch',
    method: 'post',
    data,
  })
}

// 终止
export function end(data) {
  return request({
    url: "/mes/work-plan/workFinish?workId=" + data.workId,
    method: "POST"
  });
}

// 保存预排
export function savePlan() {
  return request({
    url: "/mes/work-plan/before",
    method: "POST"
  });
}

// 撤销预排
export function cancelPlan() {
  return request({
    url: "/mes/work-plan/before",
    method: "delete"
  });
}
// 右上角按钮之工单排程
export function rightTopWorkSchTitle() {
  return request({
    url: "/mes/work-plan/workSchTitle",
    method: "get"
  });
}
// 右上角按钮之工序排程
export function rightTopProcessSchTitle() {
  return request({
    url: "/mes/work-plan/processSchTitle",
    method: "get"
  });
}
// 水平移动任务
export function movePlan(data) {
  return request({
    url: `/mes/work-plan/move/v2`,
    method: "put",
    data
  });
}

// 定时查询排程实时状态
export function dynamic() {
  return request({
    url: `/mes/work-plan/dynamic`,
    method: "get"
  });
}

// 实时监控排程打开
export function openDynamic() {
  return request({
    url: `/mes/work-plan/openDynamic`,
    method: "put"
  });
}

// 实时监控排程关闭
export function closeDynamic() {
  return request({
    url: `/mes/work-plan/closeDynamic`,
    method: "put"
  });
}

// 获取OEE数据
export function queryOee(id, date) {
  return request({
    url: `/mes/work-plan/machOee?machId=${id}&theDate=${date}`,
    method: "get"
  });
}

// 下发前检查机器是否故障
export function checkBeforeMach() {
  return request({
    url: `/mes/work-plan/checkBeforeMach`,
    method: "post"
  });
}

// 甘特图任务拆分/驳回前获取任务详情
export function parseWorkPlans(data) {
  return request({
    url: `/mes/work-plan/parseWorkPlans`,
    method: "post",
    data
  });
}

// 甘特图任务拆分
export function planSplit(data) {
  return request({
    url: `/mes/work-plan/planSplit`,
    method: "post",
    data
  });
}
// 甘特图任务驳回
export function planBack(data) {
  return request({
    url: `/mes/work-plan/planBack`,
    method: "post",
    data
  });
}
// 甘特图外协
export function planOut(params) {
  return request({
    url: `/mes/work-plan/out?${qs.stringify(params, { indices: false })}`,
    method: "get"
  });
}
// 左侧工单列表驳回
export function workBack(id) {
  return request({
    url: `/mes/work-plan/workBack?workId=${id}`,
    method: "post"
  });
}
// 左侧已全部排入工单列表驳回时获取该工单所有的已排程任务
export function getWorkPlan(id) {
  return request({
    url: `/mes/work-plan/workPlan?workId=${id}`,
    method: "get"
  });
}
// 工单排程悬浮获取数据
export function getWorkPlanById(id, group, isCache = false) {
  return request({
    url: `/mes/work-plan/plan?id=${id}&group=${group}&isCache=${isCache}`,
    method: "get"
  });
}
// 工单排程计算悖论
export function setParadox() {
  return request({
    url: `/mes/work-plan/setParadox`,
    method: "get"
  });
}
// --------------------------------------------------------------------------------------工序
// 单独获取切纸工序排产列配置
export function planSchTableCut() {
  return request({
    url: `/mes/work-plan/planSchTableCut`,
    method: "get"
  });
}
// 单独获取瓦楞工序排产列配置
export function planSchTableCorrugated() {
  return request({
    url: `/mes/work-plan/planSchTableCorrugated`,
    method: "get"
  });
}
// 单独获取印前工序排产列配置
export function planSchTablePre() {
  return request({
    url: `/mes/work-plan/planSchTablePre`,
    method: "get"
  });
}
// 单独获取印刷工序排产列配置
export function planSchTablePrint() {
  return request({
    url: `/mes/work-plan/planSchTablePrint`,
    method: "get"
  });
}
// 单独获取印后工序排产列配置
export function planSchTableAfter() {
  return request({
    url: `/mes/work-plan/planSchTableAfter`,
    method: "get"
  });
}
// 单独获取成型工序排产列配置
export function planSchTableForm() {
  return request({
    url: `/mes/work-plan/planSchTableForm`,
    method: "get"
  });
}

// 工序排产机台调度
export function processChangeMachine(data, workGroup) {
  return request({
    url: `/mes/work-plan/planSchChangeMach?workGroup=${workGroup}`,
    method: "post",
    data
  });
}
// 工序排产排入
export function processInto(data, workGroup) {
  return request({
    url: `/mes/work-plan/planSch?workGroup=${workGroup}`,
    method: "post",
    data
  });
}
// 工序排产保存排序
export function saveSort(data, workGroup) {
  return request({
    url: `/mes/work-plan/planSchSaveSort?workGroup=${workGroup}`,
    method: "post",
    data
  });
}
// 工序排产移动
export function planSchMove(data) {
  return request({
    url: `/mes/work-plan/planSchMove`,
    method: "post",
    data
  });
}
// 工序排产锁定
export function planSchLock(data, workGroup) {
  return request({
    url: `/mes/work-plan/planSchLock?workGroup=${workGroup}`,
    method: "post",
    data
  });
}
// 工序排产解锁
export function planSchUnLock(data, workGroup) {
  return request({
    url: `/mes/work-plan/planSchUnLock?workGroup=${workGroup}`,
    method: "post",
    data
  });
}
// 新工序排交期变更
export function newDelivery(newDelivery, workId) {
  return request({
    url: `/mes/work-plan/delivery?newDelivery=${newDelivery}&workId=${workId}`,
    method: "get"
  });
}
// 新工序检验幅面
export function checkPlane(data, machId) {
  return request({
    url: `/mes/work-plan/checkPlane?machId=${machId}`,
    method: "post",
    data
  });
}
// 新工序检验印色
export function checkPrintColor(data, machId) {
  return request({
    url: `/mes/work-plan/checkPrintColor?machId=${machId}`,
    method: "post",
    data
  });
}
// 新工序驳回
export function rejectPlan(machId, data, workGroup, reason) {
  return request({
    url: `/mes/work-plan/rejectPlan?machId=${machId}&workGroup=${workGroup}&reason=${reason}`,
    method: "post",
    data
  });
}

// 工序排产gante
export function queryWorkGante(workId) {
  return request({
    url: "/mes/work-plan/ganttWork?workId=" + workId,
    method: "get"
  });
}

// 懒加载获取加载数据
export function lazyLoad(params) {
  return request({
    url: `/mes/work-plan/planSch?${qs.stringify(params, { indices: false })}`,
    method: "get"
  });
}

// 工序导出
export function downloadPlanSch(query) {
  return request({
    url: `/mes/work-plan/downloadPlanSch?${qs.stringify(query, {
      indices: false
    })}`,
    method: "get",
    responseType: "blob"
  });
}
// 工序合并
export function mergePlan(data) {
  return request({
    url: `/mes/work-plan/mergePlan`,
    method: "post",
    data
  });
}
// --------------------------------------------------------------------------------------交期应答
// 分页查询交期应答工单
export function workReply(query) {
  return request({
    url: `/mes/work-plan/workReply?${qs.stringify(query, { indices: false })}`,
    method: "get"
  });
}
// 获取排负荷后面的数字
export function occupy() {
  return request({
    url: `/mes/work-plan/occupy`,
    method: "get"
  });
}
// 排负荷
export function planOccupy(lineId) {
  return request({
    url: `/mes/work-plan/planOccupy?lineId=${lineId}`,
    method: "post"
  });
}
// 顺排应答
export function planReply(data) {
  return request({
    url: `/mes/work-plan/planReply`,
    method: "post",
    data
  });
}
// 倒排应答
export function planReplyDesc(data) {
  return request({
    url: `/mes/work-plan/planReplyDesc`,
    method: "post",
    data
  });
}

// 主计划倒排应答
export function mainPlayPlanReplyDesc(data) {
  return request({
    url: `/mes/work-plan/planReversed/v2`,
    method: "post",
    data
  });
}

export function getParadoxstate() {
  return request({
    url: `/mes/work-plan/paradoxState`,
    method: "get"
  });
}

// 下拉框点击保存
export function BySaveSort(data) {
  return request({
    url: `/mes/work-plan/orderBySaveSort?${qs.stringify(data, {
      indices: false
    })}`,
    method: "post"
  });
}

// 打印懒加载获取加载数据
export function printlazyLoad(params) {
  return request({
    url: `/mes/work-plan/planSchPrint?${qs.stringify(params, {
      indices: false
    })}`,
    method: "get"
  });
}

// 拆分,合并,外协,提交.驳回,终止,机台调度,报工接口成功后调用
export function saveMachPlans(params) {
  return request({
    url: `/mes/work-plan/saveMachPlans?${qs.stringify(params, {
      indices: false
    })}`,
    method: "get"
  });
}

// 查询工单详情 用于展示sop
export function getWork(id) {
  return request({
    url: `/mes/work/get?id=${id}`,
    method: "get"
  });
}
// 获取瓦楞配方
export function getCorrugationDetails(partId) {
  return request({
    url: `/mes/work/corrugationDetails?partId=${partId}`,
    method: "post"
  });
}

// mes修改sop
export function sopModify(data) {
  return request({
    url: `/mes/work/sopModify`,
    method: "post",
    data
  });
}
export function materialStateColumn() {
  return request({
    url: `/mes/work-plan/arriveMaterialColumn`,
    method: "get"
  });
}

export function transfer(params) {
  return request({
    url: `/mes/work-plan/transfer?${qs.stringify(params, { indices: false })}`,
    method: "get"
  });
}

export function getReportWorkState() {
  return request({
    url: `/base/machine/getReportWork`,
    method: "get"
  });
}

export function queryReportWorkUser(machId) {
  return request({
    url: `/base/machine/queryReportWorkUser?machId=${machId}`,
    method: "get"
  });
}

export function saveWorkPeoples(data) {
  return request({
    url: `/base/machine/saveWorkPeoples`,
    method: "post",
    data
  });
}

export function getWorkPeoples(machId) {
  return request({
    url: `/base/machine/queryWorkPeoples?machId=${machId}`,
    method: "get"
  });
}

export function deleteWorkPeoples(machId) {
  return request({
    url: `/base/machine/deleteWorkPeoples?machId=${machId}`,
    method: "get"
  });
}

// 数据采集接口
export function GetDeviceData(boxcode, db) {
  return request({
    url: `GetDeviceData?boxcode=${boxcode}&db=${db}`,
    method: "get"
  });
}

export function oneKeyReplyWork(data) {
  return request({
    url: `/mes/work-plan/oneKeyReplyWork`,
    method: "post",
    data
  });
}

export function getOneKeyRecord() {
  return request({
    url: `/mes/work-plan/oneKeyRecord`,
    method: "get"
  });
}
// 对接智生宝 提交
export function ZhishenbaoDocking(data) {
  return request({
    url: `/mes/work-plan/zsbDocking`,
    method: "POST",
    data
  });
}

// 判断是否开启按钮
export function SetBySetEnum() {
  return request({
    url: `/base/set/queryBySetEnum?sysSetEnum=HNZ_WORK_PLAN`,
    method: "GET"
  });
}


// 半成品入库
export function generate(data) {
  return request({
    url: `/erp/in_storage/generate`,
    method: "post",
    data
  });
}

// 获取排程因子布局
export function getSource(processType, layoutId) {
  return request({
    url: `/acl/layout/get/source?sourceId=${processType}&id=${layoutId}`,
    method: "GET"
  });
}

// 获取主设备下的子设备
export function getSubMach(id) {
  return request({
    url: `/base/machine/querySubMach?machId=${id}`,
    method: 'get'
  })
}

// 工序排序 导入excel 失败后导出空表
export function workPlanDownload() {
  return request({
    url: `/mes/work-plan/download`,
    method: 'get',
    responseType: "blob",
  })
}

// 工序排序 导入excel 失败后导出错误信息
export function failExcel() {
  return request({
    url: `/mes/work-plan/page/failExcel`,
    method: 'post',
    responseType: "blob",
  })
}

// 根据计划ID列表获取MES任务推送数据（用于测试）
// 根据计划ID列表获取MES任务推送数据（用于测试）
export function getMesTasksByPlanIds(planIds, workGroup) {
  const params = { planIds };
  if (workGroup) {
    params.workGroup = workGroup;
  }
  return request({
    url: `/mes/task/submitted/byPlanIds?${qs.stringify(params, { indices: false })}`,
    method: "get"
  });
}

// 向真实的 MES 接口推送任务数据
export function pushMesTasks(planIds, workGroup) {
  let url = `/mes/task/push`;
  if (workGroup) {
    url += `?workGroup=${workGroup}`;
  }
  return request({
    url: url,
    method: "post",
    data: planIds
  });
}

// MES 报工同步测试
export function syncMesWorkData() {
  return request({
    url: "/mes/work-sync/test-fetch",
    method: "post"
  });
}



export default {
  failExcel,
  workPlanDownload,
  SetBySetEnum,
  ZhishenbaoDocking,
  transfer,
  getParadoxstate,
  queryWorkGante,
  queryOee,
  singlePlan,
  sheetPlan,
  lock,
  unlock,
  queryTask,
  changeMachine,
  option,
  cancelOption,
  BySaveSort,
  end,
  savePlan,
  cancelPlan,
  rightTopWorkSchTitle,
  rightTopProcessSchTitle,
  movePlan,
  wholeListLock,
  wholeListUnlock,
  dynamic,
  openDynamic,
  closeDynamic,
  checkBeforeMach,
  parseWorkPlans,
  planSplit,
  planBack,
  planOut,
  workBack,
  getWorkPlan,
  planSchTableCut,
  planSchTableCorrugated,
  planSchTablePre,
  planSchTablePrint,
  planSchTableAfter,
  planSchTableForm,
  processChangeMachine,
  processInto,
  saveSort,
  planSchMove,
  planSchLock,
  planSchUnLock,
  delPREPRESS,
  delPRINT,
  delCUTTING,
  delFORMING,
  delPOSTPRINT,
  newDelivery,
  checkPlane,
  checkPrintColor,
  rejectPlan,
  lazyLoad,
  getWorkPlanById,
  setParadox,
  downloadPlanSch,
  mergePlan,
  workReply,
  occupy,
  planOccupy,
  planReply,
  planReplyDesc,
  mainPlayPlanReplyDesc,
  Submit,
  printlazyLoad,
  saveMachPlans,
  getWork,
  sopModify,
  getCorrugationDetails,
  materialStateColumn,
  getReportWorkState,
  queryReportWorkUser,
  saveWorkPeoples,
  getWorkPeoples,
  deleteWorkPeoples,
  GetDeviceData,
  oneKeyReplyWork,
  getOneKeyRecord,
  generate,
  getSource,
  getSubMach,
  pushMesTasks
};
