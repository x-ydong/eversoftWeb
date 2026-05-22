<template>
  <div class="app-container"  v-loading="receiptLoading">
    <div class="add">
      <div v-if="showExamine == true" class="buttons">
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
          v-if="
            state == 'REVIEWED' ||
            state == 'APPROVED' ||
            state == 'FINISHED' ||
            (state == 'SAVED' && id)
          "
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
              slot="reference"
              size="mini"
              plain
              style="margin-top: 5px;margin-left: 10px"
            >上查</el-button>
        </el-popover>
        <!-- 下查 -->
        <el-popover
          v-if="
            state == 'APPROVED' ||
            state == 'REVIEWED' ||
            state == 'FINISHED'
          "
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
            slot="reference"
            size="mini"
            plain
            style="margin-top: 5px;margin-left: 10px"
          >下查</el-button>
        </el-popover>
        <template-print
          v-if="
            state == 'REVIEWED' ||
            state == 'APPROVED' ||
            (state == 'SAVED' && id)
          "
          :module-name="'PURCHASE'"
          :print-template="printTemplate"
        />
      </div>
      <div v-else class="buttons">
        <template v-for="(item, index) in add.buttonList2">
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
          v-if="
            state == 'REVIEWED' ||
            state == 'APPROVED' ||
            (state == 'SAVED' && id)
          "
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
              slot="reference"
              size="mini"
              plain
              style="margin-top: 5px;margin-left: 10px"
            >上查</el-button>
        </el-popover>
        <!-- 下查 -->
        <el-popover
          v-if="
            state == 'APPROVED' ||
            state == 'REVIEWED' ||
            state == 'FINISHED'
          "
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
            slot="reference"
            size="mini"
            plain
            style="margin-top: 5px;margin-left: 10px"
          >下查</el-button>
        </el-popover>
        <template-print
          v-if="state == 'REVIEWED' || (state == 'SAVED' && id)"
          :module-name="'PURCHASE'"
          :print-template="printTemplate"
        />
      </div>
      <!-- <div class="documents-title">采购单</div> -->
      <stamp v-if="state == 'DELETED'" />
      <!-- 客户 -->
      <AdvancedForm
        style="margin-top: 10px"
        ref="formUpper"
        :form-name="'formUpper'"
        :configuration="add.configurationUpper"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
        @chooseDialog="handleChooseDialog"
      />
      <div>
        <div style="margin-top: 10px" v-if="state == 'EDIT'">
          <el-button size="mini" @click="allCheckQs"
            >批量勾选是否质检</el-button
          >
        </div>
        <AdvancedForm
          ref="formMiddle"
          :form-name="'formMiddle'"
          :configuration="add.configurationMiddle"
          :table-data="tableData"
          :hide-page="true"
          :table-height="550"
          :min-height="400"
          @tableBtnClick="tableBtnClick"
          @row_change="handleTableRowChange"
          @row_focus="handleTableRowFocus"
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
    </div>
  </div>
</template>

