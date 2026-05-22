<template>
  <div class="app-container">
    <div class="add">
      <div class="buttons">
        <template>
          <template v-for="(item, index) in add.buttonList">
            <el-button
              v-if="item.status.includes(state)"
              :key="index"
              style="margin-top: 5px"
              :type="item.col"
              :loading="item.btnLoading"
              size="mini"
              @click="handleBtnClick(item.type)"
              >{{ item.text }}</el-button
            >
          </template>
        </template>
        <template-print
          v-if="(state == 'REVIEWED' || 'SAVED') && id"
          :module-name="'OUT_STORAGE'"
          :print-template="printTemplate"
        />
      </div>
      <stamp v-if="state == 'DELETED'" />
      <!-- 上部 -->
      <AdvancedForm
        style="margin-top: 10px"
        ref="formUpper"
        :form-name="'formUpper'"
        :configuration="add.configurationUpper"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
        @chooseDialog="handleChooseDialog"
        @selectChange="formSelectChange"
      />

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
      <div style="font-size: 14px">
        <!-- <el-row>
          <el-col :span="12">
            <div class="grid-content">大写金额：{{ totalAmountUppercase }}</div>
          </el-col>
          <el-col :span="12">
            <div class="grid-content" style="text-align: right">
              金额合计：￥{{ totalAmount }}元
            </div>
          </el-col>
        </el-row> -->
      </div>
      <!-- 下部 -->
      <AdvancedForm
        ref="formLower"
        :form-name="'formLower'"
        :configuration="add.configurationLower"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
      />
    </div>
  </div>
</template>

