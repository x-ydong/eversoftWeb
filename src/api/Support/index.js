import request from "@/utils/request";

/**
 * 创建设备维修单
 */
export function CreateMachineRepair(data) {
  return request({
    url: "machineRepair/create",
    method: "post",
    data: data,
  });
}

/**
 * 查询全部设备维修单
 */
export function QueryAllMachineRepair(params) {
  return request({
    url: `machineRepair/queryAll`,
    method: "get",
    params,
  });
}
/**
 * 查询单条设备维修单
 */
export function QueryOneMachineRepair(id) {
  return request({
    url: `machineRepair/queryOne?id=${id}`,
    method: "get",
  });
}

/**
 * 完工
 */
export function FinishMachineRepair(data) {
  return request({
    url: "machineRepair/finish",
    method: "post",
    data: data,
  });
}
/**
 * 作废
 */
export function invalidMachineRepair(id) {
  return request({
    url: `machineRepair/delete?id=${id}`,
    method: "POST",
  });
}

/**
 * 审核
 */
export function reviewMachineRepair(id) {
  return request({
    url: `machineRepair/review?id=${id}`,
    method: "post",
  });
}

/**
 * 反审核
 */
export function unReviewMachineRepair(id) {
  return request({
    url: `machineRepair/unReview?id=${id}`,
    method: "post",
  });
}
/**
 * 创建设备维修单
 */
export function CreateTask(data) {
  return request({
    url: "machineMaintainTask/create",
    method: "post",
    data: data,
  });
}

/**
 * 查询登录人全部保养项目
 */
export function QueryAllTask(params) {
  return request({
    url: `machineMaintainTaskProject/queryAll`,
    method: "get",
    params,
  });
}
/**
 * 查询单条设备维修单
 */
export function QueryOneTask(id) {
  return request({
    url: `machineMaintainTask/queryOne?id=${id}`,
    method: "get",
  });
}

/**
 * 完工
 */
export function FinishTask(data) {
  return request({
    url: "machineMaintainTaskProject/finishProject",
    method: "post",
    data: data,
  });
}
/**
 * 作废
 */
export function invalidTask(id) {
  return request({
    url: `machineMaintainTask/delete?id=${id}`,
    method: "POST",
  });
}

/**
 * 审核
 */
export function reviewTask(id) {
  return request({
    url: `machineMaintainTask/review?id=${id}`,
    method: "post",
  });
}

/**
 * 反审核
 */
export function unReviewTask(id) {
  return request({
    url: `machineMaintainTask/unReview?id=${id}`,
    method: "post",
  });
}
/**
 * 查询锁定是否保养或维修
 */
export function queryLockRepairOrMaintain() {
  return request({
    url: `machineRepair/queryLockRepairOrMaintain`,
    method: "get",
  });
}
/**
 * 锁定保养或维修模块
 */
export function lockRepairOrMaintain(typeNum) {
  return request({
    url: `machineRepair/lockRepairOrMaintain?type=${typeNum}`,
    method: "post",
  });
}
/**
 * 查询所有保养任务完工记录
 */
export function QueryAllTaskFinish(params) {
  return request({
    url: `machineMaintainTaskProjectFinishRecord/queryAll`,
    method: "get",
    params,
  });
}
/**
 * 查询所有设备维修完工记录
 */
export function QueryAllmachineRepairFinish(params) {
  return request({
    url: `machineRepairFinishRecord/queryAll`,
    method: "get",
    params,
  });
}

/**
 * 查询单条保养项目
 */
export function queryByMaintainTaskProject(id) {
  return request({
    url: `machineMaintainTaskProjectFinishRecord/queryByMaintainTaskProject?projectId=${id}`,
    method: "get",
  });
}
