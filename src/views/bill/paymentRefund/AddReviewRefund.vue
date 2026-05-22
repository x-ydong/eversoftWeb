<template>
  <div class="app-container" v-loading="receiptLoading">
    <div class="add">
      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button :loading="item.btnLoading" style="margin-top: 5px" :key="index" :type="item.col" size="mini"
            v-if="item.status.includes(state)" @click="handleBtnClick(item.type)">{{ item.text }}</el-button>
        </template>
        <template-print v-if="state == 'REVIEWED' || (state == 'SAVED' && id)" :moduleName="'PAYMENT_BACK'"
          :printTemplate="printTemplate"></template-print>
      </div>
      <!-- <div class="documents-title">
        退款单
        <span v-if="state == 'DELETED'" class="documents-title-deleted">已作废</span>
      </div>-->
      <stamp v-if="state == 'DELETED'"></stamp>
      <!-- 相关单位 -->
      <AdvancedForm style="margin-top: 10px" ref="formUpper" :formName="'formUpper'" :configuration="add.configurationUpper"
        :deliveryButtonData="add.buttonData" :deliveryButtonShow="add.buttonShow" @chooseDialog="handleChooseDialog"
        @selectChange="handleSelectChange" />
      <div>
        <AdvancedForm ref="formMiddle" @tableBtnClick="tableBtnClick" :formName="'formMiddle'"
          :configuration="add.configurationMiddle" :tableData="tableData" @cell_change="handleTableChange"
          @row_change="handleTableRowChange" :hidePage="true" :tableHeight="550" :minHeight="400" />
      </div>
      <el-divider></el-divider>
      <div style="font-size: 14px">
        <el-row>
          <el-col :span="12">
            <div class="grid-content">大写金额：{{ totalAmountUppercase }}</div>
          </el-col>
          <el-col :span="12">
            <div class="grid-content" style="text-align: right">
              实退金额：￥{{ totalAmount }}元
            </div>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <div class="grid-content" style="text-align: right">
              异常处理：￥{{ totalUnusualAmount }}元
            </div>
          </el-col>
        </el-row>
      </div>
      <el-divider></el-divider>
      <!-- 下部 -->
      <AdvancedForm ref="formLower" :formName="'formLower'" :configuration="add.configurationLower"
        :deliveryButtonData="add.buttonData" :deliveryButtonShow="add.buttonShow" />
    </div>
  </div>
</template>

