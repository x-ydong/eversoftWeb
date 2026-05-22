<template>
  <div class="app-container">
    <div class="add">
      <!-- <div class="documents-title">
        物流单
        <span v-if="state == 'DELETED'" class="documents-title-deleted">已作废</span>
      </div>-->
      <stamp v-if="state == 'DELETED'"></stamp>
      <!-- 客户 -->
      <AdvancedForm ref="formUpper" :formName="'formUpper'" :configuration="add.configurationUpper"
        :deliveryButtonData="add.buttonData" :deliveryButtonShow="add.buttonShow" @selectChange="formSelectChange"
        @inputChange="formInputChange" />
      <div>
        <AdvancedForm ref="formMiddle" @tableBtnClick="tableBtnClick" :hide-page="true" :formName="'formMiddle'"
          :configuration="add.configurationMiddle" :tableData="tableData" :tableHeight="550" :minHeight="400"
          @row_change="rowclock" />
      </div>
      <el-divider></el-divider>
      <div style="font-size: 14px">
        <el-row>
          <el-col :span="12">
            <div class="grid-content">大写金额：{{ totalAmountUppercase }}</div>
          </el-col>
          <el-col :span="12">
            <div class="grid-content" style="text-align: right">
              运费金额合计：￥{{ totalAmount }}元
            </div>
          </el-col>
        </el-row>
      </div>
      <el-divider></el-divider>
      <!-- 下部 -->
      <AdvancedForm ref="formLower" :formName="'formLower'" :configuration="add.configurationLower"
        :deliveryButtonData="add.buttonData" :deliveryButtonShow="add.buttonShow" />
      <div style="height: 60px"></div>
      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button :loading="item.btnLoading" style="margin-top: 5px" :key="index" :type="item.col" size="mini"
            v-if="item.status.includes(state)" @click="handleBtnClick(item.type)">{{ item.text }}</el-button>
        </template>
        <template-print v-if="state == 'REVIEWED' || (state == 'SAVED' && id)" :moduleName="'TRANSPORT'"
          :printTemplate="printTemplate"></template-print>
      </div>
    </div>
  </div>
</template>

<script>
import * as transportApi from "@/api/logistics/transport";
import * as commonApi from "@/api/common";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import AdvancedForm from "@/components/AdvancedForm";
import TemplatePrint from "@/components/TemplatePrint";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import Stamp from "@/components/Stamp";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { buttonDataPermission } from "@/utils/permission";
import { accMul, accAdd, accDevide, accSub } from "@/utils/math.js";
import Material from "@/components/material";
import LogisticsOrder from "@/components/Logistics";
import bus from "@/utils/bus";
import ColumnConfig from "@/components/ColumnConfig";

