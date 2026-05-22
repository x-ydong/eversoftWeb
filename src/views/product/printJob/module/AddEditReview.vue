<template>
  <div class="app-container">
    <div class="add">
      <stamp v-if="state == 'DELETED'" />
      <!-- 上部 -->
      <AdvancedForm
        ref="formUpper"
        :form-name="'formUpper'"
        :configuration="add.configurationUpper"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
        @chooseDialog="handleChooseDialog"
        @selectChange="formSelectChange"
        @inputChange="inputChange"
      />
      <!-- 中部表格 -->
      <AdvancedForm
        ref="formMiddle"
        :configuration="add.configurationMiddle"
        :table-data="tableData"
        :hide-page="true"
        :table-height="550"
        :min-height="400"
        @tableBtnClick="tableBtnClick"
        @row_change="handleTableRowChange"
        @selection_table_change="formMiddleSelectChange"
        @cell_click="tableCellClick"
        @tableVisibleChange="handleVisibleChange"
      />
      <el-divider />
      <!-- 下部 -->
      <AdvancedForm
        ref="formLower"
        :form-name="'formLower'"
        :configuration="add.configurationLower"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
      />
      <div style="height: 50px" />
      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button
            v-if="item.status.includes(state)"
            :key="index"
            :loading="item.btnLoading"
            style="margin-top: 5px"
            :type="item.col"
            size="mini"
            @click="handleBtnClick(item.type)"
            >{{ item.text }}</el-button
          >
        </template>
        <template-print
          v-if="state == 'REVIEWED'"
          moduleName="WORK_SHEET"
          :printTemplate="printTemplate"
        ></template-print>
      </div>
    </div>
  </div>
</template>

