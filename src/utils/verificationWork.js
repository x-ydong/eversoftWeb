import {
  materialNumberCalculation,
  printNumberCalculation,
  formaingWorkNumCalculation,
  formingNumberCalculation,
  excuteResult,
  machFinishNumberCalculation,
} from "./common-function";

import { parseTime, deepClone } from "@/utils/index";

// 获取当前部件印前制版工艺数据
function getPrepressPlateData(item) {
  if (item.prepressDtos && item.prepressDtos.length > 0) {
    const data = item.prepressDtos.find((item) => {
      return item.isDefault === true;
    });
    return data;
  }
}

/**
 * 计算联机工艺影响的版数问题
 * @param {*} part 当前部件
 * @returns
 */
function calcUnionPrsToForme(part) {
  let num = 0;
  if (!part.printDtos.length) return num;

  part.printDtos.forEach((item) => {
    if (Object.prototype.toString.call(item.upObjs) == "[object Array]") {
      item.upObjs.forEach((ele) => {
        if (ele.addForme) {
          num++;
        }
      });
    }
  });
  return num;
}

/**
 * 包装工单正数计算
 * @export
 * @param {*} part 部件
 * @return {*}
 */
function packPosNumCalculation(part) {
  const data = part.prepressDtos.find((item) => {
    return item.isDefault === true;
  });
  let znumber =
    (part.productNumber_v || 0) /
    (data.comboNumber_v || 0) /
    (part.openNumber || 0);
  // 处理无限大和非数字
  const rst = isNaN(znumber);
  if (rst || znumber === Infinity) {
    znumber = 0;
  }
  return Math.ceil(znumber); // 向上取整
}

/**
 * 工单核验
 * @param {*} form 工单表单
 * @param {*} part 部件数组
 * @param {*} chids 合板左侧数据数组
 * @param {*} isU 是否为合板工单
 * @returns {form, parts, chids}
 */