<script>
import { getErpSettingData } from "@/api/system/sys";
import * as commonApi from "@/api/common";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import * as purchaseOrderApi from "@/api/purchase/order";
import AdvancedForm from "@/components/AdvancedForm";
import Stamp from "@/components/Stamp";
import TemplatePrint from "@/components/TemplatePrint";
import ColumnConfig from "@/components/ColumnConfig";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { buttonDataPermission, isAdmin } from "@/utils/permission";
import { accMul, accAdd, accDiv, accSub, accDevide } from "@/utils/math.js";
import Material from "@/components/material";
import PurchaseOrderImport from "./PurchaseOrderImport";
import bus from "@/utils/bus";
import { excuteResult } from "@/utils/common-function";
export default {
  name: "PurchaseOrderReceipt",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Material,
    PurchaseOrderImport,
    TemplatePrint,
    Stamp,
  },
  data() {
    return {
      id: "",
      state: "EDIT",
      receiptLoading: false,
      multiple: true,
      add: {
        buttonList: [
          {
            col: "primary",
            type: "importMaterial",
            text: "导入物料",
            status: ["EDIT"],
          },
          {
            col: "primary",
            type: "purchaseOrderImport",
            text: "导入单据",
            status: ["EDIT"],
          },
          {
            col: "",
            type: "edit",
            text: "编辑",
            btnLoading: false,
            status: ["SAVED"],
            btnPermissionSingle: "purchaseOrder:orderEdit",
          },
          {
            col: "primary",
            type: "save",
            btnLoading: false,
            text: "保存",
            status: ["EDIT"],
            btnPermissionSingle: "purchaseOrder:add",
          },
          {
            col: "primary",
            type: "audit",
            btnLoading: false,

            text: "审核",
            status: ["SAVED"],
            btnPermissionSingle: "purchaseOrder:review",
          },
          {
            col: "primary",
            type: "unreview",
            text: "反审核",
            status: ["REVIEWED"],
            btnLoading: false,

            btnPermissionSingle: "purchaseOrder:unreview",
          },
          {
            col: "primary",
            type: "approve",
            text: "审批",
            status: ["REVIEWED"],
            btnPermissionSingle: "purchaseOrder:approve",
          },
          {
            col: "primary",
            type: "unApprove",
            text: "反审批",

            status: ["APPROVED"],
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: ["EDIT","SAVED", "REVIEWED", "FINISHED", "DELETED", "APPROVED"],
          },
          {
            col: "primary",
            type: "edit_column",
            text: "编辑列",
            status: ["EDIT","SAVED", "REVIEWED", "FINISHED", "DELETED", "APPROVED"],
            btnPermissionSingle: "purchaseOrder:editColumn",
          },
        ],
        buttonList2: [
          {
            col: "primary",
            type: "importMaterial",
            text: "导入物料",
            status: ["EDIT"],
          },
          {
            col: "primary",
            type: "purchaseOrderImport",
            text: "导入单据",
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
            btnLoading: false,

            text: "保存",
            status: ["EDIT"],
          },
          {
            col: "primary",
            type: "audit",
            btnLoading: false,

            text: "审核",
            status: ["SAVED"],
            btnPermissionSingle: "purchaseOrder:review",
          },
          {
            col: "primary",
            type: "unreview",
            btnLoading: false,

            text: "反审核",
            status: ["REVIEWED"],
            btnPermissionSingle: "purchaseOrder:unreview",
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: ["EDIT","SAVED", "REVIEWED", "FINISHED", "DELETED", "APPROVED"],
          },
          {
            col: "primary",
            type: "edit_column",
            text: "编辑列",
            status: ["EDIT","SAVED", "REVIEWED", "FINISHED", "DELETED", "APPROVED"],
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
        ],
      },
      emptyColumn: {
        visible: true,
      },
      extendParams: {},
      tableInputField: {},
      totalAmount: 0,
      delList: [],
      originalPrintData: {}, // 审核后打印数据
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
      },
      configurationArr: [],
      //数量保留位数
      numberDecimal: localStorage.getItem("numberDecimal"),
      //单价保留位数
      priceDecimal: localStorage.getItem("priceDecimal"),
      //金额保留位数
      amountDecimal: localStorage.getItem("amountDecimal"),
      permission: JSON.parse(sessionStorage.getItem("permission")),
      showExamine: false,
      showCalculate: false,
      _temporary: "", // 临时存放吨价，平方价 【暂时注释掉，好像是其他版本的需求，确定无用统一删除】
      isPurchasesInStorage: localStorage.getItem("采购自动入库"),
      currentIndex: null,
      // 上下查数据列
      showUpPopover: false,
      showDownPopover: false,
      // 上查数据列表
      upOrderList: [
        {
          value: '请购单',
          label: '请购单',
          children: []
        }
      ],
      // 下查数据列表
      downOrderList: [
        {
          value: '成品入库',
          label: '采购入库',
          children: []
        },
      ],
    };
  },
  watch:{
    state(val){
      if(val == 'EDIT'){
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '采购单编辑' })
        );
      }else{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '采购单查看' })
        );
      }
    }
  },
  computed: {
    totalAmountUppercase() {
      return numberToUpper(this.totalAmount);
    },
  },
  created() {
    if(this.$route.query.id){
      this.id = this.$route.query.id
    }else{
      setTimeout(()=>{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '采购单编辑' })
        );
      },0)
    }
    // 初始化数据
    this.initFormTableData();
    bus.$on("selectData", this.selectedSupplier);
    bus.$on("selectPurchaseOrderData", this.selectPurchaseOrderData);
    bus.$on("refresh", this.layoutRefresh);
    bus.$on("reception", this.reception);
    const buttonList = this.add.buttonList;
    this.add.buttonList = buttonDataPermission(
      buttonList,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("selectData");
    bus.$off("selectPurchaseOrderData");
    bus.$off("refresh");
    bus.$off("reception");
  },
  async mounted() {
    this.showCalculate = await this.getErpSettingData();
    console.log("采购单价从金额计算 = ", this.showCalculate);
    this.queryDataNum();
    // this.getErpSettingData();
    this.hanleLayoutData_add();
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
      const res = await purchaseOrderApi.getDownUpData(query);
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
        const route = this.$store.state.tagsView.visitedViews.find(
          (item) => item.name == "RequisitionReceipt"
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
                    this.$router.push({ name: "RequisitionReceipt", query: { id: items[1] } });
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
                this.$router.push({ name: "RequisitionReceipt", query: { id: items[1] } });
              });
          }
        } else {
          this.$router.push({ name: "RequisitionReceipt", query: { id: items[1] } });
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
      const res = await purchaseOrderApi.getDownUpData(query);
      if (res.success) {
        if (res.data.content.length > 0) {
          res.data.content.forEach(item => {
            item.label = item.code;
            item.value = item.id;
          })
          this.downOrderList.forEach(item => {
            if (item.value == arr[0]) {
              this.$set(item, 'children', res.data.content);
            }
          })
        }
      }
    },
    // 点击单据跳转
    async clickDownOrder(items) {
      console.log(items);
      // 根据模块跳转
      let routeName = 'InStorageReceipt';
      let query =  {
        titleName: '采购',
        id: items[1]
      };
      if (items.length == 2) {
        const route = this.$store.state.tagsView.visitedViews.find(
          (item) => item.name == routeName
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
                    this.$router.push({ name: routeName, query });
                  });
              }) .catch(() => {
                //取消就跳转到已经打开的单据
                this.$router.push(route);
              });
          }else{
            this.$store
              .dispatch("tagsView/delView", route)
              .then(({ visitedViews }) => {
                this.$router.push({ name: routeName, query });
              });
          }
        }else{
          this.$router.push({ name: routeName, query });
        }
      }
      // 取消选中
      this.$refs.downCascaderRef.clearCheckedNodes();
    },
    allCheckQs() {
      console.log(this.tableData, " this.tableData");
      this.tableData.content.forEach((item) => {
        item.qcFlag = true;
      });
    },
    /**
     * 获取ERP设置数据
     */
    async getErpSettingData() {
      let havePermission = false;
      if ((this.permission && this.permission.indexOf("purchaseOrder:approve") > -1) || this.$store.getters.user.username == "admin") {
        havePermission = true;
      }
      const res = await getErpSettingData();
      let flag = false;
      if (res.success) {
        res.data.content.forEach((item) => {
          if (item.sysKey === "采购审批" && item.sysValue === "true") {
            this.showExamine = true;
            this.showExamine = this.showExamine && havePermission;
          }
          if (
            item.sysKey === "采购单价从金额计算" &&
            item.sysValue === "true"
          ) {
            flag = true;
          }
        });
      }
      return flag;
    },
    queryDataNum() {
      const params = { current: 1, size: 100 };
      purchaseOrderApi.purchaseOrderImportVo(params).then((res) => {
        if (res.success) {
          this.add.buttonList[1].text =
            "导入单据(" + res.data.totalElements + ")";
          this.add.buttonList2[1].text =
            "导入单据(" + res.data.totalElements + ")";
        }
      });
    },

    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        this.receiptLoading = true
        const params = { id: this.id };
        purchaseOrderApi
          .purchaseOrderGetById(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$nextTick((item) => {
                setTimeout(() => {
                  this.$refs["formUpper"].copyFromData(fromData);
                  this.$refs["formLower"].copyFromData(fromData);
                }, 555);
              });
              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              let totalAmount = 0;
              let otherFees = 0;
              fromData.purchaseOrderDetailsDtoList.forEach((item) => {
                let _size = item.size.split("*");
                let size = 0;
                if (_size.length === 2) {
                  size = excuteResult(
                    (Number(_size[0]) * Number(_size[1])) / 1000000
                  );
                } else if (_size.length === 1) {
                  size = Number(_size[0]) / 1000000;
                }
                item.totalWeight =
                  item.unit == "公斤" || item.unit == "KG" || item.unit == "kg"
                    ? item.number
                      ? parseFloat(item.number.toFixed(this.numberDecimal))
                      : parseFloat((0).toFixed(this.numberDecimal))
                    : excuteResult(
                        (
                          (Number(item.weight) * size * Number(item.number)) /
                          1000
                        ).toFixed(this.numberDecimal)
                      );

                this.tableMergeParams(item);
                item.amount = item.amount
                  ? item.amount.toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal);
                item.originalPrice = item.originalPrice
                  ? parseFloat(item.originalPrice.toFixed(this.priceDecimal))
                  : parseFloat((0).toFixed(this.priceDecimal));
                item.number = item.number
                  ? parseFloat(item.number.toFixed(this.numberDecimal))
                  : parseFloat((0).toFixed(this.numberDecimal));
                item.taxPrice = item.taxPrice
                  ? parseFloat(item.taxPrice.toFixed(this.priceDecimal))
                  : parseFloat((0).toFixed(this.priceDecimal));
                item.price = item.price
                  ? parseFloat(item.price.toFixed(this.priceDecimal))
                  : parseFloat((0).toFixed(this.priceDecimal));
                this.tableData.content.push(item);
                this.initDefaultVal("taxAmount", item);
                totalAmount = accAdd(totalAmount, item.taxAmount);
                otherFees = accAdd(otherFees, item.otherFees);
              });

              this.totalAmount =
                totalAmount.toFixed(this.amountDecimal) + otherFees;
              // 缓存拓展参数
              this.extendParams.supplierId = fromData.supplierId;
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
              this.receiptLoading = false
              // 赋值原始打印参数
              this.originalPrintData = fromData;
              this.printParams();
            }else{
              this.receiptLoading = false
            }
          })
          .catch(() => {
            this.receiptLoading = false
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
        JSON.stringify(printDataObj.purchaseOrderDetailsDtoList)
      );
      delete printDataObj.purchaseOrderDetailsDtoList;
      // 插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase;
      this.printTemplate.main.push(printDataObj);
      // -----------------------------打印数据end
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
     * 选择供应商
     */
    selectedSupplier(row) {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
      formUpperDataCopy.supplierName = row[0].name;
      formUpperDataCopy.supplierId = row[0].id;
      formUpperDataCopy.address = row[0].address;
      formUpperDataCopy.linkman = row[0].linkman;
      formUpperDataCopy.tel = row[0].tel;
      this.extendParams.supplierId = row[0].id;
      this.$refs["formUpper"].copyFromData(formUpperDataCopy);
    },
    /**
     * 接收导入单据
     */
    selectPurchaseOrderData(selectedList) {
      console.log(selectedList, "数据");
      if (selectedList.length > 0) {
        this.tableData.content.forEach((item_2) => {
          selectedList.forEach((item, index) => {
            if (item.reqDetailsId == item_2.reqDetailsId) {
              selectedList.splice(index, 1);
            }
          });
        });
        selectedList.forEach((item) => {
          let _size = item.size.split("*");
          let size = 0;
          if (_size.length === 2) {
            size = excuteResult(
              (Number(_size[0]) * Number(_size[1])) / 1000000
            );
          } else if (_size.length === 1) {
            size = Number(_size[0]) / 1000000;
          }
          item.number = item.number || 0;
          item.hasPurchaseNumber = item.hasPurchaseNumber || 0;
          const _item = {
            reqCode: item.purchaseRequisitionCode || "",
            reqDept: item.dept || "",
            reqRemark: item.reqRemark || "",
            amount: item.amount
              ? item.amount.toFixed(this.amountDecimal)
              : (0).toFixed(this.amountDecimal),
            materialId: item.materialId,
            materialName: item.materialName,
            number: (item.number - item.hasPurchaseNumber).toFixed(
              this.numberDecimal
            ),
            totalWeight:
              item.unit == "公斤" || item.unit == "KG" || item.unit == "kg"
                ? (item.number - item.hasPurchaseNumber).toFixed(
                    this.numberDecimal
                  )
                : excuteResult(
                    (
                      (Number(item.weight) * size * Number(item.number)) /
                      1000
                    ).toFixed(this.numberDecimal)
                  ),
            remark: item.remark,
            size: item.size,
            qcFlag: item.qcChoose,
            taxRate: 1 * item.taxRate, // 税率
            materialType: item.materialType,
            weight: item.weight,
            unit: item.unit,
            deliveryDate: item.arrivalDate,
            arrivalDate: item.arrivalDate,
            originalPrice: item.guidePrice || 0,

            reqDetailsId: item.reqDetailsId,
            saleOrderCode: item.saleOrderCode,
            saleOrderId: item.saleOrderId,
            workCode: item.workCode,
            workId: item.workId,
            // number: item.number,
            taxPrice: item.originalPrice
              ? item.originalPrice.toFixed(this.priceDecimal)
              : (0).toFixed(this.priceDecimal),
          };
          const _item2 = this.tableMergeParams(_item);
          this.tableData.content.push(_item2);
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
      // 保底必填参数校验
      const formUpperData = this.$refs["formUpper"].returnFormData();
      if (!formUpperData.supplierName) {
        this.showMessage("警告", "未选择供应商", "warning");
        return false;
      }
      // 表格数据校验
      if (this.tableData.content.length == 0) {
        this.showMessage("警告", "未导入物料数据", "warning");
        return false;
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
        params["purchaseOrderDetailsDtoList"] = this.tableData.content;
        // if (!this.id) {
        params["resourceType"] = "OTHER";
        // }
        params["id"] = this.id;
        params["amount"] = this.totalAmount;
        params["delList"] = this.delList;
        params["state"] = this.state;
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
      purchaseOrderApi
        .purchaseOrderSave(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              // this.stateLoading(val, false);
              this.id = res.data.content.id;
            }
            this.$message.success("保存成功！");
            this.stateLoading(val, false);
            // 初始化数据
            this.initFormTableData();
          } else {
            this.stateLoading(val, false);
            this.$message.error("保存失败！");
          }
        })
        .catch(() => {
          this.stateLoading(val, false);
          this.$message.error("保存失败！");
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
          break;
        case "purchaseOrderImport":
          // 打开导入单据窗口
          this.showPurchaseOrderImport();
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
        case "approve":
          this.handleApprove();
          break;
        case "unApprove":
          this.handleUnApprove();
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
     * 打开导入物料选择
     */
    showImportMaterial() {
      this.multiple = true;
      // 拿对应的dialog数据
      this.materialLayerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: { multiple: this.multiple },
        },
        area: ["1224px", "740px"],
        title: "导入物料",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1224, 740),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    // 物料选择确定
    reception(selectedList) {
      console.log(selectedList, "123234564");
      if (selectedList.length > 0) {
        if (this.multiple) {
          // 导入物料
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
            console.log(item);
            let _size = item.size.split("*");
            let size = 0;
            if (_size.length === 2) {
              size = excuteResult(
                (Number(_size[0]) * Number(_size[1])) / 1000000
              );
            } else if (_size.length === 1) {
              size = Number(_size[0]) / 1000000;
            }

            const _item = {
              totalWeight:
                item.unit == "公斤" || item.unit == "KG" || item.unit == "kg"
                  ? (0).toFixed(this.numberDecimal)
                  : excuteResult(
                      (
                        (Number(item.weight) * size * Number(item.number)) /
                        1000
                      ).toFixed(this.numberDecimal)
                    ),
              amount: (0).toFixed(this.amountDecimal),
              materialId: item.materialId,
              materialName: item.name,
              number: (0).toFixed(this.numberDecimal),
              remark: "",
              price: 0,
              size: item.size,
              unit: item.unit,
              qcFlag: item.qcChoose,
              taxRate: 1 * item.taxRate,
              materialType: item.sysMaterialType,
              weight: item.weight,
              originalPrice: item.guidePrice || 0,
              deliveryDate: item.arrivalDate,
              arrivalDate: item.arrivalDate,
              reqDetailsId: item.reqDetailsId,
              saleOrderCode: item.saleOrderCode,
              saleOrderId: item.saleOrderId,
              workCode: item.workCode,
              workId: item.workId,
              // number: item.number,
              taxPrice: item.originalPrice
                ? item.originalPrice.toFixed(this.priceDecimal)
                : (0).toFixed(this.priceDecimal),
            };
            const _item2 = this.tableMergeParams(_item);
            this.tableData.content.push(_item2);
          });
        } else {
          // 变更物料
          this.tableData.content[this.currentIndex].materialId =
            selectedList[0].materialId;
          this.tableData.content[this.currentIndex].materialName =
            selectedList[0].name;
          this.tableData.content[this.currentIndex].size = selectedList[0].size;
          this.tableData.content[this.currentIndex].unit = selectedList[0].unit;
        }
      }
      this.$layer.close(this.materialLayerId);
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
      purchaseOrderApi
        .purchaseOrderReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.stateLoading(val, false);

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
      purchaseOrderApi
        .purchaseOrderUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.stateLoading(val, false);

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
    handleApprove() {
      purchaseOrderApi
        .purchaseOrderApprove(this.id)
        .then((res) => {
          if (res.success) {
            // if (!this.id) {
            //   this.id = res.data.content.id;
            // }
            this.showMessage("成功", "审批成功！", "success");
            // 初始化数据
            this.initFormTableData();
          }
        })
        .catch(() => {});
    },
    handleUnApprove() {
      purchaseOrderApi
        .purchaseOrderUnApprove(this.id)
        .then((res) => {
          if (res.success) {
            // if (!this.id) {
            //   this.id = res.data.content.id;
            // }
            this.showMessage("成功", "反审批成功！", "success");
            // 初始化数据
            this.initFormTableData();
          }
        })
        .catch(() => {});
    },
    /**
     * 打开导入单据选择
     */
    showPurchaseOrderImport() {
      // 拿对应的dialog数据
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
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        resize: false, // 允许拉伸
      });
      console.log(this.$refs["formUpper"].returnFormData());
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
      //上
      const formDataUpperConfig = findConfig("20");
      // 系统设置-工单用料采购自动入库开启则显示仓库
      formDataUpperConfig.layoutDetailsDtos.forEach((item) => {
        if (item.fieldName == "warehouseId") {
          if (this.isPurchasesInStorage == "true") {
            item.visible = true;
          } else {
            item.visible = false;
          }
        }
      });
      //中
      const tableDataConfig = findConfig("21");
      //下
      const formDataLowerConfig = findConfig("22");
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

      if (this.showCalculate) {
        console.log("采购单价从金额计算true");
        //后端布局
        tableDataConfig.layoutDetailsDtos.forEach((item) => {
          if (item.fieldName === "taxPrice") {
            // 这里暂时改成输入框，因为系统设置 erp配置那边没有 采购单价从金额计算 的选项了
            item.inputType = "input";
          }
          if (item.fieldName === "taxAmount") {
            item.inputType = "input";
            item.readonly = false;
          }
        });
      } else {
        console.log("采购单价从金额计算false");
        tableDataConfig.layoutDetailsDtos.forEach((item) => {
          if (item.fieldName === "taxAmount") {
            item.inputType = "text";
          }
          if (item.fieldName === "taxPrice") {
            item.inputType = "input";
            item.readonly = false;
          }
        });
      }
      const tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      tableDataConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      // 备份布局配置
      this.add.configurationUpperBak = JSON.parse(
        JSON.stringify(formDataUpperConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationMiddleBak = JSON.parse(
        JSON.stringify(tableDataConfigCopy.layoutDetailsDtos)
      );
      // 特定工厂“到货日期”字段不可改，除admin
      const factory = localStorage.getItem("factory");
      let factoryFlag = null;
      if (factory) {
        factoryFlag = factory.indexOf("御天");
      } else {
        factoryFlag = -1;
      }
      if (this.id && !isAdmin() && factoryFlag >= 0) {
        this.add.configurationMiddleBak.forEach((item) => {
          if (item.fieldName === "arrivalDate") {
            item.readonly = true;
          }
        });
      }
      if (formDataLowerConfigCopy.layoutDetailsDtos) {
        this.add.configurationLowerBak = JSON.parse(
          JSON.stringify(formDataLowerConfigCopy.layoutDetailsDtos)
        );
      }

      tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      //上
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      //中
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos;

      //下
      this.add.configurationLower = formDataLowerConfigCopy.layoutDetailsDtos;
      await getSelectData(this.add.configurationUpper);
      this.initTableInputParams(this.add.configurationMiddle);
    },
    /**
     * 编辑列后的更新
     */
    async layoutRefresh() {
      this.hanleLayoutData_add();
      // 拿下拉数据
      await getSelectData(this.add.configurationUpper);
      // 根据单据状态重新渲染
      this.initFormTableData();
    },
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
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      switch (val) {
        case "supplierId":
        case "supplierName":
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
            funcType: "supplier",
            enabled: 1,
          },
        },
        area: defaultWindowSize(),
        title: "选择供应商",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        resize: true, // 允许拉伸
      });
    },
    handleTableRowFocus(row, fieldName, index, tableData) {
      // this._temporary = JSON.parse(JSON.stringify(row));
    },
    handleTableRowChange(row, fieldName, index, tableData) {
      if (fieldName === "remark") return;

      switch (fieldName) {
        case "taxPrice": // 判断含税单价
          // 计算含税单价
          this.computeAmountByTaxPrice(row, fieldName, index, tableData);
          this.taxPriceInputCalc(row, fieldName, index, tableData);
          break;
        case "number": // 判断是数量
          this.totalWeightCalc(row, fieldName, index, tableData);
          break;
        case "taxRate": // 判断是税率
          break;
        case "taxAmount": // 判断含税金额
          // row.taxPrice = Number(row.taxAmount) / Number(row.number).toFixed(this.priceDecimal);
          // 加上小数点限制
          row.taxPrice = Number(accDiv(row.taxAmount, row.number)).toFixed(this.priceDecimal);
          break;
        case "tonPrice": // 判断吨价
          this.tonPriceInputCalc(row, fieldName, index, tableData);
          break;
        case "squarePrice": // 判断平方价
          break;
        case "squarePrice": // 判断税率
          break;
        case "square": // 判断平方米
          break;
        case "priceLing": // 判断令价
          this.priceLingInputCalc(row, fieldName, index, tableData);
          break;
      }

      // 平张纸  卷筒纸  瓦楞 楞纸
      const type_arr = [
        "SHEET_PAPER",
        "ROLL_PAPER",
        "CORRUGATED",
        "CORRUGATED_PAPER",
      ];
      if (type_arr.includes(row.materialType)) {
        // 平张纸
        if (row.materialType === "SHEET_PAPER") {
          // if (fieldName === "tonPrice") {
          //   if (this._temporary.tonPrice !== row.tonPrice) {
          //     row.squarePrice = 0;
          //   }
          //   if (row.tonPrice == "") {
          //     row.tonPrice = 0;
          //   }
          // }

          // if (fieldName === "squarePrice") {
          //   if (this._temporary.squarePrice !== row.squarePrice) {
          //     row.tonPrice = 0;
          //   }
          //   if (row.squarePrice == "") {
          //     row.squarePrice = 0;
          //   }
          // }

          // 单价=长*宽/1000000* 克重/1000000* 吨价
          const size_arr = row.size.split("*");

          if (
            size_arr.length === 2 &&
            (Boolean(row.tonPrice)) && fieldName !== "squarePrice"
          ) {
            // 含税单价 = ((物料规格乘积 / 1000000 * 物料重量) / 1000000) * 吨价
            row.taxPrice = Number(
              (((accMul(size_arr[0], size_arr[1]) / 1000000) * row.weight) /
                1000000) *
                row.tonPrice
            );
            // 含税单保留小数位
            row.taxPrice = Number(
              accMul(row.taxPrice, 1, this.priceDecimal).toFixed(
                this.priceDecimal
              )
            );

            // 不含税单价
        console.log("不含税单价",this.priceDecimal);
            row.price = Number(
              accDiv(
                row.taxPrice,
                accAdd(1, accDiv(row.taxRate, 100)),
                this.priceDecimal
              )
            );
          }
          if (fieldName === "squarePrice") {
            this.calcPrice(row);
          }
          if (row.number) {
            if (size_arr.length === 1) {
              row.square = Number(
                accMul(accDevide(Number(size_arr[0]), 1000), row.number)
              ).toFixed(this.numberDecimal);
            } else {
              row.square = Number(
                accMul(
                  accDevide(
                    accDevide(accMul(size_arr[0], size_arr[1]), 1000),
                    1000
                  ),
                  row.number
                )
              ).toFixed(this.numberDecimal);
            }
          }
        }
        // 卷筒纸 楞纸
        if (
          row.materialType === "ROLL_PAPER" ||
          row.materialType === "CORRUGATED_PAPER"
        ) {
          // if (fieldName === "tonPrice") {
          //   if (this._temporary.tonPrice !== row.tonPrice) {
          //     row.squarePrice = 0;
          //   }
          //   if (row.tonPrice == "") {
          //     row.tonPrice = 0;
          //   }
          // }
          // if (fieldName === "squarePrice") {
          //   if (this._temporary.squarePrice !== row.squarePrice) {
          //     row.tonPrice = 0;
          //   }
          //   if (row.squarePrice == "") {
          //     row.squarePrice = 0;
          //   }
          // }

          // let weight = row.number / 1000;
          const size_arr = row.size.split("*");
          if (row.tonPrice || row.squarePrice) {
            // 含税单价 = 吨价 / 1000
            row.taxPrice = Number(
              accDiv(row.tonPrice, 1000, this.priceDecimal).toFixed(
                this.priceDecimal
              )
            );
            // 不含税单价 = 含税单价 / (1+ 税率 / 100 )
            console.log("不含税单价 = 含税单价 / (1+ 税率 / 100 )",this.priceDecimal);
            row.price = Number(
              accDiv(
                row.taxPrice,
                accAdd(1, accDiv(row.taxRate, 100)),
                this.priceDecimal
              )
            );
          }
          // 平方米
          // 平方米= 尺寸（例如：200）/1000*数量
          // 平方米= 尺寸（例如：200*200）/1000/1000*数量
          if (row.number) {
            if (size_arr.length === 1) {
              row.square = Number(
                accMul(accDevide(Number(size_arr[0]), 1000), row.number)
              ).toFixed(this.numberDecimal);
            } else {
              row.square = Number(
                accMul(
                  accDevide(
                    accDevide(accMul(size_arr[0], size_arr[1]), 1000),
                    1000
                  ),
                  row.number
                )
              ).toFixed(this.numberDecimal);
            }
          }
        }
        // 瓦楞
        if (row.materialType === "CORRUGATED") {
          // if (fieldName === "tonPrice") {
          //   if (this._temporary.tonPrice !== row.tonPrice) {
          //     row.squarePrice = 0;
          //   }
          //   if (row.tonPrice == "") {
          //     row.tonPrice = 0;
          //   }
          // }

          // if (fieldName === "squarePrice") {
          //   if (this._temporary.squarePrice !== row.squarePrice) {
          //     row.tonPrice = 0;
          //   }
          //   if (row.squarePrice == "") {
          //     row.squarePrice = 0;
          //   }
          // }
          const size_arr = row.size.split("*");
          if (
            size_arr.length === 2 &&
            (Boolean(row.squarePrice) || Boolean(row.tonPrice))
          ) {
            // 平方米 = 长 * 宽 /1000000 * 数量
            row.square = (
              (accMul(size_arr[0], size_arr[1]) / 1000000) *
              row.number
            ).toFixed(this.numberDecimal);
            // 含税金额 = 平方价 * 平方米
            row.taxAmount = Number(
              accMul(row.squarePrice, row.square, this.amountDecimal)
            ).toFixed(this.amountDecimal);
            // 含税单价 = 含税金额 / 数量
            row.taxPrice = Number(accDiv(row.taxAmount, row.number)).toFixed(
              this.priceDecimal
            );
            // 不含税单价 = 含税单价 / (1 + (税率 / 100))
        console.log("不含税单价 = 含税单价 / (1 + (税率 / 100))",this.priceDecimal);
            row.price = excuteResult(
              Number(
                accDiv(row.taxPrice, accAdd(1, accDiv(row.taxRate, 100)))
              ).toFixed(this.priceDecimal)
            );
          }
          if (row.number) {
            if (size_arr.length === 1) {
              row.square = Number(
                accMul(accDevide(Number(size_arr[0]), 1000), row.number)
              ).toFixed(this.numberDecimal);
            } else {
              row.square = Number(
                accMul(
                  accDevide(
                    accDevide(accMul(size_arr[0], size_arr[1]), 1000),
                    1000
                  ),
                  row.number
                )
              ).toFixed(this.numberDecimal);
            }
          }
        }
      } else {
        // 不含税单价 = 含税单价 / (1 + (税率 / 100))
        console.log("不含税单价 = 含税单价 / (1 + (税率 / 100))",this.priceDecimal);
        row.price = Number(
          accDiv(
            row.taxPrice,
            accAdd(1, accDiv(row.taxRate, 100)),
            this.priceDecimal
          )
        );
      }
      // 含税金额 = 含税单价 * 数量
      row.taxAmount = Number(
        accMul(row.taxPrice, row.number, this.amountDecimal).toFixed(
          this.amountDecimal
        )
      );
      let totalAmount = 0;
      let otherFees = 0;
      this.tableData.content.forEach((item) => {
        totalAmount = accAdd(totalAmount, item.taxAmount);
        otherFees = accAdd(otherFees, item.otherFees);
      });

      this.totalAmount = totalAmount.toFixed(this.amountDecimal) + otherFees;
      this.computeAmountByTaxPrice(row, fieldName, index, tableData);
    },
    // 由平方价计算含税单价
    calcPrice(row) {
      // 含税单价=尺寸*0.000001*平方价
      let size = row.size.split("*");
      row.taxPrice = (size[0] * size[1] * 0.000001 * row.squarePrice).toFixed(this.priceDecimal);
    },

    // 含税金额计算
    computeAmountByTaxPrice(row, fieldName, index, tableData) {
      row.taxAmount = excuteResult(
        Number(accMul(row.taxPrice, row.number)).toFixed(this.amountDecimal)
      );
      this.computeAmountByPrice(row, fieldName, index, tableData);
    },
    // 重量计算
    totalWeightCalc(row, fieldName, index, tableData) {
      // 总价【含税金额】 = 含税单价*数量
      row.taxAmount = excuteResult(
        Number(accMul(row.taxPrice, row.number)).toFixed(this.amountDecimal)
      );
      // 不含税金额 = 数量*不含税单价
      console.log("不含税金额 = 数量*不含税单价",this.priceDecimal );
      row.amount = excuteResult(
        Number(accMul(row.price, row.number)).toFixed(this.amountDecimal)
      );
      let _size = row.size.split("*");
      let size = 0;
      if (_size.length === 2) {
        size = excuteResult((Number(_size[0]) * Number(_size[1])) / 1000000);
      } else if (_size.length === 1) {
        size = Number(_size[0]) / 1000000;
      }
      row.totalWeight =
        row.unit == "公斤" || row.unit == "KG" || row.unit == "kg"
          ? Number(row.number)
          : excuteResult(
              ((Number(row.weight) * size * Number(row.number)) / 1000).toFixed(
                this.numberDecimal
              )
            );
    },
    // 令价计算
    priceLingInputCalc(row, fieldName, index, tableData) {
      /**
       * row.materialType.indexOf("PAPER") > -1
       * 解释
       * 物料基础类型是【平张纸，卷筒纸，底纸，楞纸】
       */
      if (row.materialType.indexOf("PAPER") > -1 && row.unit.trim() == "张") {
        const size = this._calcArea(row.size);
        // 含税单价 = 令价/500
        row.taxPrice = excuteResult(row.priceLing / 500).toFixed(
          this.priceDecimal
        );
        // 吨价 = 含税单价单价*1000000*1000000/（克重*面积)
        row.tonPrice = excuteResult(
          (row.taxPrice * 1000000 * 1000000) / (Number(row.weight) * size)
        ).toFixed(this.priceDecimal);
      }
    },
    // 计算输入 吨价
    tonPriceInputCalc(row, fieldName, index, tableData) {
      /**
       * row.materialType.indexOf("PAPER") > -1
       * 解释
       * 物料基础类型是【平张纸，卷筒纸，底纸，楞纸】
       */
      let units = ["KG", "kg", "公斤", "千克"];
      if (row.materialType.indexOf("PAPER") > -1 && row.unit.trim() == "张") {
        const size = this._calcArea(row.size);
        // 含税单价 = 克重*面积/1000000/1000000*单价
        row.taxPrice = excuteResult(
          ((Number(row.weight) * size) / 1000000 / 1000000) *
            Number(row.tonPrice)
        ).toFixed(this.priceDecimal);
        // 令价 = 含税单价*500
        setTimeout(() => {
          row.priceLing = excuteResult(row.taxPrice * 500).toFixed(
            this.priceDecimal
          );
        });
      }
      if (
        row.materialType.indexOf("PAPER") > -1 &&
        units.includes(row.unit.trim())
      ) {
        // 含税单价 = 吨价 / 1000
        row.taxPrice = excuteResult(row.tonPrice / 1000).toFixed(
          this.priceDecimal
        );
      }
    },
    // 计算输入的含税单价
    taxPriceInputCalc(row, fieldName, index, tableData) {
      /**
       * row.materialType.indexOf("PAPER") > -1
       * 解释
       * 物料基础类型是【平张纸，卷筒纸，底纸，楞纸】
       */

      let units = ["KG", "kg", "公斤", "千克"];
      if (row.materialType.indexOf("PAPER") > -1 && row.unit.trim() == "张") {
        const size = this._calcArea(row.size);
        // 令价 = 含税单价*500
        row.priceLing = excuteResult(row.taxPrice * 500).toFixed(
          this.priceDecimal
        );
        // 吨价 = 含税单价*1000000*1000000/（克重*面积）
        row.tonPrice = excuteResult(
          (row.taxPrice * 1000000 * 1000000) / (Number(row.weight) * size)
        ).toFixed(this.priceDecimal);
        this.computeAmountByPrice(row, fieldName, index, tableData);
      }

      if (
        row.materialType.indexOf("PAPER") > -1 &&
        units.includes(row.unit.trim())
      ) {
        // 吨价 = 含税单价 * 1000 吨价
        row.tonPrice = excuteResult(row.taxPrice * 1000);
      }
    },
    _calcArea(rowSize) {
      if (!rowSize || rowSize.indexOf("*") < -1) {
        return 0;
      }
      let _size = rowSize.split("*");
      let size = 0;
      if (_size.length === 2) {
        size = Number(_size[0]) * Number(_size[1]);
      } else if (_size.length === 1) {
        size = _size[0];
      }
      return Number(size);
    },
    computeAmountByPrice(row, fieldName, index, tableData) {
      if (!row.number) {
        row.number = 0;
      }
      console.log("不含税单价 = 不含税金额 / 数量【不含税单价 = 含税单价 / (1+ 税率 / 100 )】",this.priceDecimal);
      // 不含税单价 = 含税单价 / (1+ 税率 / 100 )
      row.price = Number(
        accDiv(
          row.taxPrice,
          accAdd(1, accDiv(row.taxRate, 100)),
          this.priceDecimal
        )
      );
      // 不含税金额 =  不含税单价 * 数量  ，  取系统设置  金额小数位
      row.amount = Number(accMul(row.price, row.number)).toFixed(this.amountDecimal) || 0;

      // 不含税单价 = 不含税金额 / 数量
      // row.price = excuteResult(
      //   Number(accDiv(row.amount, row.number)).toFixed(this.priceDecimal) || 0
      // );
      // 不含税金额 = 含税金额 /（1+适用税率）
      // row.amount = accDiv(
      //   row.taxAmount,
      //   accAdd(1, accDiv(row.taxRate, 100))
      // ).toFixed(this.amountDecimal);

    },
    initDefaultVal(fieldName, item) {
      console.log(!item[fieldName], item[fieldName], 222222);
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
      if (handleType == "change") {
        this.currentIndex = index;
        this.showChangeMaterial();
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
          data: {
            multiple: this.multiple,
          },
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