<script>
import TemplatePrint from "@/components/TemplatePrint";
import crudApi from "@/api/production/printJob";
import AdvancedForm from "@/components/AdvancedForm";
import importWork from "./importWork";
import {
  findConfig,
  numberToUpper,
  getSelectData,
  formatDatetime,
} from "@/utils/configuration.js";
import { _warehousePermission } from "@/utils/permission";
import bus from "@/utils/bus";
import { accMul, accAdd, accSub, accDiv } from "@/utils/math.js";
import ColumnConfig from "@/components/ColumnConfig";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { batchNo } from "@/api/sale/order.js";
import { mapGetters } from "vuex";
export default {
  name: "AddEditReview",
  components: {
    AdvancedForm,
    importWork,
    TemplatePrint,
  },
  props: {
    id: {
      type: String,
      default: "",
    },
    layerid: {
      type: String,
      default: "",
    },
    oprate: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      state: "SAVED",
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 80,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "el-icon-delete",
            handleType: "delete",
            text: "删除",
          },
        ],
      },
      add: {
        buttonList: [
          // {
          //   col: "primary",
          //   type: "importReceipt",
          //   text: "导入单据",
          //   status: ["SAVED"],
          // },
          {
            col: "primary",
            type: "save",
            text: "保存",
            status: ["SAVED"],
            btnLoading: false,
          },
          {
            col: "warning",
            type: "audit",
            btnLoading: false,
            text: "审核",
            status: ["SAVED"],
          },
          {
            col: "warning",
            type: "unreview",
            text: "反审核",
            btnLoading: false,
            status: ["REVIEWED"],
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: ["SAVED", "REVIEWED", "FINISHED", "DELETED", "EXECUTE"],
          },
          {
            col: "warning",
            type: "edit_column",
            text: "编辑列",
            status: ["SAVED", "REVIEWED", "FINISHED", "DELETED", "EXECUTE"],
          },
        ],
        buttonData: [],
        configurationUpperBak: [],
        configurationMiddleBak: [],
        configurationLowerBak: [],
        configurationUpper: [],
        configurationMiddle: [],
        configurationLower: [],
        buttonShow: false,
      },
      tableData: {
        content: [],
      },
      formData:{},
      tableInputField: {},
      configurationArr: [],
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
      },
    };
  },
  computed: {
    // 使用对象展开运算符将getters混入computed对象中
    ...mapGetters(["user"]),
  },
  created() {
    // 初始化数据
    this.initFormTableData();
    // 单据选择
    bus.$on("selectReceiptData", this.selectReceipt);
    bus.$on("refresh", this.layoutRefresh);
    this.add.buttonList = _warehousePermission(this.add.buttonList);
  },
  destroyed() {
    bus.$off("selectReceiptData");
    bus.$off("refresh");
  },
  mounted() {
    this.hanleLayoutData_add();
    //this.queryDataNum();
  },
  methods: {
    /**
     * 表格下拉选择
     */
    handleVisibleChange(val, index, rowIndex) {
      if (
        val === true &&
        this.add.configurationMiddle[index].fieldName === "batchNo"
      ) {
        this.tableData.content[rowIndex].loading = true;
        batchNo({ materialId: this.tableData.content[rowIndex].materialId })
          .then((res) => {
            if (res.success) {
              this.add.configurationMiddle[index].dataSource = res.data.content;
              this.tableData.content[rowIndex].loading = false;
            }
          })
          .catch(() => {});
      }
    },
    queryDataNum() {
      const params = {
        current: 1,
        size: 100,
      };
      crudApi.queryTask(params).then((res) => {
        if (res.success) {
          const text = `导入单据(${
            res.data.totalElements ? res.data.totalElements : 0
          })`;
          this.add.buttonList[0].text = text;
        }
      });
    },
    // 查询初始化数据
    async initFormTableData() {
      if (this.id) {
        crudApi
          .findById(this.id)
          .then((res) => {
            if (res.success) {
              const formData = res.data.content;
              this.state = formData.state;
              this.$refs["formUpper"].copyFromData(formData);
              this.$refs["formLower"].copyFromData(formData);

              // 数据表格回显
              this.tableData.content = res.data.content.workSheetDetailDtoList;
              if (formData.state != "SAVED") {
                this.initComponentEdit();
                // 表格数据操作回显操作处理,禁止删除操作列
                if (
                  this.add.configurationMiddleBak.length <
                  this.add.configurationMiddle.length
                ) {
                  this.add.configurationMiddle.splice(
                    this.add.configurationMiddle.length - 1,
                    1
                  );
                }
              } else {
                // 重置表单状态
                this.resetForm();
                // 释放操作按钮
                if (
                  this.add.configurationMiddleBak.length ==
                  this.add.configurationMiddle.length
                ) {
                  this.add.configurationMiddle.push(this.tableOperate);
                }
              }
              // 赋值原始打印参数
              this.formData = formData;
              this.printParams();
            }
          })
          .catch(() => {});
      }
    },
    // 合并补全默认的表格表单对象key(防止只输入一个数字后自动跳焦)
    tableMergeParams(item) {
      return Object.assign({}, this.tableInputField, item);
    },
    resetForm() {
      this.resetComponentEdit();
    },
    // 重置组件编辑状态
    resetComponentEdit() {
      this.resetUpdateComponentEditStatus(
        this.add.configurationUpper,
        this.add.configurationUpperBak
      );
      this.resetUpdateComponentEditStatus(
        this.add.configurationMiddle,
        this.add.configurationMiddleBak
      );
      this.resetUpdateComponentEditStatus(
        this.add.configurationLower,
        this.add.configurationMiddleBak
      );
    },
    resetUpdateComponentEditStatus(configuration, configurationBak) {
      configuration.forEach((item) => {
        configurationBak.forEach((item2) => {
          if (
            item.fieldName == item2.fieldName &&
            item.fieldName &&
            item2.fieldName
          ) {
            if (item["readonly"] != item2["readonly"]) {
              item["readonly"] = item2["readonly"];
            }
            if (item["inputType"] != item2["inputType"]) {
              item["inputType"] = item2["inputType"];
            }
          }
        });
      });
    },
    // 设置类型为不可编辑(查看弹窗中)
    initComponentEdit() {
      // 更新上部配置
      this.updateComponentEditStatus(this.add.configurationUpper);
      // 更新中部配置
      this.updateComponentEditStatus(this.add.configurationMiddle);
      // 更新下部配置
      this.updateComponentEditStatus(this.add.configurationLower);
    },
    updateComponentEditStatus(configuration) {
      configuration.forEach((item) => {
        item["readonly"] = true;
        if (
          item["inputType"] != "select" &&
          item["inputType"] != "multi-select" &&
          item["inputType"] != "operate"
        ) {
          item["inputType"] = "text";
        }
      });
    },
    /**
     *按钮列表click事件
     */
    stateLoading(type, state = true) {
      this.add.buttonList.some((v) => {
        if (v.type == type) {
          v.btnLoading = state;
        }
      });
    },
    handleClickSave(val) {
      this.stateLoading(val);
      const params = this.commonMergeParams();
      if (params === null) {
        this.stateLoading(val, false);
        return;
      }
      crudApi
        .save(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            // 初始化数据
            this.initFormTableData();
            // 弹窗提示操作成功
            this.$message.success("保存成功！");
          } else {
            this.stateLoading(val, false);
          }
        })
        .catch((e) => {
          console.log(e);
          this.stateLoading(val, false);
        });
    },
    /**
     *按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case "importReceipt":
          // 打开导入单据窗口
          this.showImportReceipt();
          break;
        case "save":
          this.handleClickSave(val);
          break;
        case "audit":
          this.handleAudit(val);
          break;
        case "unreview":
          this.handleUnreview(val);
          break;
        case "close":
          // 关闭操作
          this.$layer.close(this.layerid);
          bus.$emit("refreshTableData");
          break;
        case "edit_column":
          this.columnConfig();
          break;
      }
    },
    /**
     * 提交公共校验
     */
    commonValid() {
      const validUpper = this.$refs["formUpper"].validateFormData();
      // 表格数据校验
      if (this.tableData.content.length == 0) {
        this.showMessage("警告", "未导入单据", "warning");
      }
      if (validUpper && this.tableData.content.length > 0) {
        return true;
      }
      this.$message.warning("请输入必填项");
      return false;
    },
    commonMergeParams() {
      if (this.commonValid()) {
        const formUpperData = this.$refs["formUpper"].returnFormData();
        const formLowerData = this.$refs["formLower"].returnFormData();
        const params = Object.assign(
          {},
          formUpperData,
          formLowerData,
          this.extendParams
        );
        params["workSheetDetailDtoList"] = this.tableData.content;
        params["id"] = this.id;
        return params;
      }
      return null;
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      });
    },
    /**
     * 打开导入单据窗口
     */
    showImportReceipt() {
      this.$layer.iframe({
        content: {
          content: importWork,
          parent: this,
        },
        title: "导入工单",
        shade: true,
        shadeClose: false,
        area: defaultWindowSize(),
        maxmin: true, // 开启最大化最小化
        resize: true, // 允许拉伸
        minBtnOnly: false, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        backgroundColor: "#eee",
      });
    },
    //单据导入选择确定 处理数据
    selectReceipt(selectReceiptData) {
      console.log(selectReceiptData);
      this.tableData.content = [];
      selectReceiptData.forEach((item) => {
        const item_1 = {
          backC: item.backC,
          backCDesc: item.backCDesc,
          frontC: item.frontC,
          frontCDesc: item.frontCDesc,
          gmtCreate: "",
          gmtModified: "",
          id: "",
          illustrate: item.illustrate,
          machFinishNumber: item.machFinishNumber,
          materialName: item.materialName,
          materialQuality: item.materialQuality,
          materialSize: item.materialSize,
          materialSpec: item.materialSpec,
          open: item.open,
          partId: item.partId,
          partName: item.partName,
          pasteupType: item.pasteupType,
          pasteupTypeDesc: item.pasteupTypeDesc,
          planFinishNumber: item.planFinishNumber,
          printName: item.printName,
          printNumber: item.printNumber,
          reachFinishProduct: item.reachFinishProduct,
          reserveOne: "",
          reserveThree: "",
          reserveTwo: "",
          unit: item.unit,
          workMaterialId: item.workMaterialId,
          workPrintId: item.workPrintId,
          worksheetId: "",
        };
        this.tableMergeParams(item_1);
        this.tableData.content.push(item_1);
        const formUpperData = this.$refs.formUpper.returnFormData();
        formUpperData.workCode = item.workCode;
        formUpperData.workId = item.workId;
        formUpperData.workTime = item.workTime;
        formUpperData.prodName = item.prodName;
        formUpperData.prodNumber = item.prodNumber;
        formUpperData.ourFactoryCode = item.ourFactoryCode;
        formUpperData.publishingHouseCode = item.publishingHouseCode;
        formUpperData.prodSize = item.prodSize;
        formUpperData.prodSpec = item.prodSpec;
        formUpperData.instructionCode = item.instructionCode;
        //this.$refs["formUpper"].copyFromData(formData);
      });
    },
    /**
     * 新增订单-自定义布局数据处理
     */
    async hanleLayoutData_add() {
      var formDataUpperConfig = findConfig("1141");
      var tableDataConfig = findConfig("1142");
      var formDataLowerConfig = findConfig("1143");

      // 构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig,
      ];
      const tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      // 处理后数据(select数据+操作项添加)
      const formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      const formDataLowerConfigCopy = JSON.parse(
        JSON.stringify(formDataLowerConfig)
      );
      // 备份布局配置
      this.add.configurationUpperBak = JSON.parse(
        JSON.stringify(formDataUpperConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationMiddleBak = JSON.parse(
        JSON.stringify(tableDataConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationLowerBak = JSON.parse(
        JSON.stringify(formDataLowerConfigCopy.layoutDetailsDtos)
      );
      tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos;
      this.add.configurationLower = formDataLowerConfigCopy.layoutDetailsDtos;
      this.initTableInputParams(this.add.configurationMiddle);
      await getSelectData(this.add.configurationUpper);
      await getSelectData(this.add.configurationMiddle);

      if (this.oprate == "add") {
        setTimeout(() => {
          const formUpperData = this.$refs["formUpper"].returnFormData();
          const formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
          this.$refs["formUpper"].copyFromData(formUpperDataCopy);
        }, 300);
      }
    },
    // 初始化表单数据防止跳焦
    initTableInputParams(configuration) {
      configuration.forEach((item) => {
        if (item["inputType"] != "operate" && item["inputType"] != "text") {
          this.tableInputField[item.fieldName] = null;
        }
      });
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      if (val == "workCode") {
        this.showImportReceipt();
      }
    },
    /**
     * 单据审核
     */
    handleAudit(val) {
      this.stateLoading(val);
      const params = this.commonMergeParams(val);
      if (params == null) {
        this.stateLoading(val, false);
        return;
      }
      crudApi
        .review(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            // 初始化数据
            this.initFormTableData();
            // 弹窗提示操作成功
            this.$message.success("审核成功！");
          } else {
            this.stateLoading(val, false);
          }
        })
        .catch(() => {
          this.stateLoading(val, false);
        });
    },
    /**
     * 单据反审
     */
    handleUnreview(val) {
      this.stateLoading(val);
      const params = { id: this.id };
      crudApi
        .unReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            // 初始化数据
            this.initFormTableData();
            // 弹窗提示操作成功
            this.$message.success("反审核成功！");
          }
        })
        .catch(() => {
          this.stateLoading(val, false);
        });
    },
    /**
     * 修改table单元格(金额=数量*单价)
     */
    handleTableRowChange(row, fieldName, index, tableData) {
      if (fieldName == "currentPrice") {
        this.$set(
          row,
          "compareDifference",
          Math.abs(
            accSub(Number(row.currentPrice), Number(row.previousPeriodPrice))
          )
        );
      }
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType, index) {
      // 删除
      if (handleType == "delete") {
        this.handleDelete(row, index);
        return;
      }
    },
    // 表格删除
    handleDelete(row, index) {
      this.tableData.content = this.tableData.content.filter((item, i) => {
        return i !== index;
      });
    },
    // 上部调出/调入仓库下拉框选择
    formSelectChange(val, item) {
      console.log(val, "//");
    },
    formMiddleSelectChange(val, item) {},
    /**
     * 编辑列/表单
     */
    columnConfig() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.configurationArr,
          },
        },
        area: ["900px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
    /**
     * 编辑列后的更新
     */
    layoutRefresh() {
      this.hanleLayoutData_add();
      // 拿下拉数据
      getSelectData(this.add.configurationUpper);
      // getSelectData(this.add.configurationLower)
      // 根据单据状态重新渲染
      this.initFormTableData();
    },
    tableCellClick(row, fieldName, index) {},
    inputChange(val, item) {},
    /* 打印数据 */
    printParams() {
      this.printTemplate.main = [];
      this.printTemplate.details = [];
      // ------------打印数据start
      const printDataObj = JSON.parse(JSON.stringify(this.formData));
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.workSheetDetailDtoList)
      );
      this.printTemplate.details.forEach(item=>{
        item.frontC = item.frontC.join(',')
        item.backC = item.backC.join(',')
      })
      delete printDataObj.workSheetDetailDtoList;
      this.printTemplate.main.push(printDataObj);
      // -----------------------------打印数据end
    },
  },
};
</script>
<style lang="scss" scoped>
.vl-notify-content {
  position: relative;
}

.buttons {
  border-top: 1px solid #ccc;
  width: 100%;
  display: flex;
  justify-content: flex-start;
  padding: 5px 20px 10px;
  background-color: #e2e0e1;
  border-radius: 3px;
  margin-top: 5px;
  position: absolute;
  bottom: 0;
  left: 0;
  z-index: 999;
}

.material {
  position: absolute;
  right: 0;
  z-index: 999;
}

.documents-title {
  text-align: center;
  font-size: 24px;
  padding-bottom: 20px;
  font-weight: bold;
}

.documents-title-deleted {
  text-align: center;
  font-size: 19px;
  padding-bottom: 0px;
  padding-left: 2px;
  padding-right: 2px;
  font-weight: bold;
  color: red;
  border-width: 3px;
  border-width: initial;
  border-style: solid;
}

.app-container ::v-deep .el-divider--horizontal {
  margin: 10px 0;
}

::v-deep .el-button {
  color: #909399;
  background: #f4f4f5;
}

::v-deep .el-button:hover {
  color: #fff;
  background: #909399;
  border-color: #606266;
}

::v-deep .el-button--primary {
  border-color: transparent;
}

::v-deep .el-button--warning {
  border-color: transparent;
}
</style>