const NUMBE_RDECIMAL = localStorage.getItem("numberDecimal");
export function checkWorkSheet(form, parts, chids, isU = false) {
  // 用于大张正数计算 区分不同工单,设备
  const znumberBusinessType = {
    // 工单类型
    formBusinessTypePPWGLF: [
      "PACKING",
      "PILLBOX",
      "WATERMARK",
      "GRAVURE",
      "LABEL",
      "FLEXO",
    ],
    // 工单类型
    formBusinessTypeBN: ["BOOK", "NOTE"],
    // 机器枚举
    machineSelectedCN: ["OFFSET", "SCREEN", "DIGITAL"],
    // 机器
    machineSelectedEN: ["胶印", "丝印", "数码"],
  };
  if (parts.length) {
    try {
      parts.forEach((item) => {
        // 本次生产数
        if (isU) {
          // 合板本次生产数
          item.productNumber_v = clacUProductNumber(form, item, chids);
        } else {
          item.productNumber_v = form.prodNumber;
        }

        // 联拼数
        if (isU) {
          let pin = 0;
          chids.forEach((item) => {
            pin += Number(item.pin);
          });
          item.prepressDtos[0].comboNumber_v = pin;
        } else {
          item.prepressDtos[0].comboNumber_v = item.prepressDtos[0].comboNumber;
        }

        // 版数
        const formeNumberItem = item.prepressDtos[0];
        if (formeNumberItem) {
          const num = formingNumberCalculation(item);
          const num2 = calcUnionPrsToForme(item);
          formeNumberItem.formeNumber_v = num + num2;
        }

        /****************** 大张正数【正数】 ************************/

        // 包装工单 【合版 专版】公共
        if (
          znumberBusinessType.formBusinessTypePPWGLF.includes(
            form.businessType
          ) ||
          isU
        ) {
          item.znumber_v = packPosNumCalculation(deepClone(item));
        }

        // 合板商务工单
        if (form.businessType === "BOOK" && isU) {
          const prepress = getPrepressPlateData(item);
          // 正数=本次生产数/联拼数/开数*页数，贴数默认为1
          const res = excuteResult(
            (item.productNumber_v /
              item.prepressDtos[0].comboNumber_v /
              item.openNumber) *
              prepress.pageNumber
          );
          item.znumber_v = Math.ceil(res);
        }

        // 专版商务
        if (form.businessType === "BOOK" && !isU) {
          const prepress = getPrepressPlateData(item);
          let zhangNumber = prepress.pageNumber;
          if (item.pasteupType !== "SINGLE") {
            zhangNumber = zhangNumber / 2;
          }

          if (
            znumberBusinessType.machineSelectedEN.includes(
              item.printDtos[0].machPrintType
            ) ||
            znumberBusinessType.machineSelectedCN.includes(item.machineSelected)
          ) {
            if (
              form.businessType === "BUSINESS" ||
              form.businessType === "BOOK"
            ) {
              const res = excuteResult(
                (Number(item.productNumber) * zhangNumber) /
                  Number(item.partOpen)
              );
              item.znumber_v = Math.ceil(res);
            }
          } else if (
            !item.printDtos[0].machPrintType ||
            !item.machineSelected
          ) {
            const res = excuteResult(
              (Number(item.productNumber) * zhangNumber) / Number(item.partOpen)
            );
            item.znumber_v = Math.ceil(res);
          } else {
            const res = excuteResult(
              (Number(item.productNumber) * zhangNumber) / Number(item.partOpen)
            );
            item.znumber_v = res;
          }
        }

        if (
          znumberBusinessType.formBusinessTypeBN.includes(form.businessType)
        ) {
          //  书刊、票据 正数计算 【专版计算逻辑】
          const prepress = getPrepressPlateData(item);
          let zhangNumber = prepress.pageNumber;
          if (item.pasteupType !== "SINGLE") {
            zhangNumber = zhangNumber / 2;
          }

          if (
            znumberBusinessType.machineSelectedEN.includes(
              item.printDtos[0].machPrintType
            ) ||
            znumberBusinessType.machineSelectedCN.includes(item.machineSelected)
          ) {
            if (
              form.businessType === "BUSINESS" ||
              form.businessType === "BOOK"
            ) {
              const res = excuteResult(
                (Number(item.productNumber) * zhangNumber) /
                  Number(item.partOpen)
              );
              item.znumber_v = Math.ceil(res);
            }
          } else if (
            !item.printDtos[0].machPrintType ||
            !item.machineSelected
          ) {
            const res = excuteResult(
              (Number(item.productNumber) * zhangNumber) / Number(item.partOpen)
            );
            item.znumber_v = Math.ceil(res);
          } else {
            const res = excuteResult(
              (Number(item.productNumber) * zhangNumber) / Number(item.partOpen)
            );
            item.znumber_v = res;
          }
        }

        // 领料合计
        const lianLiaoHeJi = materialNumberCalculation(item);
        item.materialNumber_v = Number(lianLiaoHeJi);

        // 上机小料数
        const caiXiaoZhangShu = printNumberCalculation(item);
        item.printNumber_v = parseFloat(
          Number(caiXiaoZhangShu).toFixed(NUMBE_RDECIMAL)
        );

        // 第一道下机小料数计算
        if (item.printDtos && item.printDtos.length > 0) {
          if (isU) {
            if (
              item.printDtos[0].machPrintType === "WEBFED" ||
              item.printDtos[0].machPrintType === "FLEXO"
            ) {
              this.$nextTick(() => {
                item.printDtos[0].machFinishNumber_v =
                  machFinishNumberCalculation(item, form.businessType);
              });
            } else {
              // 胶印，其他：上机小料数 - 印刷第一道第一道印损
              item.printDtos[0].machFinishNumber_v =
                Number(item.printNumber) - Number(item.printDtos[0].printLoss);
            }
          } else {
            console.log(
              item.machineSelected,
              item,
              "item.machineSelecteditem.machineSelected"
            );
            if (
              form.businessType == "BUSINESS" ||
              form.businessType == "BOOK"
            ) {
              let postprintLoss = 0;
              item.afterDtos.map((item) => {
                postprintLoss += Number(item.loss);
              });
              item.printDtos[0].machFinishNumber_v = Math.ceil(
                (item.znumber_v * item.openNumber +
                  Number(
                    postprintLoss > 0
                      ? postprintLoss
                      : item.printDtos[0].postprintLoss
                  )) /
                  Number(item.postNum)
              );
            } else if (
              item.printDtos[0].machPrintType == "OFFSET" ||
              item.machineSelected == "胶印"
            ) {
              // 上机小料数 - 印损
              item.printDtos[0].machFinishNumber_v = (
                item.printNumber_v - item.printDtos[0].printLoss
              ).toFixed(2);
            } else if (
              item.printDtos[0].machPrintType == "WEBFED" ||
              item.printDtos[0].machPrintType == "FLEXO" ||
              item.printDtos[0].machPrintType == "GRAVURE" ||
              item.machineSelected == "卷筒" ||
              item.machineSelected == "柔印" ||
              item.machineSelected === "凹印" ||
              form.businessType === "GRAVURE"
            ) {
              // 领料合计米数  - 印损
              item.printDtos[0].machFinishNumber_v = (
                Number(item.materialNumberM) -
                (item.printDtos[0].printLoss || 0)
              ).toFixed(2);
            } else {
              item.printDtos[0].machFinishNumber_v = (
                item.printNumber_v - item.printDtos[0].printLoss
              ).toFixed(2);
            }
          }
          afterMachFinishNumberCalc(item.printDtos);
        }

        // 第一道印后任务数计算
        if (isU) {
          chids.forEach((item) => {
            if (item.childAfters && item.childAfters.length) {
              item.childAfters[0].number_v = item.childAfters[0].number;
              afterWorkNumCalc(item.childAfters);
            }
          });
        }
        if (item.afterDtos && item.afterDtos.length > 0) {
          // 印刷最后一道的下机小料数*帖数
          const postNum = item.postNum || 1;
          const machFinishNumber =
            item.printDtos && item.printDtos.length > 0
              ? item.printDtos[item.printDtos.length - 1].machFinishNumber
              : 0;
          item.afterDtos[0].number_v =
            Number(postNum) * Number(excuteResult(machFinishNumber));
          // 后续印后任务数计算
          afterWorkNumCalc(item.afterDtos);
        }

        if (isU) {
          // 成型任务数
          chids.forEach((chidItem) => {
            let loss = 0;
            if (chidItem.childForms && chidItem.childForms.length) {
              chidItem.childForms.forEach((f) => {
                loss += f.loss * 1;
                f.number_v = parseInt(chidItem.prodNumber) + Number(loss);
                // f.number_v = parseInt(chidItem.prodNumber) + Number(loss);
              });
            }
          });
        } else {
          // 第一道成型任务数
          if (form.formings && form.formings.length > 0) {
            const num = formaingWorkNumCalculation(form);
            form.formings[0].number_v = num;
            // 后续任务数
            afterWorkNumCalc(form.formings);
          }
        }

        // 用料计划数
        getMaterialPlanNum(form, item);
      });
    } catch (error) {
      console.log(error);
    }
  }

  return {
    form,
    parts,
    chids,
  };
}