<script>
import * as paymentRefundApi from "@/api/bill/paymentRefund";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import Stamp from "@/components/Stamp";
import AdvancedForm from "@/components/AdvancedForm";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { accMul, accAdd, accDiv, accSub } from "@/utils/math.js";
import BillRefundImport from "./BillRefundImport";
import bus from "@/utils/bus";
import TemplatePrint from "@/components/TemplatePrint";
import ColumnConfig from "@/components/ColumnConfig";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { buttonDataPermission } from "@/utils/permission";
export default {
  name: "PaymentRefund",
  components: {
    AdvancedForm,
    TemplatePrint,
    Stamp,
  },
  data() {
    return {
      id:"",
      state: "EDIT",
      receiptLoading: false,
      add: {
        buttonList: [
          {
            col: "primary",
            type: "billRefundImport",
            text: "导入单据",
            status: ["EDIT"],
          },
          {
            col: "primary",
            type: "edit",
            text: "编辑",
            btnLoading: false,
            status: ["SAVED"]
          },
          {
            col: "primary",
            type: "save",
            text: "保存",
            btnLoading: false,
            status: ["EDIT"],
            btnPermissionSingle: "paymentRefund:edit",
          },
          {
            col: "primary",
            type: "audit",
            text: "审核",
            btnLoading: false,

            status: ["SAVED"],
            btnPermissionSingle: "paymentRefund:review",
          },
          {
            col: "primary",
            type: "unreview",
            text: "反审核",
            btnLoading: false,

            status: ["REVIEWED"],
            btnPermissionSingle: "paymentRefund:unreview",
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: ["EDIT","SAVED", "REVIEWED", "FINISHED", "DELETED"],
          },
          {
            col: "warning",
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
      emptyColumn: {
        visible: true,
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
      extendParams: {},
      tableInputField: {},
      delList: [],
      originalPrintData: {}, // 审核后打印数据
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
      },
      configurationArr: [],
    };
  },
  computed: {
    // 计算物料总价
    totalAmount() {
      let totalAmount = 0;
      this.tableData.content.forEach((item) => {
        totalAmount = accAdd(totalAmount, item.amount);
      });
      return accSub(accAdd(totalAmount, 0), this.totalUnusualAmount);
    },
    // 计算物料总价
    totalUnusualAmount() {
      let totalAmount = 0;
      this.tableData.content.forEach((item) => {
        totalAmount = accAdd(totalAmount, item.unusualAmount);
      });
      return accAdd(totalAmount, 0);
    },
    totalAmountUppercase() {
      return numberToUpper(this.totalAmount);
    },
  },
  created() {
    this.id = this.$route.query.id
    // 初始化数据
    this.initFormTableData();
    bus.$on("selectBillReceiptData", this.selectBillReceiptData);
    // bus.$on("selectData", this.selectedlCient)
    bus.$on("refresh", this.layoutRefresh);
    this.add.buttonList = buttonDataPermission(
      this.add.buttonList,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("selectBillReceiptData");
    bus.$off("selectData");
    bus.$off("refresh");
  },
  mounted() {
    this.hanleLayoutData_add();
    getSelectData(this.add.configurationUpper);
    getSelectData(this.add.configurationLower);
  },
  watch: {
    state(val){
      if(val == 'EDIT'){
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `付款退款编辑` })
        );
      }else{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `付款退款查看` })
        );
      }
    }
  },
  methods: {
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        let params = { id: this.id };
        this.stateLoading('init');
        paymentRefundApi
          .billRefundGetById(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              // 存储选择类数据
              this.extendParams.contactId = fromData.contactId;
              fromData.refundDetailsDtoList.forEach((item) => {
                this.tableMergeParams(item);
                this.tableData.content.push(item);
              });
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
              this.stateLoading('init', false);
              // 赋值原始打印参数
              this.originalPrintData = fromData;
              this.printParams();
            }else{
              this.stateLoading('init', false);
            }
          })
          .catch(() => {
              this.stateLoading('init', false);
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
          // if (this.id && item.fieldName == "contactId") {
          //   item["readonly"] = true;
          // }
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
     * 选择导入单据明细
     */
    selectBillReceiptData(selectedList) {
      if (selectedList.length > 0) {
        this.tableData.content.forEach((item_2) => {
          selectedList.forEach((item, index) => {
            if (item.paymentDetailsId == item_2.paymentDetailsId) {
              selectedList.splice(index, 1);
            }
          });
        });
        selectedList.forEach((item) => {
          const _item = {
            remainingAmount: item.remainingAmount,
            materialId: item.materialId,
            materialName: item.materialName,
            number: item.number,
            actualRefund: item.paymentAmount,
            amount: item.remainingAmount,
            // actualRefund: item.actualRefund,
            paymentDetailsId: item.paymentDetailsId,
            paymentId: item.paymentId,
            remark: item.remark,
            purchaseOrderCode: item.purchaseOrderCode,
            paymentCode: item.paymentCode,
            salesman: item.salesman,
            salesmanId: item.salesmanId,
            summary: item.summary,
            size: item.size,
            unit: item.unit,
            unusualAmount: 0,
            workCode: item.workCode,
            workId: item.workId,
            inStorageDetailsId: item.inStorageDetailsId,
          };
          const _item2 = this.tableMergeParams(_item);
          this.tableData.content.push(_item2);
          console.log(this.tableData, '123')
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
      let formUpperData = this.$refs["formUpper"].returnFormData();
      if (!formUpperData.contactId) {
        this.showMessage("警告", "未选择相关单位", "warning");
        return false;
      }
      // 表格数据校验
      if (this.tableData.content.length == 0) {
        this.showMessage("警告", "未添加明细数据", "warning");
        return false;
      }
      // 表格数据校验
      let detailValid = true;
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
        params["refundDetailsDtoList"] = this.tableData.content;
        params["id"] = this.id;
        params["delList"] = this.delList;
        params["state"] = this.state;
        params["amount"] = this.totalAmount;
        params["unusualAmount"] = this.totalUnusualAmount;
        return params;
      }
      return null;
    },
    stateLoading(type, state = true) {
      this.receiptLoading = state
    },
    /**
     *按钮列表click事件
     */
    handleClickSave(val) {
      this.stateLoading(val);

      const params = this.commonMergeParams();
      if (params == null) {
        this.stateLoading(val, false);

        return;
      }
      paymentRefundApi
        .billRefundSave(params)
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
        case "billRefundImport":
          // 打开导入单据窗口
          this.showBillRefundImport();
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
          break;
        case "unreview":
          this.handleUnreview(val);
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
    handleAudit(val) {
      this.stateLoading(val);

      const params = this.commonMergeParams();
      if (params == null) {
        return;
      }
      paymentRefundApi
        .billRefundReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            this.$message.success("审核成功！");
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
     * 单据反审
     */
    handleUnreview(val) {
      this.stateLoading(val);

      const params = { id: this.id };
      paymentRefundApi
        .billRefundUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            this.$message.success("反审核成功！");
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
    // 选择相关单位-级联选择
    handleSelectChange(val, item) {
      if (item.fieldName == "contactType") {
        const formUpperData = this.$refs["formUpper"].returnFormData();
        // 如果未保存过，清理表格相关数据、冲抵数据
        if (!this.id) {
          this.tableData.content = [];
          formUpperData.counteractAmount = 0;
          this.counteractAmount = 0;
          this.offsetRecordList = [];
        }
        //根据contactType查询相关单位列表
        let params = {};
        if (val == "SUPPLIER") {
          params = { contactType: "供应商" };
        } else if (val == "OUT_COMPANY") {
          params = { contactType: "外协单位" };
        } else if (val == "LOGISTICS") {
          params = { contactType: "物流单位" };
        }
        paymentRefundApi
          .getContactListBycontactType(params)
          .then((res) => {
            if (res.success) {
              this.add.configurationUpper.forEach((element) => {
                if (element.fieldName == "contactId") {
                  element.dataSource = res.data.content;
                  element.dataSourceCopy = res.data.content;
                  let formUpperData = this.$refs["formUpper"].returnFormData();
                  let formUpperDataCopy = JSON.parse(
                    JSON.stringify(formUpperData)
                  );

                  formUpperDataCopy["contactId"] = "";
                  // formUpperDataCopy["contactType"] = val
                  this.$refs["formUpper"].copyFromData(formUpperDataCopy);
                }
              });
            }
          })
          .catch(() => { });
      }
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      switch (val) {
        case "customerName":
          this.showChooseClientSupplier();
          break;
        case "contactId":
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
        title: "选择相关单位",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
      });
    },
    // /**
    //  * 选择相关单位
    //  */
    // selectedlCient(row) {
    //   let formUpperData = this.$refs["formUpper"].returnFormData()
    //   let formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData))
    //   formUpperDataCopy.customerName = row[0].name
    //   formUpperDataCopy.contactId = row[0].id
    //   this.extendParams.contactName = row[0].name
    //   this.extendParams.contactId = row[0].id
    //   this.$refs["formUpper"].copyFromData(formUpperDataCopy)
    // },
    /**
     * 打开导入单据选择
     */
    showBillRefundImport() {
      let formUpperData = this.$refs["formUpper"].returnFormData();
      if (!formUpperData.contactId) {
        this.$message.warning("请先选择相关单位类型后选择相关单位再进项导入!");
        return;
      }
      //拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: BillRefundImport,
          parent: this,
          data: {
            contactId: formUpperData.contactId,
          },
        },
        area: defaultWindowSize(),
        title: "导入单据",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, //开启最大化最小化
        resize: false, //允许拉伸
      });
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
      const formDataUpperConfig = findConfig("221");
      let tableDataConfig = findConfig("222");
      const formDataLowerConfig = findConfig("223");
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
    initTableInputParams(configuration) {
      configuration.forEach((item) => {
        if (item["inputType"] != "operate" && item["inputType"] != "text") {
          this.tableInputField[item.fieldName] = "";
        }
      });
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableData) { },
    handleTableRowChange(row, fieldName, index, tableData) { },
    initDefaultVal(fieldName, item) {
      if (!item[fieldName]) {
        item[fieldName] = 0;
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
    /**
     * 打印数据
     */
    printParams() {
      this.printTemplate.main = [];
      this.printTemplate.details = [];
      //------------打印数据start
      let printDataObj = JSON.parse(JSON.stringify(this.originalPrintData));
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.refundDetailsDtoList)
      );
      delete printDataObj.refundDetailsDtoList;
      //插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase;
      this.printTemplate.main.push(printDataObj);
      //-----------------------------打印数据end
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