export default {
  name: "AddEditReview",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Material,
    LogisticsOrder,
    TemplatePrint,
    Stamp,
  },
  props: {
    pageType: {
      type: String,
      default: "",
    },
    dataId: {
      type: String,
      default: "",
    },
    layerid: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      id: "",
      state: "SAVED",
      add: {
        buttonList: [
          {
            col: "primary",
            type: "importSaleOrder",
            text: "导入单据",
            status: ["SAVED"],
          },
          {
            col: "primary",
            type: "save",
            text: "保存",
            status: ["SAVED"],
            btnPermissionSingle: "manage:edit",
          },
          {
            col: "primary",
            type: "audit",
            text: "审核",
            status: ["SAVED"],
            btnPermissionSingle: "manage:review",
          },
          // {
          //   col: "primary",
          //   type: "autoShare",
          //   text: "自动分摊",
          //   status: ["SAVED"],
          // },
          {
            col: "primary",
            type: "unreview",
            text: "反审核",
            status: ["REVIEWED"],
            btnPermissionSingle: "manage:unreview",
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: ["SAVED", "REVIEWED", "FINISHED", "DELETED"],
          },
          {
            col: "warning",
            type: "edit_column",
            text: "编辑列",
            status: ["SAVED", "REVIEWED", "FINISHED", "DELETED"],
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
        width: 100,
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
    };
  },
  computed: {
    // 计算物料总价
    totalAmount() {
      let totalAmount = 0;
      this.tableData.content.forEach((item, index, arr) => {
        if (item.freight !== undefined && item.freight !== null)
          totalAmount = accAdd(totalAmount, item.freight);
      });
      return totalAmount;
    },
    totalAmountUppercase() {
      return numberToUpper(this.totalAmount);
    },
  },
  created() {
    this.id = this.dataId;
    // 初始化数据
    this.initFormTableData();
    bus.$on("reception", this.reception);
    bus.$on("selectedWorkOrder", this.selectedWorkOrder);
    bus.$on("selectData", this.selectedClient);
    bus.$on("refresh", this.layoutRefresh);
    // 按钮权限
    const buttonList = this.add.buttonList;
    this.add.buttonList = buttonDataPermission(
      buttonList,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("reception");
    bus.$off("selectedWorkOrder");
    bus.$off("selectData");
    bus.$off("refresh");
  },
  mounted() {
    this.hanleLayoutData_add();
    getSelectData(this.add.configurationUpper);
    getSelectData(this.add.configurationMiddle);
  },
  watch: {},
  methods: {
    rowclock(val, item) {
      // console.log(val,item);
      if (item == "pcsNumber") {
        if (val.pcsNumber == 0) {
          this.showMessage("警告", "每件数量不能为0", "warning");
        } else {
          var yu = "";
          if (val.number % val.pcsNumber !== 0) {
            yu = val.number % val.pcsNumber;
          }
          val.boxNumber = parseInt(val.number / val.pcsNumber) + "件" + yu;
        }
      }
    },
    // 下拉选择改变
    formSelectChange(val, item) {
      if (item.fieldName == "logisticsId") {
        const params = { id: val };
        this.dynamicSelect(params);
      }
    },
    // 输入框改变
    formInputChange(val, item) {
      if (
        item.fieldName == "freight" ||
        item.fieldName == "carNumber" ||
        item.fieldName == "handlingCharge" ||
        item.fieldName == "customsCharges"
      ) {
        let formUpperData = this.$refs["formUpper"].returnFormData();
        formUpperData.price =
          formUpperData.carNumber == 0
            ? 0
            : formUpperData.freight / formUpperData.carNumber || 0;
        formUpperData.amount =
          Number(formUpperData.freight || 0) +
          Number(formUpperData.handlingCharge || 0) +
          Number(formUpperData.customsCharges || 0);
        console.log(formUpperData, "formUpperData");
        this.$refs["formUpper"].copyFromData(formUpperData);
      }
    },
    dynamicSelect(params) {
      // 清掉已经选择的司机和车的数据
      const formUpperData = this.$refs["formUpper"].returnFormData();
      let formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
      formUpperDataCopy.driverId = "";
      formUpperDataCopy.carCode = "";
      this.$refs["formUpper"].copyFromData(formUpperDataCopy);
      //查司机
      transportApi
        .queryDireversByLogisticsId(params)
        .then((res) => {
          if (res.success) {
            this.add.configurationUpper.forEach((element) => {
              if (element.fieldName == "driverId") {
                element.dataSource = res.data.content;
                element.dataSourceCopy = res.data.content;
              }
            });
          }
        })
        .catch(() => { });
      //查车
      transportApi
        .queryCarsByLogisticsId(params)
        .then((res) => {
          if (res.success) {
            this.add.configurationUpper.forEach((element) => {
              if (element.fieldName == "carCode") {
                element.dataSource = res.data.content;
                element.dataSourceCopy = res.data.content;
              }
            });
          }
        })
        .catch(() => { });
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
        .catch(() => { });
    },
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        let params = { id: this.id };
        transportApi
          .transportGetById(params)
          .then((res) => {
            if (res.success) {
              // 公司id
              console.log(res, 'asdas')
              const fromData = res.data.content;
              fromData.freight = (
                fromData.freight ? fromData.freight : 0
              ).toFixed(this.priceDecimal);
              fromData.handlingCharge = (
                fromData.handlingCharge ? fromData.handlingCharge : 0
              ).toFixed(this.priceDecimal);
              fromData.customsCharges = (
                fromData.customsCharges ? fromData.customsCharges : 0
              ).toFixed(this.priceDecimal);
              fromData.amount = (fromData.amount ? fromData.amount : 0).toFixed(
                this.priceDecimal
              );
              fromData.price = (fromData.price ? fromData.price : 0).toFixed(
                this.priceDecimal
              );
              this.state = fromData.state;
              // 联动查询下来
              const params = { id: fromData.logisticsId };
              this.dynamicSelect(params);
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              fromData.transportDetailsDtoList.forEach((item) => {
                this.tableMergeParams(item);
                item.freight = (item.freight * 1).toFixed(this.priceDecimal);
                item.number = (item.number * 1).toFixed(this.numberDecimal);
                item.pcsNumber = (item.pcsNumber * 1).toFixed(
                  this.numberDecimal
                );
                this.tableData.content.push(item);
              });
              // 缓存拓展参数
              this.extendParams.workCode = fromData.workCode;
              this.extendParams.workId = fromData.workId;
              // this.extendParams.saleOrderId = fromData.saleOrderId
              // this.extendParams.saleOrderCode = fromData.saleOrderCode
              // this.extendParams.customerName = fromData.customerName
              // this.extendParams.customerId = fromData.customerId
              // 回显操作人
              // this.operateContent(fromData)
              if (fromData.state != "SAVED") {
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
              this.originalPrintData = fromData;
              this.printParams();
            }
          })
          .catch(() => { });
      }
    },
    /**
     * 打印数据
     */
    printParams() {
      this.printTemplate.main = [];
      this.printTemplate.details = [];
      //------------打印数据start
      let printDataObj = JSON.parse(JSON.stringify(this.originalPrintData));
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.transportDetailsDtoList)
      );
      delete printDataObj.transportDetailsDtoList;
      //插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase;
      this.printTemplate.main.push(printDataObj);
      //-----------------------------打印数据end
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
      console.log("selectedList", selectedList);
      // console.log(selectedList,123);
      if (selectedList.length > 0) {
        this.tableData.content.forEach((item_2) => {
          selectedList.forEach((item, index) => {
            if (item.outStorageDetailsId == item_2.outStorageDetailsId) {
              selectedList.splice(index, 1);
            }
          });
        });
        // console.log(selectedList,'selectedList');
        selectedList.forEach((item) => {
          this.tableData.content.push({
            outStorageId: item.outStorageId,
            outStorageDetailsId: item.outStorageDetailsId,
            outStorageCode: item.outStorageCode,
            contactName: item.contactName,
            saleOrderCode: item.saleOrderCode,
            workCode: item.workCode,
            contactId: item.contactId,
            materialId: item.materialId,
            cusOrderCode: item.cusOrderCode,
            cusBatchNo: item.cusBatchNo,
            address: item.address,
            materialName: item.materialName,
            kg: item.kg,
            km: item.km,
            number: (item.remainingNumber * 1).toFixed(this.numberDecimal),
            freight: (item.freight * 1).toFixed(this.priceDecimal),
            freightPay: item.freightPay,
            arriveStyle: item.arriveStyle,
            deliveryDate: item.deliveryDate,
            gmtCreate: item.gmtCreate,
            remark: item.remark,
            packStyleId: item.packStyleId,
            packStyle: item.packStyle,
            pcsNumber: (item.pcsNumber * 1).toFixed(this.numberDecimal),
            boxNumber: item.boxNumber,
            salesmanId: item.salesmanId,
          });
        });
      }
    },
    /**
     * 选择客户
     */
    selectedClient(row) {
      let formUpperData = this.$refs["formUpper"].returnFormData();
      let formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
      formUpperDataCopy.customerName = row[0].name;
      formUpperDataCopy.customerId = row[0].id;
      this.extendParams.customerName = row[0].name;
      this.extendParams.customerId = row[0].id;
      this.$refs["formUpper"].copyFromData(formUpperDataCopy);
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
        this.showMessage("警告", "未导入单据", "warning");
      }
      // 表格数据校验
      let detailValid = true;
      if (this.tableData.content.length > 0) {
        this.tableData.content.forEach((item) => {
          if (detailValid == false) {
            return;
          }
          // if (!item.freight) {
          //   this.showMessage("警告", "未填写运费", "warning")
          //   detailValid = false
          //   return
          // }
          // //校验运费
          // const freightTotal = this.$refs["formUpper"].returnFormData().freight
          // if (parseFloat(this.totalAmount) != parseFloat(freightTotal)) {
          //   this.showMessage("警告", "客户运费未填写", "warning")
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
        let params = Object.assign(
          {},
          formUpperData,
          formLowerData,
          this.extendParams
        );
        params["transportDetailsDtoList"] = this.tableData.content;
        // if (!this.id) {
        // params['resourceType'] = 'OTHER'
        // }
        params["id"] = this.id;
        params["amount"] = this.totalAmount;
        params["delList"] = this.delList;
        params["state"] = this.state;
        var v = this.add.configurationUpper.find(
          (res) => res.fieldName === "stevedore"
        );
        if (v) {
          v.dataSourceCopy.forEach((res) => {
            if (res.key === params.stevedore) {
              params.stevedore = res.label;
            }
          });
        }
        return params;
      }
      return null;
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

      let total = this.$refs.formUpper.returnFormData().amount || 0;
      let length = this.tableData.content.length;
      let selArr = this.tableData.content;
      let divisor = (((total * 1) / length) * 1).toFixed(this.amountDecimal);
      selArr.map((v) => {
        v.freight = divisor;
      });
      const params = this.commonMergeParams();
      if (params == null) {
        this.stateLoading(val, false);

        return;
      }
      transportApi
        .transportSaveOrUpdate(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            this.$message.success("保存成功！");
            // 初始化数据
            this.initFormTableData();
          } else {
            this.stateLoading(val, false);
          }
        })
        .catch(() => {
          this.stateLoading(val, false);

        });
    },
    /**
     *按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case "importSaleOrder":
          this.importSaleOrder();
          break;
        case "save":
          this.handleClickSave(val);
          break;
        case "audit":
          this.handleAudit(val);
          break;
        case "unreview":
          this.handleUnreview();
          break;
        case "close":
          this.$layer.close(this.layerid);
          bus.$emit("refreshTableData");
          break;
        case "edit_column":
          this.columnConfig();
          break;
        case "autoShare":
          this.autoShare();
          break;
      }
    },
    autoShare() {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const totalFreight = formUpperData.freight;
      if (!totalFreight) {
        this.showMessage("警告", "未填写运费", "warning");
        return;
      }
      let detailValid = true;
      this.tableData.content.forEach((item) => {
        if (!item.number) {
          this.showMessage("警告", "明细未填写数量", "warning");
          detailValid = false;
          return;
        }
      });
      if (!detailValid) {
        return;
      }
      let totalNum = 0;
      this.tableData.content.forEach((item) => {
        totalNum = accAdd(totalNum, item.number);
      });

      let totalFee = 0;
      this.tableData.content.forEach((item, index) => {
        //debugger;
        let freight = 0;
        if (this.tableData.content.length - 1 == index) {
          freight = accSub(totalFreight, totalFee);
        } else {
          const ratio = accDevide(item.number, totalNum);
          freight = accMul(totalFreight, ratio, this.amountDecimal);
          totalFee = accAdd(freight, totalFee);
        }
        item.freight = freight;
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
      transportApi
        .transportReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.$message.success("审核成功！");
            // 初始化数据
            this.initFormTableData();
          }
        })
        .catch(() => { });
    },
    /**
     * 单据反审
     */
    handleUnreview() {
      const params = { id: this.id };
      transportApi
        .transportUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.$message.success("反审核成功！");
            // 初始化数据
            this.initFormTableData();
          }
        })
        .catch(() => { });
    },
    /**
     * tabclick
     */
    handleClick() { },
    /**
     * 新增订单-自定义布局数据处理
     */
    hanleLayoutData_add() {
      //原始数据
      const formDataUpperConfig = findConfig("704");
      const tableDataConfig = findConfig("705");
      const formDataLowerConfig = findConfig("706");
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
      getSelectData(this.add.configurationMiddle);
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
    importSaleOrder() {
      this.$layer.iframe({
        content: {
          content: LogisticsOrder,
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
  // margin-bottom: 10px;
  background-color: #e2e0e1;
  border-radius: 3px;
  // margin-top: 5px;
  padding: 0 0 5px 12px;
  position: absolute;
  width: 100%;
  bottom: 0;
  left: 0;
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