/**
 * 后续下机小料数计算 上一道下机小料 - 下一道印损
 * @param {*} list 印后数组
 */
function afterMachFinishNumberCalc(list) {
  for (const i in list) {
    if (i > 0) {
      const machFinishNumber =
        Number(list[i - 1].machFinishNumber) - Number(list[i].printLoss || 0);
      list[i].machFinishNumber_v = machFinishNumber.toFixed(NUMBE_RDECIMAL);
    }
  }
}

/**
 * 后续任务数处理--每个任务数等于上一个任务数-上一个损耗
 * @param {*} list 印后数组
 */
function afterWorkNumCalc(list) {
  for (const i in list) {
    if (i > 0) {
      const number = Number(list[i - 1].number) - Number(list[i - 1].loss || 0);
      list[i].number_v = number;
    }
  }
}

/**
 * 用料计划数计算
 * @param {*} form 表单
 * @param {*} currentTab 部件item
 */
function getMaterialPlanNum(form, currentTab) {
  form.materials.forEach((item) => {
    if (item.partName === currentTab.name) {
      if (
        (item.workMaterial === "PAPER" || item.workMaterial === "ROLL_PAPER") &&
        item.materialUnit &&
        (item.materialUnit.indexOf("公斤") != -1 ||
          item.materialUnit.indexOf("KG") != -1 ||
          item.materialUnit.indexOf("kg") != -1 ||
          item.materialUnit.indexOf("千克")) != -1
      ) {
        let size = item.materialSize;
        if (item.materialSize.indexOf("*") !== -1) {
          size =
            Math.abs(Number(item.materialSize.split("*")[0])) *
            Math.abs(Number(item.materialSize.split("*")[1]));
        }
        let planNumber;
        if (form.businessType === "GRAVURE") {
          // 针对凹印工单
          planNumber = excuteResult(
            (Number(currentTab.materialNumberM) *
              Number(currentTab.materialLength) *
              Number(item.weight)) /
              1000000
          ).toFixed(NUMBE_RDECIMAL);
        } else {
          planNumber = (
            Number(item.weight) *
            size *
            Number(currentTab.materialWidth) *
            currentTab.materialNumber *
            0.000000001
          ).toFixed(NUMBE_RDECIMAL);
        }
        item.planNumber_v = parseFloat(planNumber);
      } else {
        currentTab.corrugationNumber = parseFloat(currentTab.materialNumber);
        item.planNumber_v = parseFloat(currentTab.materialNumber);
      }
      // 项目为原料 单位是平方米 凹印工单
      if (
        item.materialUnit == "平方米" &&
        form.businessType === "GRAVURE" &&
        item.workMaterial === "PAPER"
      ) {
        const planNumber = excuteResult(
          (Number(currentTab.materialNumberM) *
            Number(currentTab.materialLength)) /
            1000
        ).toFixed(NUMBE_RDECIMAL);
        item.planNumber_v = parseFloat(planNumber);
      }
      // 项目为瓦楞 包装工单
      if (
        item.workMaterial == "CORRUGATED" &&
        form.businessType === "PACKING"
      ) {
        const res = excuteResult(
          (
            Number(currentTab.printDtos[0].machFinishNumber) /
            Number(currentTab.openNumber)
          ).toFixed(NUMBE_RDECIMAL)
        );
        item.planNumber_v = parseFloat(res);
      }
      // 辅料
      if (item.workMaterial == "ACCESSORIES") {
        const res = parseFloat(
          excuteResult(
            ((Number(currentTab.productNumber) * Number(item.eachUse || 1)) /
              Number(item.eachUnitNum || 1)) *
              (1 + Number(item.changesLoss) / 100) +
              Number(item.fixedPutLoss)
          )
        );
        item.planNumber_v = res;
      }
      // PET
      if (item.workMaterial === "PET") {
        let size = form.formings.filter(
          (forming) => forming.processName.indexOf("PET") > -1
        );
        let _size = 0;
        if (size && size.length && size[0].size) {
          _size =
            Number(size[0].size.split("*")[0]) *
            Number(size[0].size.split("*")[1]);
        }
        const res =
          (_size / 1000000) *
          (Number(item.thickness) / 100) *
          1.4 *
          (Number(currentTab.printDtos[0].machFinishNumber) *
            Number(currentTab.prepressDtos[0].comboNumber));
        item.planNumber_v = parseFloat(excuteResult(Math.ceil(res)));
      }
      // 瓦楞
      if (item.workMaterial === "CORRUGATED") {
        if (form.businessType === "PACKING") {
          // 第一道下机小料数 + 第一道装损
          const res = parseFloat(
            Number(currentTab.printDtos[0].machFinishNumber) +
              Number(currentTab.printDtos[0].postprintLoss)
          );
          item.planNumber_v = res;
        } else if (form.businessType === "WATERMARK") {
          item.planNumber_v = parseFloat(currentTab.printNumber);
        } else {
          const res = parseFloat(
            Number(currentTab.printDtos[0].machFinishNumber) +
              Number(currentTab.printDtos[0].postprintLoss)
          );
          item.planNumber_v = res;
        }
      }
      if (item.workMaterial === "CORRUGATED" || item.validInventory < 0) {
        item.planNumber_v = parseFloat(item.planNumber);
      } else {
        let purNumber = Number(item.planNumber) - item.validInventory;
        item.purNumber = purNumber > 0 ? parseFloat(purNumber) : 0;
      }
    }
  });
}

