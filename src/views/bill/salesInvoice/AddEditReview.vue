<template>
  <div class="app-container" v-loading="receiptLoading">
    <div class="add">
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
        <!-- 上查 -->
        <el-popover
          v-if="state == 'REVIEWED' || (state == 'SAVED' && id)"
          ref="showUpSearch"
          v-model="showUpPopover"
          placement="bottom"
          width="140"
          trigger="click"
          @show="showUpList"
        >
          <el-cascader-panel
            ref="upCascaderRef"
            :options="upOrderList"
            @expand-change="handleUpExpandChange"
            @change="clickUpOrder"
          ></el-cascader-panel>
          <el-button
            style="margin: 5px 0px 0px 10px"
            slot="reference"
            size="mini"
            type="primary"
          >上查</el-button>
        </el-popover>
        <!-- 下查 -->
        <el-popover
          v-if="state == 'REVIEWED'"
          ref="showDownSearch"
          v-model="showDownPopover"
          placement="bottom"
          width="140"
          trigger="click"
          @show="showDownList"
        >
          <el-cascader-panel
            ref="downCascaderRef"
            :options="downOrderList"
            @expand-change="handleDownExpandChange"
            @change="clickDownOrder"
          ></el-cascader-panel>
          <el-button
            style="margin: 5px 0px 0px 10px"
            slot="reference"
            size="mini"
            type="primary"
          >下查</el-button>
        </el-popover>
        <template-print
          v-if="state == 'REVIEWED' || (state == 'SAVED' && id)"
          :module-name="'INVOICE'"
          :print-template="printTemplate"
        />
      </div>
      <!-- <div class="documents-title">发票管理</div> -->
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

      <!-- 中部 -->
      <div>
        <AdvancedTable
          ref="formMiddle"
          :hide-page="true"
          :form-name="'formMiddle'"
          :configuration="add.configurationMiddle"
          :table-data="tableData"
          :table-height="300"
          :min-height="300"
          :loading="loading"
          @tableBtnClick="tableBtnClick"
          @cell_change="handleTableChange"
          @row_change="handleTableRowChange"
        />
      </div>
      <el-divider />
      <div style="font-size: 14px">
        <el-row>
          <el-col :span="12">
            <div class="grid-content">大写金额：{{ totalAmountUppercase }}</div>
          </el-col>
          <el-col :span="12">
            <div class="grid-content" style="text-align: right">
              金额合计：￥{{ totalAmount }}元
            </div>
          </el-col>
        </el-row>
      </div>
      <el-divider />

      <!-- 下部 -->
      <AdvancedForm
        ref="formLower"
        :form-name="'formLower'"
        :configuration="add.configurationLower"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
      />
      <!-- <el-divider></el-divider> -->
      <!-- <div>
        <el-row :gutter="24">
          <el-col :span="12">
            <div class="grid-content bg-purple">制单人：{{operateObj.createPeople}}</div>
          </el-col>
          <el-col :span="12">
            <div class="grid-content bg-purple">制单时间：{{operateObj.gmtCreate}}</div>
          </el-col>
        </el-row>
        <el-row :gutter="24" style="margin-top: 10px">
          <el-col :span="12">
            <div class="grid-content bg-purple">审核人：{{operateObj.reviewPeople}}</div>
          </el-col>
          <el-col :span="12">
            <div class="grid-content bg-purple">审核时间：{{operateObj.reviewTime}}</div>
          </el-col>
        </el-row>
      </div>-->
    </div>
  </div>
</template>

<script>
import * as commonApi from "@/api/common";
import AdvancedForm from "@/components/AdvancedForm";
import Stamp from "@/components/Stamp";
import TemplatePrint from "@/components/TemplatePrint";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import * as invoiceApi from "@/api/bill/invoice.js";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { buttonDataPermission, buttonPermission } from "@/utils/permission";
import { accMul, accAdd, accDevide, accDiv, accSub } from "@/utils/math.js";
import Import from "./Import.vue";
import WorkOrder from "@/components/WorkOrder";
import bus from "@/utils/bus";
import ColumnConfig from "@/components/ColumnConfig";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import AdvancedTable from "@/components/AdvancedTable";
import { getErpSettingData } from "@/api/system/sys";