<script>
import * as OutStorageApi from "@/api/warehouse/outStorage";
import WordshopPicking from "@/api/product/wordshopPicking.js";
import AdvancedForm from "@/components/AdvancedForm";
import ImportReceipt from "../components/importReceipt";
import WorkQuery from "../components/workQuery";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { buttonDataPermission } from "@/utils/permission";
import Material from "@/components/material";
import bus from "@/utils/bus";
import { accMul, accAdd, accDiv } from "@/utils/math.js";
import TemplatePrint from "@/components/TemplatePrint";
import ColumnConfig from "@/components/ColumnConfig";
import Stamp from "@/components/Stamp";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { batchNo } from "@/api/sale/order.js";
export default {
  name: "WorkshopPicking",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Material,
    ImportReceipt,
    TemplatePrint,
    Stamp,
  },
  data() {
    return {
      id: "",
      state: "EDIT",
      multiple: true,
      currentIndex: null,
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 180,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "el-icon-delete",
            handleType: "delete",
            text: "删除",
          },
          {
            type: "text",
            icon: "el-icon-edit-outline",
            handleType: "change",
            text: "变更",
          },
          {
            type: "text",
            icon: "el-icon-edit-outline",
            handleType: "copy",
            text: "复制",
          },
        ],
      },
      emptyColumn: {
        visible: true,
      },
      add: {
        buttonList: [
          {
            col: "primary",
            type: "importReceipt",
            text: "导入单据",
            status: ["EDIT"],
            btnLoading: false,
          },
          {
            col: "primary",
            type: "importMaterial",
            text: "导入物料",
            status: ["EDIT"],
            btnLoading: false,
          },
          {
            col: "",
            type: "edit",
            text: "编辑",
            btnLoading: false,
            status: ["SAVED"],
          },
          {
            col: "primary",
            type: "save",
            text: "保存",
            status: ["EDIT"],
            btnPermissionSingle: "workshopPicking:prodEdit",
            btnLoading: false,
          },
          {
            col: "warning",
            type: "audit",
            text: "审核",
            status: ["SAVED"],
            btnPermissionSingle: "workshopPicking:prodReview",
            btnLoading: false,
          },
          {
            col: "warning",
            type: "unreview",
            text: "反审核",
            status: ["FINISHED", "REVIEWED"],
            btnPermissionSingle: "workshopPicking:prodUnreview",
            btnLoading: false,
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: ["EDIT", "SAVED", "REVIEWED", "FINISHED", "DELETED"],
            btnLoading: false,
          },
          {
            col: "warning",
            type: "edit_column",
            text: "编辑列",
            status: ["EDIT", "SAVED", "REVIEWED", "FINISHED", "DELETED"],
            btnLoading: false,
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
      addRowTableData: {},
      delList: [],
      tableInputField: {},
      resourceType: "其他",
      originalPrintData: {}, // 审核后打印数据
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
      },
      configurationArr: [],
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
    };
  },
  created() {
    this.id = this.$route.query.id;
    // 初始化数据
    this.initFormTableData();
    // 物料选择
    bus.$on("reception", this.reception);
    // 单据选择
    bus.$on("selectReceiptData", this.selectReceipt);
    bus.$on("refresh", this.layoutRefresh);
    bus.$on("selectWorkData", this.selectWorkData);
    this.add.buttonList = buttonDataPermission(
      this.add.buttonList,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    // 关闭bus时间监听，防止事件多次注册，回调异常
    bus.$off("reception");
    bus.$off("selectReceiptData");
    bus.$off("refresh");
    bus.$off("selectWorkData");
  },
  mounted() {
    this.hanleLayoutData_add();
    getSelectData(this.add.configurationUpper);
    getSelectData(this.add.configurationMiddle);
    this.queryDataNum();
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
      WordshopPicking.outStorageReception(params).then((res) => {
        if (res.success) {
          const text = `导入单据(${
            res.data.totalElements ? res.data.totalElements : 0
          })`;
          this.add.buttonList[0].text = text;
        }
      });
    },

    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        WordshopPicking.GetById(this.id)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // 数据表格回显
              this.tableData.content =
                res.data.content.materialConfigDetailsDtoList;
              this.delList = [];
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
              // 赋值原始打印参数
              this.originalPrintData = fromData;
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
        if (item["inputType"] != "select" && item["inputType"] != "operate") {
          item["inputType"] = "text";
        }
      });
    },
    /**
     保存
     */
    handleClickSave(val) {
      this.stateLoading(val);
      const params = this.commonMergeParams();
      if (params === null) {
        this.stateLoading(val, false);
        return;
      }
      WordshopPicking.saveReceipts(params)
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
          }
        })
        .catch((e) => {
          this.stateLoading(val, false);
        });
    },
    /**
     *按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case "importMaterial":
          // 打开导入物料窗口
          this.showImportMaterial();
          bus.$emit("refresh");
          break;
        case "importReceipt":
          // alert("importReceipt")
          // 打开导入单据窗口
          this.showImportReceipt();
          break;
        case "edit":
          //编辑
          this.state = "EDIT";
          // 重置表单状态
          this.resetForm();
          // 释放操作按钮
          if (
            this.add.configurationMiddleBak.length ==
            this.add.configurationMiddle.length
          ) {
            this.add.configurationMiddle.push(this.tableOperate);
          }
          break;
        case "save":
          this.handleClickSave(val);
          break;
        case "audit":
          this.handleAudit(val);
          bus.$emit("refresh");
          break;
        case "unreview":
          this.handleUnreview(val);
          bus.$emit("refresh");
          break;
        case "close":
          // 关闭操作
          if (this.state == "EDIT") {
            this.$confirm("单据编辑中,确认关闭？").then((_) => {
              this.close();
            });
          } else {
            this.close();
          }
          break;
        case "edit_column":
          this.columnConfig();
          break;
      }
    },
    // 关闭标签页
    close(){
      this.$store
        .dispatch("tagsView/delView", this.$route)
        .then(({ visitedViews }) => {
          const latestView = visitedViews.slice(-1)[0];
          if (latestView) {
            this.$router.push(latestView);
          } else {
            this.$router.push("/");
          }
        });
    },
    /**
     * 提交公共校验
     */
    commonValid() {
      const validUpper = this.$refs["formUpper"].validateFormData();
      const validMiddle = this.$refs["formMiddle"].validateFormData();
      const validLower = this.$refs["formLower"].validateFormData();
      // 表格数据校验
      if (this.tableData.content.length == 0) {
        this.showMessage("警告", "未导入物料数据", "warning");
      }
      // 表格数据校验
      let detailValid = true;
      if (this.tableData.content.length > 0) {
        this.tableData.content.forEach((item) => {
          if (detailValid == false) {
            return;
          }
          if (!item.number) {
            this.showMessage("警告", "未填写数量", "warning");
            detailValid = false;
            return;
          }
          // if (!item.locationId) {
          //   this.showMessage("警告", "未选择库位", "warning")
          //   detailValid = false
          //   return
          // }
        });
      }
      if (
        validUpper &&
        validMiddle &&
        validLower &&
        this.tableData.content.length > 0 &&
        detailValid
      ) {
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
        params["materialConfigDetailsDtoList"] = this.tableData.content;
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
     * 打开物料窗口
     */
    showImportMaterial() {
      this.multiple = true;
      // 拿对应的dialog数据
      this.layerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: { multiple: this.multiple },
        },
        area: ["1000px", "740px"],
        title: "导入物料",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1000, 740),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    /**
     * 打开变更物料选择窗口
     */
    showChangeMaterial() {
      this.multiple = false;
      // 拿对应的dialog数据
      this.materialLayerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: { multiple: this.multiple },
        },
        area: ["1000px", "740px"],
        title: "导入物料",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1000, 740),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    /**
     * 打开导入单据窗口
     */
    showImportReceipt() {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      // if (!formUpperData.contactId && (this.titleName === "销售" || this.titleName === "外协" || this.titleName === "采退")) {
      //    this.$message.warning("请先选择相关单位!")
      //    return
      // }
      // 构建传参
      let contactType = "";
      switch (this.titleName) {
        case "销售":
          contactType = "客户";
          break;
        case "采退":
          contactType = "供应商";
          break;
        case "外协":
          contactType = "外协";
          break;
      }
      // 拿对应的dialog数据
      const storageType = "out";
      this.layerId = this.$layer.iframe({
        content: {
          content: ImportReceipt,
          parent: this,
          data: {
            storageStyle: this.titleName,
            storageType: storageType,
            contactId: formUpperData.contactId || null,
            contactType: contactType || null,
          },
        },
        area: defaultWindowSize(),
        title: "导入单据",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    selectReceipt(selectReceiptData) {
      // 处理数据
      this.selectReception(selectReceiptData);
    },
    // 物料选择确定
    reception(selectedList) {
      console.log(selectedList, "物料导入确定");
      if (selectedList.length > 0) {
        if (this.multiple) {
          selectedList.forEach((item) => {
            console.log(item);
            const _item = {
              brand: item.brand,
              brandId: item.brandId,
              materialCode: item.code,
              materialId: item.materialId,
              number: item.number,
              size: item.size,
              unit: item.unit,
              materialName: item.name,
              id: null,
              resourceDetailsId: item.resourceDetailsId || null,
            };
            const _item2 = this.tableMergeParams(_item);
            this.tableData.content.push(_item2);
          });
        } else {
          if (this.titleName == "生产领料") {
            // 变更物料
            this.tableData.content[this.currentIndex].materialId =
              selectedList[0].materialId;
            this.tableData.content[this.currentIndex].materialName =
              selectedList[0].name;
            this.tableData.content[this.currentIndex].size =
              selectedList[0].size;
            this.tableData.content[this.currentIndex].unit =
              selectedList[0].unit;
          }
        }
      }
      this.$layer.close(this.layerId);
    },
    toFixed(num, s) {
      var times = Math.pow(10, s);
      var des = num * times + 0.5;
      des = parseInt(des, 10) / times;
      return des + "";
    },
    // 单据导入选择确定
    selectReception(selectedList) {
      // console.log(selectedList, '单据导入确定')
      if (selectedList.length > 0) {
        this.tableData.content.forEach((item_2, index, arr) => {
          selectedList.forEach((item, index, arr) => {
            if (item.resourceDetailsId == item_2.resourceDetailsId) {
              selectedList.splice(index, 1);
            }
          });
        });
        const priceDecimal = localStorage.getItem("priceDecimal");
        const amountDecimal = localStorage.getItem("amountDecimal");
        selectedList.forEach((item) => {
          const _item = {
            materialCode: item.materialCode,
            materialId: item.materialId,
            materialName: item.materialName,
            number: item.remainingNumber,
            remark: item.remark,
            saleOrderCode: item.saleOrderCode,
            saleOrderId: item.saleOrderId,
            resourceType: item.resourceType,
            workId: item.workId,
            size: item.size,
            unit: item.unit,
            workCode: item.workCode,
            resourceDetailsId: item.resourceDetailsId,
          };
          if (!_item.taxRate) {
            _item.taxRate = 0;
          }
          // 不管有多少 只取最后一个resourceType，作为此单的，如果不选择单据，就默认 “其他”类型
          this.resourceType = item.resourceType;
          const _item2 = this.tableMergeParams(_item);
          this.tableData.content.push(_item2);
        });
        //
        if (
          this.titleName === "销售" ||
          this.titleName === "外协" ||
          this.titleName === "采退"
        ) {
          const formUpperData = this.$refs["formUpper"].returnFormData();
          formUpperData.contactId = selectedList[0].contactId;
          this.$refs["formUpper"].copyFromData(formUpperData);
        }
      }
      this.$layer.close(this.layerId);
    },
    /**
     * 新增订单-自定义布局数据处理
     */
    hanleLayoutData_add() {
      // 原始数据
      const formDataUpperConfig = findConfig("1030");
      const tableDataConfig = findConfig("1031");
      const formDataLowerConfig = findConfig("1032");
      // 构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig,
      ];
      const tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      tableDataConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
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
      this.add.configurationLower = formDataLowerConfig.layoutDetailsDtos;
      this.initTableInputParams(this.add.configurationMiddle);
    },
    // 初始化表单数据防止跳焦
    initTableInputParams(configuration) {
      configuration.forEach((item) => {
        if (item["inputType"] != "operate" && item["inputType"] != "text") {
          this.tableInputField[item.fieldName] = "";
        }
      });
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      // 拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: ChooseClientSupplier,
          parent: this,
          data: {
            funcType: "client",
            enabled: 1,
          },
        },
        area: defaultWindowSize(),
        title: "新增订单",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    /**
     * 单据审核
     */
    handleAudit(val) {
      this.stateLoading(val);
      const params = this.commonMergeParams();
      if (params == null) {
        this.stateLoading(val, false);
        return;
      }
      WordshopPicking.auditReceipts(params)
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
      WordshopPicking.unreView(params.id)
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
      switch (fieldName) {
        case "price": // 判断不含税单价
          // 通过不含税价计算含税价
          this.computeAmountByPrice(row, fieldName, index, tableData);
          break;
        // case "taxPrice": // 判断含税单价
        //   // 通过含税价计算含税单价
        //   this.computeAmountByTaxPrice(row, fieldName, index, tableData)
        //   break
        case "number": // 判断是数量
          // 根据条件判断调用那个方法或者return
          this.computeAmountByPrice(row, fieldName, index, tableData);
          this.computeAmountByTaxPrice(row, fieldName, index, tableData);
          break;
        case "taxRate": // 判断是税率
          this.computeAmountByPrice(row, fieldName, index, tableData);
          break;
        case "locationId":
          const tmp = this.$refs["formUpper"].returnFormData();
          if (!tmp.warehouseId) {
            this.$message.warning("请先选择仓库");
            row[fieldName] = "";
            return;
          }
          break;
      }
    },
    // 通过含税单价计算含税总价、不含税单价、总价
    computeAmountByTaxPrice(row, fieldName, index, tableData) {
      // 含税总价
      row.taxAmount = accMul(row.taxPrice, row.number, this.amountDecimal);
      // 不含税单价
      row.price = accDiv(
        row.taxPrice,
        accAdd(1, accDiv(row.taxRate, 100)),
        this.amountDecimal
      );
      // 不含税总价
      row.amount = accDiv(
        row.taxAmount,
        accAdd(1, accDiv(row.taxRate, 100)),
        this.amountDecimal
      );
    },
    // 通过不含税单价计算不含税总价、含税单价、总价
    computeAmountByPrice(row, fieldName, index, tableData) {
      // 不含税总价
      row.amount = accMul(row.price, row.number, this.amountDecimal);
      // 含税单价
      row.taxPrice = accMul(
        row.price,
        accAdd(1, accDiv(row.taxRate, 100)),
        this.amountDecimal
      );
      // 含税总价
      row.taxAmount = accMul(
        row.amount,
        accAdd(1, accDiv(row.taxRate, 100)),
        this.amountDecimal
      );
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
      // 变更
      if (handleType == "change") {
        this.currentIndex = index;
        this.showChangeMaterial();
        return;
      }
      if (handleType == "copy") {
        this.copylist(row);
        return;
      }
    },
    // 复制生产领料中间部分的一条记录
    copylist(row) {
      let list = {};
      list = JSON.parse(JSON.stringify(row));
      delete list.batchNo;
      delete list.number;
      delete list.id;
      this.tableData.content.push(this.tableMergeParams(list));
    },
    // 表格删除
    handleDelete(row, index) {
      this.tableData.content.forEach((item) => {
        if (item.materialId == row.materialId) {
          if (row.id) {
            this.delList.push(row.id);
          }
        }
      });
      this.tableData.content.splice(index, 1);
    },
    // 上部调出/调入仓库下拉框选择
    formSelectChange(val, item) {
      console.log(val, item, "歘");
      switch (item.fieldName) {
        case "pickerDeptId": // 判断是部门
          const params = { deptId: val };
          // 调用方法查出所有领料人
          OutStorageApi.querypeople(params)
            .then((res) => {
              if (res.success) {
                this.add.configurationUpper.forEach((element) => {
                  if (element.fieldName == "pickerId") {
                    element.dataSource = res.data.content;
                    element.dataSourceCopy = res.data.content;

                    this.$refs["formUpper"].returnFormData().pickerId = "";
                  }
                });
              }
            })
            .catch(() => {});
          break;
      }
    },
    formMiddleSelectChange(val, item) {
      // TODU  待完善事件
      // debugger
      // this.add.configurationUpper.forEach((element) => {
      //   if (element.fieldName == "warehouseId") {
      //     if (element.dataSource.length <= 0) {
      //       console.log(this.tableData)
      //       this.showMessage("警告", "选择库位前请先选择仓库", "success")
      //     }
      //   }
      // })
    },
    /**
     * 打印数据
     */
    printParams() {
      this.printTemplate.main = [];
      this.printTemplate.details = [];
      // ------------打印数据start
      const printDataObj = JSON.parse(JSON.stringify(this.originalPrintData));
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.outStorageDetailsDtoList)
      );
      delete printDataObj.outStorageDetailsDtoList;
      // 插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase;
      this.printTemplate.main.push(printDataObj);
      // -----------------------------打印数据end
    },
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
    tableCellClick(row, fieldName, index) {
      // console.log(row, fieldName, index)
      // console.log(this.tableData.content)
      if (fieldName === "workCode") {
        this.$layer.iframe({
          content: {
            content: WorkQuery,
            parent: this,
            data: {
              index: index,
            },
          },
          area: defaultWindowSize(),
          title: "工单查询",
          shade: true,
          shadeClose: false,
          offset: iframeLocation(),
          maxmin: true, // 开启最大化最小化
          minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
          resize: true, // 允许拉伸
          cancel: () => {},
        });
      }
    },
    selectWorkData(selectData, index) {
      this.tableData.content[index].workCode = selectData.code;
      this.tableData.content[index].workId = selectData.id;
      this.tableData.content[index].id = selectData.id;
      console.log(this.tableData.content[index]);
    },
    stateLoading(type, state = true) {
      this.add.buttonList.some((v) => {
        if (v.type == type) {
          if (state == true) {
            v.btnLoading = state;
          } else {
            setTimeout(() => {
              v.btnLoading = state;
            }, 1000);
          }
        }
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  // margin-bottom: 10px;
  // padding-bottom: 20px;
  background-color: #e2e0e1;
  border-radius: 3px;
  // margin-top: 5px;
  padding: 0 0 5px 12px;
  position: sticky;
  width: 100%;
  top: 0px;
  left: 0;
  z-index: 4;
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