/**
 * 合板计算部件本次生产数
 * @param {*} form 表单
 * @param {*} part 部件item
 * @param {*} chids 合板左侧数组
 * @returns productNmber
 */
function clacUProductNumber(form, part, chids) {
  // 本次生产数
  // 部件本次生产数= x*总拼数；
  // 总拼数 = 所有子工单拼数之和；
  // x = 多个子工单 生产数量/拼数 最大值；
  let countPin = 0;
  let maxNumber = [];
  chids.forEach((item) => {
    countPin += Number(item.pin);
    maxNumber.push(excuteResult(Number(item.prodNumber) / Number(item.pin)));
  });
  const A = parseInt(Math.max(...maxNumber) * countPin); // 打断点查看计算结果
  return parseInt(Math.max(...maxNumber) * countPin);
}

/**
 *
 * @param {*} arr
 * @returns {Array,Boolean}
 */
export function dataSplitting(arr) {
  console.log(arr, " {Array,Boolean}");
  let res = [];
  let flag = false;
  arr.forEach((item) => {
    for (const key in item) {
      switch (key) {
        case "productNumber":
          if (item[key].productNumber !== item[key].productNumber_v) {
            res.push({
              id: item.id,
              name: item.name,
              project: "本次生产数",
              atPresent: item[key].productNumber,
              checkout: item[key].productNumber_v,
              checkoutRes:
                item[key].productNumber !== item[key].productNumber_v
                  ? "NG"
                  : "",
            });
            flag = true;
          }
          break;
        case "comboNumber":
          if (item[key].comboNumber !== item[key].comboNumber_v) {
            res.push({
              id: item.id,
              name: item.name,
              project: "联拼数",
              atPresent: item[key].comboNumber,
              checkout: item[key].comboNumber_v,
              checkoutRes:
                item[key].comboNumber !== item[key].comboNumber_v ? "NG" : "",
            });
            flag = true;
          }
          break;

        case "formeNumber":
          if (item[key].formeNumber !== item[key].formeNumber_v) {
            res.push({
              id: item.id,
              name: item.name,
              project: "版数",
              atPresent: item[key].formeNumber,
              checkout: item[key].formeNumber_v,
              checkoutRes:
                item[key].formeNumber !== item[key].formeNumber_v ? "NG" : "",
            });
            flag = true;
          }
          break;
        case "znumber":
          if (item[key].znumber !== item[key].znumber_v) {
            res.push({
              id: item.id,
              name: item.name,
              project: "正数",
              atPresent: item[key].znumber,
              checkout: item[key].znumber_v,
              checkoutRes:
                item[key].znumber !== item[key].znumber_v ? "NG" : "",
            });
            flag = true;
          }
          break;
        case "materialNumber":
          if (item[key].materialNumber !== item[key].materialNumber_v) {
            res.push({
              id: item.id,
              name: item.name,
              project: "领料合计",
              atPresent: item[key].materialNumber,
              checkout: item[key].materialNumber_v,
              checkoutRes:
                item[key].materialNumber !== item[key].materialNumber_v
                  ? "NG"
                  : "",
            });
            flag = true;
          }
          break;
        case "printNumber":
          if (item[key].printNumber !== item[key].printNumber_v) {
            res.push({
              id: item.id,
              name: item.name,
              project: "裁小张数",
              atPresent: item[key].printNumber,
              checkout: item[key].printNumber_v,
              checkoutRes:
                item[key].printNumber !== item[key].printNumber_v ? "NG" : "",
            });
            flag = true;
          }
          break;
        case "printDtos":
          item[key].forEach((c) => {
            if (c.machFinishNumber !== c.machFinishNumber_v) {
              res.push({
                id: item.id,
                name: item.name,
                project: c.name,
                atPresent: c.machFinishNumber,
                checkout: c.machFinishNumber_v,
                checkoutRes:
                  c.machFinishNumber !== c.machFinishNumber_v ? "NG" : "",
              });
              flag = true;
            }
          });
          break;

        case "afterDtos":
        case "materials":
          item[key].forEach((c) => {
            if (c.number !== c.number_v) {
              res.push({
                id: item.id,
                name: item.name,
                project: c.name,
                atPresent: c.number,
                checkout: c.number_v,
                checkoutRes: c.number !== c.number_v ? "NG" : "",
              });
              flag = true;
            }
          });
          break;
        case "formings":
          item[key].forEach((c) => {
            if (c.number !== c.number_v) {
              res.push({
                id: "formings",
                name: "成型",
                project: c.name,
                atPresent: c.number,
                checkout: c.number_v,
                checkoutRes: c.number !== c.number_v ? "NG" : "",
              });
              flag = true;
            }
          });
          break;
        case "childAfters":
          item[key].forEach((c) => {
            if (c.number !== c.number_v) {
              res.push({
                id: item.id,
                name: item.name,
                project: c.name,
                atPresent: c.number,
                checkout: c.number_v,
                checkoutRes: c.number !== c.number_v ? "NG" : "",
              });
              flag = true;
            }
          });
          break;
      }
    }
  });

  return {
    res,
    flag,
  };
}
