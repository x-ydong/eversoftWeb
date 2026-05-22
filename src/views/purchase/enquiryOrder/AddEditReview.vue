<template>
  <div class="app-container" v-loading="receiptLoading">
    <div class="add">
      <AdvancedForm
        ref="formUpper"
        :formName="'formUpper'"
        :configuration="add.configurationUpper"
        :deliveryButtonData="add.buttonData"
        :deliveryButtonShow="add.buttonShow"
        @chooseDialog="handleChooseDialog"
        @selectChange="formSelectChange"
      />
      <div>
        <AdvancedForm
          ref="formMiddle"
          @tableBtnClick="tableBtnClick"
          :hide-page="true"
          :formName="'formMiddle'"
          :configuration="add.configurationMiddle"
          :tableData="tableData"
          @cell_change="handleTableChange"
          :tableHeight="550"
          :minHeight="400"
        />
      </div>
      <el-divider></el-divider>
      <!-- 下部 -->
      <AdvancedForm
        ref="formLower"
        :formName="'formLower'"
        :configuration="add.configurationLower"
        :deliveryButtonData="add.buttonData"
        :deliveryButtonShow="add.buttonShow"
      />
      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button
            :loading="item.btnLoading"
            style="margin-top: 5px"
            :key="index"
            :type="item.col"
            size="mini"
            v-if="item.status.includes(state)"
            @click="handleBtnClick(item.type)"
            >{{ item.text }}</el-button
          >
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import * as enquiryApi from "@/api/purchase/enquiry";
import * as commonApi from "@/api/common";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import AdvancedForm from "@/components/AdvancedForm";
import Stamp from "@/components/Stamp";
import TemplatePrint from "@/components/TemplatePrint";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { accMul, accAdd } from "@/utils/math.js";
import Material from "@/components/material";
import WorkOrder from "@/components/WorkOrder";
import bus from "@/utils/bus";
import ColumnConfig from "@/components/ColumnConfig";
import InventoryQuery from "./inventoryQuery"; // 暂时无用
import PurchaseOrderImport from "../purchaseOrder/PurchaseOrderImport";
export default {
  name: "EnquiryOrderReceipt",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Material,
    WorkOrder,
    TemplatePrint,
    Stamp,
  },
  data() {
    return {
      id: "",
      state: "EDIT",
      receiptLoading: false,
      multiple: true,
      currentIndex: null,
      add: {
        buttonList: [
          {
            col: "primary",
            type: "importWorkOrderCode",
            text: "导入单据",
            status: ["EDIT"],
          },
          {
            col: "primary",
            type: "importMaterial",
            text: "导入物料",
            status: ["EDIT"],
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
            btnLoading: false,
            status: ["EDIT"],
          },
          {
            col: "primary",
            type: "audit",
            text: "审核",
            status: ["SAVED"],
          },
          {
            col: "primary",
            type: "unreview",
            text: "反审核",
            status: ["REVIEWED"],
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: ["EDIT","SAVED", "REVIEWED", "FINISHED", "DELETED"],
          },
          {
            col: "primary",
            type: "edit_column",
            text: "编辑列",
            status: ["EDIT","SAVED", "REVIEWED", "FINISHED", "DELETED"],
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
      materialLayerId: null,
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 150,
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
      emptyColumn: {
        visible: true,
      },
      extendParams: {},
      operateObj: {
        createPeople: "",
        gmtCreate: "",
        reviewPeople: "",
        reviewTime: "",
      },
      delList: [],
      tableInputField: {},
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
      enquiryPeopleId: "", //询价人id
      deptId: "", // 部门id
    };
  },
  created() {
    this.id = this.$route.query.id;
    // 初始化数据
    this.initFormTableData();
    bus.$on("reception", this.reception);
    bus.$on("selectedWorkOrder", this.selectedWorkOrder);
    bus.$on("refresh", this.layoutRefresh);
    bus.$on("selectPurchaseOrderData", this.selectPurchaseOrderData);
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("reception");
    bus.$off("selectedWorkOrder");
    bus.$off("selectData");
    bus.$off("refresh");
    bus.$off("selectPurchaseOrderData");
  },
  mounted() {
    this.hanleLayoutData_add();
    getSelectData(this.add.configurationUpper);
  },
  watch: {},
  methods: {
    // 下拉选择改变
    formSelectChange(val, item) {
      if (item.fieldName == "deptName") {
        this.deptId = val;
        let formUpperData = this.$refs["formUpper"].returnFormData();
        formUpperData["deptName"] = item.dataSource.filter(
          (f) => f.key == val
        )[0].label;
        this.$refs["formUpper"].copyFromData(formUpperData);
      }
      if (item.fieldName == "enquiryPeople") {
        this.enquiryPeopleId = val;
        let formUpperData = this.$refs["formUpper"].returnFormData();
        formUpperData["enquiryPeople"] = item.dataSource.filter(
          (f) => f.key == val
        )[0].label;
        this.$refs["formUpper"].copyFromData(formUpperData);
      }
    },
    // 级联选择
    deptSelectChange(deptId, fieldName, resetFields, selectedVal) {
      const params = { deptId: deptId };
      this.cascadeSelect(
        "acl/combo/deptUser",
        params,
        this.add.configurationUpper,
        fieldName,
        resetFields,
        selectedVal
      );
    },
    /**
     * url 下拉框请求
     * params 请求参数
     * configuration 布局相关配置
     * fieldName 下拉框字段名
     * resetFields 需重置下拉框字段名数组
     * selectedVal 下拉框字段选择值
     */
    cascadeSelect(
      url,
      params,
      configuration,
      fieldName,
      resetFields,
      selectedVal
    ) {
      commonApi
        .getComboCascade(url, params)
        .then((res) => {
          if (res.success) {
            configuration.forEach((item) => {
              if (resetFields.includes(item.fieldName)) {
                let formUpperData = this.$refs["formUpper"].returnFormData();
                let formUpperDataCopy = JSON.parse(
                  JSON.stringify(formUpperData)
                );
                if (selectedVal) {
                  formUpperDataCopy[fieldName] = selectedVal;
                } else {
                  formUpperDataCopy[fieldName] = "";
                }
                this.$refs["formUpper"].copyFromData(formUpperDataCopy);
                item.dataSource = [];
              }
            });
            configuration.forEach((item) => {
              if (item.fieldName == fieldName) {
                item.dataSource = res.data.content ? res.data.content : [];
                item.dataSourceCopy = item.dataSource;
                return;
              }
            });
          }
        })
        .catch(() => {});
    },
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        this.stateLoading();
        let params = { id: this.id };
        enquiryApi
          .enquiryGet(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // // 下拉框人员回显
              this.deptSelectChange(
                fromData.deptId,
                "requisitionId",
                ["requisitionId"],
                fromData.requisitionId
              );
              this.enquiryPeopleId = fromData.enquiryPeopleId;
              this.deptId = fromData.deptId;
              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              fromData.enquiryDetailsDtoList.forEach((item) => {
                this.tableMergeParams(item);
                this.tableData.content.push(item);
              });
              // 缓存拓展参数
              this.extendParams.workCode = fromData.workCode;
              this.extendParams.workId = fromData.workId;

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
              this.stateLoading(false);
              // 赋值原始打印参数
              this.originalPrintData = fromData;
            }else{
              this.stateLoading(false);
            }
          })
          .catch(() => {
            this.stateLoading(false);
          });
      }
    },
    // 合并补全默认的表格表单对象key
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
        this.add.configurationLowerBak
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
          }
          // item['readonly'] = true
        });
      });
    },
    /**
     * 赋值操作人
     */
    operateContent(fromData) {
      this.operateObj.createPeople = fromData.createPeople;
      this.operateObj.gmtCreate = fromData.gmtCreate;
      this.operateObj.reviewPeople = fromData.reviewPeople;
      this.operateObj.reviewTime = fromData.reviewTime;
    },
    // 不可编辑
    initComponentEdit() {
      this.updateComponentEditStatus(this.add.configurationUpper);
      this.updateComponentEditStatus(this.add.configurationMiddle);
      this.updateComponentEditStatus(this.add.configurationLower);
    },
    updateComponentEditStatus(configuration) {
      configuration.forEach((item) => {
        item["readonly"] = true;
        // item['inputType'] = 'text'
      });
    },
    /**
     * 工单选择返回数据
     */
    selectedWorkOrder(selectedList) {
      if (selectedList.length > 0) {
        this.tableData.content.forEach((item_2) => {
          selectedList.forEach((item, index) => {
            if (
              item.materialId == item_2.materialId &&
              item.workId == item_2.workId
            ) {
              selectedList.splice(index, 1);
            }
          });
        });
        selectedList.forEach((item) => {
          let remainingNumber = 0;
          if (item.remainingNumber && item.remainingNumber >= 0) {
            remainingNumber = item.remainingNumber;
          }
          this.tableData.content.push({
            amount: 0,
            arrivalDate: item.arrivalDate,
            materialId: item.materialId,
            materialName: item.materialName,
            number: remainingNumber,
            originalPrice: 0,
            remark: "",
            size: item.size,
            unit: item.unit,
            workCode: item.workCode,
            workId: item.workId,
            workMaterialId: item.workMaterialId,
            saleOrderDetailsId: item.saleOrderDetailsId,
            saleOrderId: item.saleOrderId,
            saleOrderCode: item.saleOrderCode,
          });
        });
      }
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
          if (!item.arrivalDate) {
            this.showMessage("警告", "未填写要求到货时间", "warning");
            detailValid = false;
            return;
          }
          // // if (!item.originalPrice) {
          // //   this.showMessage("警告", "未填写指导价", "warning");
          // //   detailValid = false;
          // //   return;
          // // }
          // if (!item.number) {
          //   this.showMessage("警告", "未填写数量", "warning");
          //   detailValid = false;
          //   return;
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
        let params = Object.assign(
          {},
          formUpperData,
          formLowerData,
          this.extendParams
        );
        params["enquiryDetailsDtoList"] = this.tableData.content;
        params["id"] = this.id || null;
        params["amount"] = this.totalAmount;
        params["delList"] = this.delList;
        params["state"] = this.state;
        params["enquiryPeopleId"] = this.enquiryPeopleId;
        params["deptId"] = this.deptId;
        return params;
      }
      return null;
    },
    stateLoading(state = true) {
      this.receiptLoading = state
    },
    /**
     *按钮列表click事件
     */
    handleClickSave(val) {
      this.stateLoading();
      const params = this.commonMergeParams();
      if (params == null) {
        this.stateLoading(false);
        return;
      }
      // return
      enquiryApi
        .enquirySave(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(false);
            this.$message.success("保存成功！");
            // 初始化数据
            this.initFormTableData();
          } else {
            this.stateLoading(false);
          }
        })
        .catch(() => {
          this.stateLoading(false);
        });
    },
    /**
     *按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case "importWorkOrderCode":
          this.importWorkOrderCode();

          break;
        case "importMaterial":
          // 打开导入物料窗口
          this.showImportMaterial();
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
          this.handleAudit();
          break;
        case "unreview":
          this.handleUnreview();
          break;
        case "close":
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
    close() {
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
     * 单据审核
     */
    handleAudit() {
      const params = this.commonMergeParams();
      if (params == null) {
        return;
      }
      this.stateLoading();
      enquiryApi
        .enquiryReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(false);
            this.$message.success("审核成功！");
            // 初始化数据
            this.initFormTableData();
          }else{
            this.stateLoading(false);
          }
        })
        .catch(() => {
          this.stateLoading(false);
        });
    },
    /**
     * 单据反审
     */
    handleUnreview() {
      this.stateLoading();
      const params = { id: this.id };
      enquiryApi
        .enquiryUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.$message.success("反审核成功！");
            // 初始化数据
            this.initFormTableData();
          }else{
            this.stateLoading(false);
          }
        })
        .catch(() => {
          this.stateLoading(false);
        });
    },
    /**
     * 打开导入物料选择
     */
    showImportMaterial() {
      this.multiple = true;
      //拿对应的dialog数据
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
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
      });
    },
    /**
     * 打开变更物料选择窗口
     */
    showChangeMaterial() {
      this.multiple = false;
      //拿对应的dialog数据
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
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
      });
    },
    // 物料选择确定
    reception(selectedList) {
      if (selectedList.length > 0) {
        if (this.multiple) {
          //导入物料
          this.tableData.content.forEach((item_2) => {
            selectedList.forEach((item, index) => {
              if (
                item.materialId == item_2.materialId &&
                item.workId == item_2.workId
              ) {
                selectedList.splice(index, 1);
              }
            });
          });
          selectedList.forEach((item) => {
            this.tableData.content.push({
              materialCode: item.code,
              arrivalDate: "",
              materialId: item.materialId,
              materialName: item.name,
              originalPrice: 0,
              remark: "",
              size: item.size,
              unit: item.unit,
            });
          });
        }
      }
      this.$layer.close(this.materialLayerId);
    },
    /**
     * tabclick
     */
    handleClick() {},
    /**
     * 新增订单-自定义布局数据处理
     */
    hanleLayoutData_add() {
      //原始数据
      const formDataUpperConfig = findConfig("62");
      const tableDataConfig = findConfig("63");
      const formDataLowerConfig = findConfig("64");
      //构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig,
      ];
      //处理后数据(select数据+操作项添加)
      let formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      let formDataLowerConfigCopy = JSON.parse(
        JSON.stringify(formDataLowerConfig)
      );
      let tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      tableDataConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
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
    },
    /**
     * 编辑列后的更新
     */
    layoutRefresh() {
      this.hanleLayoutData_add();
      //拿下拉数据
      getSelectData(this.add.configurationUpper);
      // getSelectData(this.add.configurationLower)
      // 根据单据状态重新渲染
      this.initFormTableData();
    },
    /**
     * 初始化可输入列，记录字段并赋予默认值
     */
    initTableInputParams(configuration) {
      configuration.forEach((item) => {
        if (item["inputType"] != "operate" && item["inputType"] != "text") {
          this.tableInputField[item.fieldName] = "";
        }
      });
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
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      switch (val) {
        // case 'saleOrderCode':
        //   this.importWorkOrderCode()
        //   break
        // case 'workCode':
        //   this.importWorkOrderCode()
        //   break
        case "customerId":
          this.showChooseClientSupplier();
          break;
        case "customerName":
          this.showChooseClientSupplier();
          break;
      }
    },
    showChooseClientSupplier() {
      //拿对应的dialog数据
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
        title: "选择客户",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        resize: true, //允许拉伸
      });
    },
    /**
     * 导入单据
     */
    importWorkOrderCode() {
      this.$layer.iframe({
        content: {
          content: PurchaseOrderImport,
          parent: this,
          data: {},
        },
        area: defaultWindowSize(),
        title: "导入单据",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        resize: true, //允许拉伸
      });
    },
    /**
     * 接收导入单据
     */
    selectPurchaseOrderData(selectedList) {
      if (selectedList.length > 0) {
        this.tableData.content.forEach((item_2) => {
          selectedList.forEach((item, index) => {
            if (item.reqDetailsId == item_2.reqDetailsId) {
              selectedList.splice(index, 1);
            }
          });
        });
        selectedList.forEach((item) => {
          const _item = {
            materialCode: item.code || "",
            arrivalDate: "",
            materialId: item.materialId,
            materialName: item.materialName,
            originalPrice: item.originalPrice,
            remark: item.originalPrice,
            size: item.size,
            unit: item.unit,
          };
          const _item2 = this.tableMergeParams(_item);
          this.tableData.content.push(_item2);
        });
      }
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableRowData) {
      tableRowData.content.forEach((item, index, arr) => {
        item.amount = accMul(
          item.originalPrice,
          item.number,
          this.amountDecimal
        );
      });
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
      if (row.id) {
        this.delList.push(row.id);
      }
      this.tableData.content.splice(index, 1);
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 10px;
  background-color: #e2e0e1;
  border-radius: 3px;
  margin-top: 5px;
  padding: 0 0 5px 5px;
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
</style>