// 供应商
import { getCustomers } from "@/api/base/supplier";
// 销售单,订单
import { customerName } from "@/api/paperWork/rollCut";
// 物流公司
import { getLogistics } from "@/api/logistics/manage";
// 外协单位
import { getOutSourcer } from "@/api/base/outsourcer";

export default {
  name: "InvoiceReceipt",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Import,
    WorkOrder,
    TemplatePrint,
    Stamp,
    AdvancedTable,
  },
  data() {
    return {
      id: "",
      state: "EDIT",
      receiptLoading: false,
      add: {
        buttonList: [
          {
            col: "primary",
            type: "importOrder",
            text: "导入单据",
            status: ["EDIT"],
          },
          {
            col: "primary",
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
            btnLoading: false,
            btnPermissionSingle: "invoice:edit",
          },
          {
            col: "primary",
            type: "audit",
            text: "审核",
            btnLoading: false,
            status: ["SAVED"],
            btnPermissionSingle: "invoice:review",
          },
          {
            col: "primary",
            type: "unreview",
            text: "反审核",
            btnLoading: false,

            status: ["REVIEWED"],
            btnPermissionSingle: "invoice:unreview",
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: ["EDIT", "SAVED", "REVIEWED", "FINISHED", "DELETED"],
          },
          {
            col: "warning",
            type: "edit_column",
            text: "编辑列",
            status: ["EDIT", "SAVED", "REVIEWED", "FINISHED", "DELETED"],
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
      extendParams: {},
      operateObj: {
        createPeople: "",
        gmtCreate: "",
        reviewPeople: "",
        reviewTime: "",
      },
      delList: [],
      loading: false,
      onfigurationArr: [],
      originalPrintData: {}, // 审核后打印数据
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
      },
      emptyColumn: {
        visible: true,
      },
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
      paymentCollectionProcess: [
        // 对应系统设置 ERP设置 里的收款流程
        "订单-销售发票-收款单",
        "订单-对账单-销售发票-收款单",
        "出库单-销售发票-收款单",
        "出库单-对账单-销售发票-收款单单",
      ],
      // 上下查数据列
      showUpPopover: false,
      showDownPopover: false,
      // 上查数据列表
      upOrderList: [
        {
          value: '销售出库',
          label: '销售出库',
          children: []
        }
      ],
      // 下查数据列表
      downOrderList: [
        {
          value: '收款单',
          label: '收款单',
          children: []
        }
      ],
    };
  },
  computed: {
    // 计算物料总价
    totalAmount() {
      let totalAmount = 0;
      this.tableData.content.forEach((item, index, arr) => {
        totalAmount = parseFloat(
          accAdd(totalAmount, item.invoiceAmount).toFixed(
            this.amountDecimal || 10
          )
        );
      });
      return totalAmount;
    },
    totalAmountUppercase() {
      return numberToUpper(this.totalAmount);
    },
  },
  watch: {
    state(val) {
      if (val == "EDIT") {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `发票管理编辑` })
        );
      } else {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `发票管理查看` })
        );
      }
    },
  },
  created() {
    this.id = this.$route.query.id;
    // 初始化数据
    this.initFormTableData();
    bus.$on("selectOrderData2", this.reception);
    bus.$on("selectedWorkOrder", this.selectedWorkOrder);
    bus.$on("selectData", this.selectedClient);
    bus.$on("refresh", this.layoutRefresh);
    this.add.buttonList = buttonDataPermission(
      this.add.buttonList,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
    bus.$off("selectedWorkOrder");
    bus.$off("selectData");
    bus.$off("selectOrderData2");
  },
  mounted() {
    this.hanleLayoutData_add();
    this.getErpSettingDataFn();
  },
  methods: {
    // 获取上查数据
    showUpList() {
      this.$refs.showUpSearch.width = 'auto';
      this.$refs.showUpSearch.$refs.popper.style.width = 'auto';
    },
    // 获取下查数据
    showDownList() {
      this.$refs.showDownSearch.width = 'auto';
      this.$refs.showDownSearch.$refs.popper.style.width = 'auto';
    },
    async handleUpExpandChange(arr) {
      let query = {
        checkType: 'up',
        id: this.id,
      }
      const res = await invoiceApi.getDownUpData(query);
      if (res.success) {
        if (res.data.content.length > 0) {
          res.data.content.forEach(item => {
            item.label = item.code;
            item.value = item.id;
          })
          this.$set(this.upOrderList[0], 'children', res.data.content);
        }
      }
    },
    // 点击单据跳转
    async clickUpOrder(items) {
      if (items.length == 2) {
        let query = {titleName: "销售", id: items[1]};
        const route = this.$store.state.tagsView.visitedViews.find(
          (item) => item.name == "OutStorageReceipt"
        );
        if (route) {
          if (route.title.indexOf("编辑") !== -1) {
            this.$confirm("已打开的单据正在编辑中，是否放弃保存？", "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
            })
              .then(() => {
                this.$store
                  .dispatch("tagsView/delView", route)
                  .then(({ visitedViews }) => {
                    this.$router.push({ name: "OutStorageReceipt", query });
                  });
              })
              .catch(() => {
                //取消就跳转到已经打开的单据
                this.$router.push(route);
              });
          } else {
            this.$store
              .dispatch("tagsView/delView", route)
              .then(({ visitedViews }) => {
                this.$router.push({ name: "OutStorageReceipt", query });
              });
          }
        } else {
          this.$router.push({ name: "OutStorageReceipt", query });
        }
      }
      // 取消选中
      this.$refs.upCascaderRef.clearCheckedNodes();
    },
    async handleDownExpandChange(arr) {
      let query = {
        checkType: 'down',
        id: this.id,
      }
      const res = await invoiceApi.getDownUpData(query);
      if (res.success) {
        if (res.data.content.length > 0) {
          res.data.content.forEach(item => {
            item.label = item.code;
            item.value = item.id;
          })
          this.$set(this.downOrderList[0], 'children', res.data.content);
        }
      }
    },
    // 点击单据跳转
    async clickDownOrder(items) {
      if (items.length == 2) {
        let query = {receiveType: "正式", id: items[1]};
        const route = this.$store.state.tagsView.visitedViews.find(
          (item) => item.name == 'ProceedsReceipt'
        );
        if(route){
          if (route.title.indexOf('编辑') !== -1) {
            this.$confirm("已打开的单据正在编辑中，是否放弃保存？", "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
            })
              .then(() => {
                this.$store
                  .dispatch("tagsView/delView", route)
                  .then(({ visitedViews }) => {
                    this.$router.push({ name: "ProceedsReceipt", query });
                  });
              }) .catch(() => {
                //取消就跳转到已经打开的单据
                this.$router.push(route);
              });
          }else{
            this.$store
              .dispatch("tagsView/delView", route)
              .then(({ visitedViews }) => {
                this.$router.push({ name: "ProceedsReceipt", query });
              });
          }
        }else{
          this.$router.push({ name: "ProceedsReceipt", query });
        }
      }
      // 取消选中
      this.$refs.downCascaderRef.clearCheckedNodes();
    },
    async getErpSettingDataFn() {
      try {
        const res = await getErpSettingData();
        if (res.success) {
          const v = res.data.content.filter(
            (item) => item.sysKey === "收款流程"
          );
          const sysValue = Number(v[0].sysValue) - 1;
          const sysKey = this.paymentCollectionProcess[sysValue];
          
          let invoiceResource = "";
          if (Number(v[0].sysValue) === 1 || Number(v[0].sysValue) === 3) {
            invoiceResource = sysKey.split("-")[0];
          }

          if (Number(v[0].sysValue) === 2 || Number(v[0].sysValue) === 4) {
            invoiceResource = sysKey.split("-")[1];
          }

          this.$nextTick(() => {
            this.$refs["formUpper"].copyFromData({
              redBlue: "蓝头",
              invoiceResource,
            });
          });
        }
      } catch (e) {
        this.$nextTick(() => {
          this.$refs["formUpper"].copyFromData({
            redBlue: "蓝头",
          });
        });
      }
    },
    // 下拉选择改变
    formSelectChange(val, item) {
      if (item.fieldName == "deptId") {
        const params = { id: val };
        this.deptSelectChange(val, "id", ["id"]);
      }
      // 选择来源为物流单时，隐藏一些字段
      const layout_arr = [
        "materialName",
        "size",
        "unit",
        "number",
        "taxPrice",
        "taxRate",
        "saleOrderCode",
      ];
      if (val === "物流单") {
        for (const i in this.add.configurationMiddle) {
          if (layout_arr.includes(this.add.configurationMiddle[i].fieldName)) {
            this.add.configurationMiddle[i].visible = false;
          }
        }
      }
      this.switchInvoiceResource(val);
    },
    // 发票来源选择触发发票抬头
    switchInvoiceResource(val) {
      switch (val) {
        case "采购入库单":
          getCustomers().then((res) => {
            if (res.success) {
              this.add.configurationUpper.forEach((item) => {
                if (item.fieldName == "invoiceTitle") {
                  this.$set(item, "dataSource", res.data.content);
                  this.$set(item, "dataSourceCopy", res.data.content);
                }
              });
            }
          });
          break;
        case "销售出库单":
          customerName().then((res) => {
            console.log("销售出库单", this.add.configurationUpper, res);
            if (res.success) {
              this.add.configurationUpper.forEach((item) => {
                if (item.fieldName == "invoiceTitle") {
                  this.$set(item, "dataSource", res.data.content);
                  this.$set(item, "dataSourceCopy", res.data.content);
                }
              });
            }
          });
          break;
        case "物流单":
          getLogistics().then((res) => {
            if (res.success) {
              this.add.configurationUpper.forEach((item) => {
                if (item.fieldName == "invoiceTitle") {
                  this.$set(item, "dataSource", res.data.content);
                  this.$set(item, "dataSourceCopy", res.data.content);
                }
              });
            }
          });
          break;
        case "订单":
          customerName().then((res) => {
            if (res.success) {
              this.add.configurationUpper.forEach((item) => {
                if (item.fieldName == "invoiceTitle") {
                  this.$set(item, "dataSource", res.data.content);
                  this.$set(item, "dataSourceCopy", res.data.content);
                }
              });
            }
          });
          break;
        case "外协回单":
          getOutSourcer().then((res) => {
            if (res.success) {
              this.add.configurationUpper.forEach((item) => {
                if (item.fieldName == "invoiceTitle") {
                  this.$set(item, "dataSource", res.data.content);
                  this.$set(item, "dataSourceCopy", res.data.content);
                }
              });
            }
          });
          break;
      }
      getSelectData(this.add.configurationUpper);
    },

    // 级联选择
    deptSelectChange(deptId, fieldName, resetFields, selectedVal) {
      const params = { id: deptId };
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
                const formUpperData = this.$refs["formUpper"].returnFormData();
                const formUpperDataCopy = JSON.parse(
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
        this.receiptLoading = true;
        const params = { id: this.id };
        invoiceApi
          .invoiceFindById(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // // 下拉框人员回显
              this.deptSelectChange(fromData.deptId, "id", ["id"], fromData.id);
              this.switchInvoiceResource(res.data.content.invoiceResource);
              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              fromData.invoiceDetailsDtoList.forEach((item) => {
                item.currencyTypeId = res.data.content.currencyTypeId || null;
                item.amount = item.amount
                  ? item.amount.toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal);
                item.number = item.number
                  ? item.number.toFixed(this.numberDecimal)
                  : (0).toFixed(this.numberDecimal);
                item.taxPrice = item.taxPrice
                  ? item.taxPrice.toFixed(this.priceDecimal)
                  : (0).toFixed(this.priceDecimal);
                item.taxAmount = item.taxAmount
                  ? item.taxAmount.toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal);
                (item.taxRate = item.taxRate ? item.taxRate : 0),
                  (item.price = item.price
                    ? item.price.toFixed(this.priceDecimal)
                    : (0).toFixed(this.priceDecimal));
                item.invoiceAmount = item.invoiceAmount
                  ? item.invoiceAmount.toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal);
                item.unusualAmount = item.unusualAmount.toFixed(
                  this.amountDecimal
                );
                this.tableData.content.push(item);
              });
              // 缓存拓展参数
              // this.extendParams.workCode = fromData.workCode;
              // this.extendParams.workId = fromData.workId;
              // this.extendParams.saleOrderId = fromData.saleOrderId
              // this.extendParams.saleOrderCode = fromData.saleOrderCode
              // this.extendParams.customerName = fromData.customerName
              // this.extendParams.customerId = fromData.customerId
              // 回显操作人
              // this.operateContent(fromData)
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
              this.receiptLoading = false;
              // 赋值原始打印参数
              this.originalPrintData = fromData;
              this.printParams();
            } else {
              this.receiptLoading = false;
            }
          })
          .catch(() => {
            this.receiptLoading = false;
          });
      }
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
        JSON.stringify(printDataObj.invoiceDetailsDtoList)
      );
      delete printDataObj.invoiceDetailsDtoList;
      // 插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase;
      this.printTemplate.main.push(printDataObj);
      // -----------------------------打印数据end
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
      configuration.map((item) => {
        item.readonly = true;
      });
    },
    /**
     * 工单选择返回数据
     */
    selectedWorkOrder(row) {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
      formUpperDataCopy.workCode = row.workCode;
      formUpperDataCopy.workId = row.workId;
      // formUpperDataCopy.saleOrderId = row.orderId
      // formUpperDataCopy.saleOrderCode = row.orderCode
      this.extendParams.workCode = row.workCode;
      this.extendParams.workId = row.workId;

      // this.extendParams.saleOrderId = row.orderId
      // this.extendParams.saleOrderCode = row.orderCode
      this.$refs["formUpper"].copyFromData(formUpperDataCopy);
    },
    /**
     * 选择客户
     */
    selectedClient(row) {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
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
        this.showMessage("警告", "未导入发票数据", "warning");
      }
      // 表格数据校验
      const detailValid = true;
      if (this.tableData.content.length > 0) {
        this.tableData.content.forEach((item) => {
          if (detailValid == false) {
            return;
          }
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
        params["invoiceDetailsDtoList"] = this.tableData.content;
        // if (!this.id) {
        params["resourceType"] = "OTHER";
        // }
        params["id"] = this.id;
        // params["amount"] = this.totalAmount;

        params["delList"] = this.delList;
        return params;
      }
      return null;
    },
    stateLoading(type, state = true) {
      this.add.buttonList.some((v) => {
        if (v.type == type) {
          if (state == true) {
            v.btnLoading = state;
          } else {
            setTimeout(() => {
              v.btnLoading = state;
            }, 2000);
          }
        }
      });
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
      invoiceApi
        .invoiceSave(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
              this.$refs["formLower"].copyFromData(res.data.content);
            }
            this.stateLoading(val, false);
            this.$message.success("保存成功！");
            // 初始化数据
            this.initFormTableData();
            this.initComponentEdit();
            this.resetForm();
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
        case "importOrder":
          // 打开导入单据窗口
          this.showimportOrder();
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
        this.stateLoading(val);
        this.stateLoading(val, false);

        return;
      }
      invoiceApi
        .invoiceReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);
            this.$message.success("审核成功！");
            // 初始化数据
            this.state = res.data.content.state;
            this.initComponentEdit();
            this.$refs["formLower"].copyFromData(res.data.content);
            // this.resetForm()
            // this.initFormTableData()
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
      invoiceApi
        .invoiceUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            this.$message.success("反审核成功！");
            // 初始化数据

            this.state = res.data.content.state;
            this.initComponentEdit();
            this.resetForm();
            // this.initFormTableData()
          } else {
            this.stateLoading(val, false);
          }
        })
        .catch(() => {
          this.stateLoading(val, false);
        });
    },
    /**
     * 打开导入单据选择
     */
    showimportOrder() {
      // 拿对应的dialog数据
      const formUpperData = this.$refs["formUpper"].returnFormData();
      this.ImportLayerId = this.$layer.iframe({
        content: {
          content: Import,
          parent: this,
          data: {
            invoiceResource: formUpperData.invoiceResource,
            
            accountCheckType: "客户往来", // ---> 客户往来、外协往来、供应商往来
          },
        },
        area: defaultWindowSize(),
        title: "发票数据来源",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    // 导入订单选择确定
    reception(selectedList) {
      if (
        this.tableData.content.length > 0 &&
        this.tableData.content[0].resourceType != selectedList[0].resourceType
      ) {
        this.tableData.content = [];
      }
      if (selectedList.length > 0) {
        // 去重
        this.tableData.content.forEach((item_2) => {
          selectedList.forEach((item, index) => {
            if (item.resourceDetailsId == item_2.resourceDetailsId) {
              selectedList.splice(index, 1);
            }
          });
        });
        const flag = this.tableData.content.length == 0;
        // 赋值
        selectedList.forEach((item) => {
          let taxRate = 0;
          if (this.id || flag) {
            taxRate = item.taxRate || 0;
          } else {
            taxRate = this.tableData.content[0].taxRate;
          }

          this.tableData.content.push({
            currencyTypeId: item.currencyTypeId || null,
            materialName: item.materialName,
            materialId: item.materialId,
            number: item.invoiceNumber
              ? item.invoiceNumber.toFixed(this.numberDecimal)
              : (0).toFixed(this.numberDecimal),
            taxPrice: item.taxPrice
              ? item.taxPrice.toFixed(this.priceDecimal)
              : (0).toFixed(this.priceDecimal),
            taxAmount: (item.invoiceNumber * item.taxPrice).toFixed(
              this.amountDecimal
            ),
            price: item.price,
            amount: (item.invoiceNumber * item.price).toFixed(
              this.numberDecimal
            ),
            remark: item.remark,
            size: item.size,
            unit: item.unit,
            saleOrderCode: item.saleOrderCode,
            saleOrderId: item.saleOrderId,
            contactId: item.contactId,
            resourceDetailsId: item.resourceDetailsId,
            resourceId: item.resourceId,
            resourceCode: item.resourceCode,
            invoiceAmount: (item.invoiceNumber * item.taxPrice).toFixed(
              this.amountDecimal
            ),
            unusualAmount: (0).toFixed(this.amountDecimal),
            invoiceResource: item.invoiceResource,
            workId: item.workId,
            workCode: item.workCode,
            resourceType: item.resourceType,
            customerInvoice: item.customerInvoice,
            taxCode: item.taxCode,
            bankName: item.bankName,
            bankCode: item.bankCode,
            inOutDate: item.inOutDate,
            gmtCreate: item.gmtCreate,
            createPeopleId: item.createPeople,
            taxRate: taxRate,
          });
        });
        // 顶部form赋值
        const formUpperData = this.$refs["formUpper"].returnFormData();
        formUpperData.invoiceTitle = selectedList[0].contactName;
        formUpperData.contactId = selectedList[0].contactId;
        formUpperData.contactName = selectedList[0].contactName;
        formUpperData.contactType = selectedList[0].contactType;
        formUpperData.salesmanId = selectedList[0].salesmanId; // 业务员ID
        this.$set(formUpperData, "operatorId", this.$store.getters.user.id);
        // formUpperData.operatorId = this.$store.getters.user.id;
        this.$refs["formUpper"].copyFromData(formUpperData);
      }
      this.$layer.close(this.materialLayerId);
      this.calcTotalAmount();
    },
    /**
     * tabclick
     */
    handleClick() {},
    /**
     * 新增订单-自定义布局数据处理
     */
    async hanleLayoutData_add() {
      // 原始数据
      const formDataUpperConfig = findConfig("402");
      const tableDataConfig = findConfig("403");
      const formDataLowerConfig = findConfig("404");
      // 构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig,
      ];
      // 处理后数据(select数据+操作项添加)
      const formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      const formDataLowerConfigCopy = JSON.parse(
        JSON.stringify(formDataLowerConfig)
      );
      const tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      // 添加空列填充，必须放在操作列上面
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

      await getSelectData(this.add.configurationUpper);
      await getSelectData(this.add.configurationMiddle);
      await getSelectData(this.add.configurationLower);
      this.add.configurationUpper.forEach((item) => {
        if (item.fieldName == "invoiceResource") {
          // 这个data通过权限判断删除没有权限的项目
          let data = [
            {
              key: "0",
              label: "采购入库单",
              value: "采购入库单",
              name: null,
              enableLocation: false,
              btnPermissionSingle: "invoice:inStorage",
            },
            {
              key: "1",
              label: "销售出库单",
              value: "销售出库单",
              name: null,
              enableLocation: false,
              btnPermissionSingle: "invoice:sell",
            },
            {
              key: "2",
              label: "物流单",
              value: "物流单",
              name: null,
              enableLocation: false,
              btnPermissionSingle: "invoice:manage",
            },
            {
              key: "3",
              label: "订单",
              value: "订单",
              name: null,
              enableLocation: false,
              btnPermissionSingle: "invoice:order",
            },
            {
              key: "4",
              label: "外协回单",
              value: "外协回单",
              name: null,
              enableLocation: false,
              btnPermissionSingle: "invoice:out",
            },
            {
              key: "5",
              label: "对账单",
              value: "对账单",
              name: null,
              enableLocation: false,
            },
          ];
          data = buttonDataPermission(data, "btnPermissionSingle");
          this.$set(item, "dataSource", data);
          this.$set(item, "dataSourceCopy", data);
          return;
        }
      });
      // 发票类别
      if (!buttonPermission("invoice:type")) {
        this.add.configurationUpper.splice(0, 1);
      }
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      switch (val) {
        case "saleOrderCode":
          this.importWorkOrderCode();
          break;
        case "workCode":
          this.importWorkOrderCode();
          break;
        case "customerId":
          this.showChooseClientSupplier();
          break;
        case "customerName":
          this.showChooseClientSupplier();
          break;
      }
    },
    showChooseClientSupplier() {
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
        area: ["1000px", "650px"],
        title: "选择客户",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    importWorkOrderCode() {
      this.$layer.iframe({
        content: {
          content: WorkOrder,
          parent: this,
          data: {},
        },
        area: ["1000px", "650px"],
        title: "导入工单",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableRowData, fieldName) {
      tableRowData.content.forEach((item, index, arr) => {
        if (item.number && item.invoiceAmount) {
          if (fieldName !== "invoiceAmount") {
            // 编辑状态下 开票金额和税率改动不影响含税金额和含税单价
            if (this.pageType != "review") {
              item.taxAmount = accMul(
                item.invoiceAmount,
                1,
                this.amountDecimal
              ); // 含税金额
              item.taxPrice = accDevide(
                item.taxAmount,
                item.number,
                this.priceDecimal
              );
            }
          }

          item.price = accDiv(
            item.taxPrice ? item.taxPrice : 0,
            accAdd(1, accDiv(item.taxRate ? item.taxRate : 0, 100)),
            this.priceDecimal
          );
          item.amount = accDiv(
            // 不含税金额
            item.taxAmount ? item.taxAmount : 0,
            accAdd(1, accDiv(item.taxRate ? item.taxRate : 0, 100)),
            this.amountDecimal
          );
          // 税额=开票金额-无税金额
          // item.tax = accSub(item.invoiceAmount, item.amount); // 税额
          // 税额=含税金额-无税金额
          item.tax = accSub(item.taxAmount, item.amount).toFixed(
            this.amountDecimal
          ); // 税额
        }
      });
      this.calcTotalAmount();
    },
    /**
     * 修改table单元格
     */
    handleTableRowChange(row, fieldName, index, tableData) {
      switch (fieldName) {
        case "taxRate":
          if (index === 0) {
            this.tableData.content.forEach((item) => {
              item.taxRate = row.taxRate;
            });
          }
          break;
      }
      this.handleTableChange("", this.tableData, fieldName);
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      // 删除
      if (handleType == "delete") {
        this.handleDelete(row);
        this.calcTotalAmount();
        return;
      }
    },
    // 表格删除
    handleDelete(row) {
      this.tableData.content.forEach((item, index, arr) => {
        if (item.materialId == row.materialId) {
          if (row.id) {
            this.delList.push(row.id);
          }
          this.tableData.content.splice(index, 1);
        }
      });
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      });
    },

    // 计算合计金额
    calcTotalAmount() {
      const form = {
        invoiceAmount: 0,
        taxAmount: 0,
        amount: 0,
        invoiceActualAmount: 0,
        tax: 0,
      };
      // 开票合计
      this.tableData.content.forEach((item, index, arr) => {
        // console.log(item.invoiceAmount,"开票合计");
        if (!item.invoiceAmount) {
          item.invoiceAmount = 0;
        }
        if (item.invoiceResource == "物流单") {
          for (let i = 0; i < arr.length; i++) {
            item.invoiceAmount = arr[i].amount;
          }
        }
        form.invoiceAmount = parseFloat(
          accAdd(form.invoiceAmount, item.invoiceAmount).toFixed(
            this.amountDecimal || 10
          )
        );
      });

      // 含税合计
      this.tableData.content.forEach((item, index, arr) => {
        // console.log( item.taxAmount,"含税合计");
        if (!item.taxAmount) {
          item.taxAmount = 0;
        }
        if (item.invoiceResource == "物流单") {
          item.taxAmount = item.invoiceAmount;
        }
        form.taxAmount = parseFloat(
          accAdd(form.taxAmount, item.taxAmount).toFixed(
            this.amountDecimal || 10
          )
        );
      });
      // 不含税合计
      this.tableData.content.forEach((item, index, arr) => {
        // console.log(item.price,"不含税合计");
        if (!item.price) {
          item.price = 0;
        }
        if (item.invoiceResource == "物流单") {
          item.price = item.invoiceAmount;
        }
        form.amount = accAdd(form.amount, item.amount || 0);
      });
      // 实际合计
      this.tableData.content.forEach((item, index, arr) => {
        // console.log(item.invoiceAmount,item.unusualAmount,"实际合计");
        form.invoiceActualAmount = parseFloat(
          accAdd(
            form.invoiceActualAmount,
            item.invoiceAmount - item.unusualAmount
          ).toFixed(this.amountDecimal || 10)
        );
        if (item.invoiceResource == "物流单") {
          item.invoiceActualAmount = item.invoiceAmount;
        }
      });
      // 税额合计
      this.tableData.content.forEach((item, index, arr) => {
        form.tax = accAdd(form.tax, item.tax || 0);
      });

      form.tax = form.tax.toFixed(this.amountDecimal);
      // 预防取不到Dom元素报错
      setTimeout(() => {
        this.$refs["formLower"].copyFromData(form);
      }, 500);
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
      });
    },
    /**
     * 编辑列后的更新
     */
    async layoutRefresh() {
      // 原始数据
      const formDataUpperConfig = findConfig("402");
      const tableDataConfig = findConfig("403");
      const formDataLowerConfig = findConfig("404");

      // 构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig,
      ];
      // 处理后数据(select数据+操作项添加)
      const formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      const formDataLowerConfigCopy = JSON.parse(
        JSON.stringify(formDataLowerConfig)
      );
      const tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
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
      // 拿下拉数据
      await getSelectData(this.add.configurationUpper);
      await getSelectData(this.add.configurationMiddle);
      await getSelectData(this.add.configurationLower);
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
