<template>
  <div class="app-container" v-loading="receiptLoading">
    <div class="add">
      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button
            :loading="item.btnLoading"
            style="margin-top: 5px"
            :key="index"
            :type="item.col"
            size="mini"
            v-if="
              item.status.includes(state) &&
              item.paymentType.includes(paymentType)
            "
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
        <template-print
          v-if="state == 'REVIEWED' || (state == 'SAVED' && id)"
          :moduleName="paymentType == '正式' ? 'PAYMENT' : 'ADV_PAYMENT'"
          :printTemplate="printTemplate"
        ></template-print>
      </div>
      <!-- <div class="documents-title" v-if="paymentType=='正式'">
        付款单
        <span v-if="state == 'DELETED'" class="documents-title-deleted">已作废</span>
      </div>
      <div class="documents-title" v-if="paymentType=='预付'">
        付款单（预付）
        <span v-if="state == 'DELETED'" class="documents-title-deleted">已作废</span>
      </div>-->
      <stamp v-if="state == 'DELETED'"></stamp>
      <!-- 相关单位 -->
      <AdvancedForm
        style="margin-top: 10px"
        ref="formUpper"
        :formName="'formUpper'"
        :configuration="add.configurationUpper"
        :deliveryButtonData="add.buttonData"
        :deliveryButtonShow="add.buttonShow"
        @selectChange="handleSelectChange"
      />
      <div>
        <AdvancedForm
          ref="formMiddle"
          @tableBtnClick="tableBtnClick"
          :formName="'formMiddle'"
          :configuration="add.configurationMiddle"
          :tableData="tableData"
          :hidePage="true"
          :tableHeight="550"
          :minHeight="400"
          @cell_click="handleTableCellClick"
        />
      </div>
      <el-divider></el-divider>
      <div style="font-size: 14px">
        <el-row>
          <el-col :span="12">
            <div class="grid-content">大写金额：{{ totalAmountUppercase }}</div>
          </el-col>
          <el-col :span="12">
            <div class="grid-content" style="text-align: right">
              合计金额：￥{{ totalAmount }}元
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
      <AdvancedForm
        ref="formLower"
        :formName="'formLower'"
        :configuration="add.configurationLower"
        :deliveryButtonData="add.buttonData"
        :deliveryButtonShow="add.buttonShow"
      />
    </div>
  </div>
</template>

<script>
import { subCustomer } from "@/api/base/supplier";
import * as paymentApi from "@/api/bill/payment";
import AdvancedForm from "@/components/AdvancedForm";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { buttonDataPermission } from "@/utils/permission";
import { accMul, accAdd, accDiv } from "@/utils/math.js";
import BillReceiptCoverDud from "./BillReceiptCoverDud";
import BillReceiptImport from "./BillReceiptImport";
import bus from "@/utils/bus";
import TemplatePrint from "@/components/TemplatePrint";
import ColumnConfig from "@/components/ColumnConfig";
import Stamp from "@/components/Stamp";

export default {
  name: "PaymentReceipt",
  components: {
    AdvancedForm,
    BillReceiptImport,
    TemplatePrint,
    Stamp,
  },
  data() {
    return {
      id: "",
      state: "EDIT",
      paymentType:'',
      receiptLoading: false,
      add: {
        buttonList: [
          {
            col: "primary",
            type: "billReceiptImport",
            text: "导入单据",
            status: ["EDIT"],
            paymentType: ["正式"],
          },
          {
            col: "primary",
            type: "add",
            text: "添加明细",
            status: ["EDIT"],
            paymentType: ["预付"],
          },
          {
            col: "primary",
            type: "edit", 
            text: "编辑",
            status: ["SAVED"],
            paymentType: ["正式", "预付"],
          },
          {
            col: "primary",
            type: "save",
            text: "保存",
            btnLoading: false,
            status: ["EDIT"],
            paymentType: ["正式", "预付"],
            btnPermissionSingle: "payment:edit",
          },
          {
            col: "primary",
            type: "audit",
            text: "审核",
            btnLoading: false,
            status: ["SAVED"],
            paymentType: ["正式", "预付"],
            btnPermissionSingle: "payment:review",
          },
          {
            col: "primary",
            type: "unreview",
            text: "反审核",
            status: ["REVIEWED"],
            paymentType: ["正式", "预付"],
            btnPermissionSingle: "payment:unreview",
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: ["EDIT","SAVED", "REVIEWED", "FINISHED", "DELETED"],
            paymentType: ["正式", "预付"],
          },
          {
            col: "warning",
            type: "edit_column",
            text: "编辑列",
            status: ["EDIT","SAVED", "REVIEWED", "FINISHED", "DELETED"],
            paymentType: ["正式", "预付"],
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
      emptyColumn: {
        visible: true,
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
      extendParams: {},
      tableInputField: {},
      delList: [],
      oldOffsetRecordList: [], // 原始冲抵数据
      offsetRecordList: [], // 当前冲抵数据
      counteractAmount: 0,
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
      // 上查数据列是否显示
      showUpPopover: false,
      // 上查数据列表
      upOrderList: [
        {
          value: '采购发票',
          label: '采购发票',
          children: []
        },
        {
          value: '外协发票',
          label: '外协发票',
          children: []
        },
      ],
    };
  },
  computed: {
    // 计算实付款金额
    totalAmount() {
      let totalAmount = 0;
      this.tableData.content.forEach((item) => {
        totalAmount = accAdd(totalAmount, item.paymentAmount);
      });
      return accAdd(totalAmount, this.counteractAmount);
    },
    // 计算总异常(冲抵)金额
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
    setTimeout(() => {
      const { id = "", paymentType = "" } = this.$route.query;
      this.id = id;
      this.paymentType = paymentType;
      if(this.state == 'EDIT'){
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `(${this.paymentType})付款管理编辑` })
        );
      }else{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `(${this.paymentType})付款管理查看` })
        );
      }
      this.hanleLayoutData_add();
      // 初始化数据
      this.initFormTableData();
    }, 0);
    // 初始化数据
    this.initFormTableData();
    bus.$on("selectBillReceiptData", this.selectBillReceiptData);
    bus.$on("selectReceiptCoverDudData", this.selectReceiptCoverDudData);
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
    bus.$off("selectBillReceiptData");
    bus.$off("selectReceiptCoverDudData");
    bus.$off("refresh");
  },
  mounted() {
    getSelectData(this.add.configurationUpper);
    getSelectData(this.add.configurationLower);
  },
  watch: {
    state(val){
      if(val == 'EDIT'){
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `(${this.paymentType})付款管理编辑` })
        );
      }else{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `(${this.paymentType})付款管理查看` })
        );
      }
    },
    "add.configurationUpper": {
      handler(newVal) {
        // 回显单据类型
        if (
          !this.id &&
          this.$refs["formUpper"] &&
          this.$refs["formUpper"].configuration &&
          this.$refs["formUpper"].configuration.length > 0
        ) {
          let formUpperData = this.$refs["formUpper"].returnFormData();
          if (!formUpperData.paymentType) {
            //原数据不去清空，原来的赋值给它
            let fromData = JSON.parse(JSON.stringify(formUpperData));
            if (this.paymentType == "正式") {
              fromData.paymentType = "正式";
            } else {
              fromData.paymentType = "预付";
              fromData.counteractAmount = 0;
            }
            this.$refs["formUpper"].copyFromData(fromData);
          }
        }
      },
      deep: true,
      immediate: true,
    },
  },
  methods: {
    // 获取上查数据
    showUpList() {
      this.$refs.showUpSearch.width = 'auto';
      this.$refs.showUpSearch.$refs.popper.style.width = 'auto';
    },
    async handleUpExpandChange(arr) {
      let query = {
        checkType: 'up',
        id: this.id,
        orderType: arr[0]
      }
      const res = await paymentApi.getDownUpData(query);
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
      // 根据模块跳转
      let routeName = '';
      let query = {};
      switch (items[0]) {
        case "采购发票":
          routeName = 'PurchaseInvoice';
          query =  {
            titleName: items[0],
            id: items[1]
          }
          break;
        case "外协发票":
          routeName = 'OutInvoice';
          query =  {
            id: items[1]
          }
          break;
        default:
          break;
      }
      if (items.length == 2) {
        const route = this.$store.state.tagsView.visitedViews.find(
          (item) => item.name == routeName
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
                    this.$router.push({ name: routeName, query });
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
                this.$router.push({ name: routeName, query });
              });
          }
        } else {
          this.$router.push({ name: routeName, query });
        }
      }
      // 取消选中
      this.$refs.upCascaderRef.clearCheckedNodes();
    },
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        let params = { id: this.id };
        this.receiptLoading = true
        paymentApi
          .billPaymentGetById(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              fromData.paymentDetailsDtoList.forEach((item) => {
                this.tableMergeParams(item);
                item.number = item.number
                  ? Number(item.number).toFixed(this.numberDecimal)
                  : (0).toFixed(this.numberDecimal);
                item.unusualAmount = item.unusualAmount
                  ? item.unusualAmount.toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal);
                item.originalAmount = item.originalAmount
                  ? item.originalAmount.toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal);
                item.paymentAmount = item.paymentAmount
                  ? item.paymentAmount.toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal);
                item.offsetAmount = item.offsetAmount
                  ? Number(item.offsetAmount).toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal);
                this.tableData.content.push(item);
              });
              // 处理冲抵数据
              this.oldOffsetRecordList = fromData.offsetRecordList;
              this.offsetRecordList = fromData.offsetRecordList;
              this.counteractAmount = fromData.counteractAmount;
              const params = { id: fromData.contactId };
              this.Payment(params, fromData.paymentDetailsDtoList);
              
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
              //子公司下拉
              if (fromData.contactId) {
                subCustomer(fromData.contactId).then((res) => {
                  if (res.success) {
                    const options = res.data.content;
                    this.add.configurationUpper.forEach((item) => {
                      if (item.fieldName === "subCompanyId") {
                        item.dataSource = options;
                        item.dataSourceCopy = options;
                      }
                    });
                  }
                });
              }
            }else{
              this.receiptLoading = false
            }
          })
          .catch(() => {
            this.receiptLoading = false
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
          //   item["readonly"] = true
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
            if (item.resourceDetailsId == item_2.resourceDetailsId) {
              selectedList.splice(index, 1);
            }
          });
        });
        selectedList.forEach((item) => {
          console.log(item, "/");
          const _item = {
            contactName:item.contactName,
            contactId:item.contactId,
            purchaseWordId: item.purchaseWordId,
            purchaseWordCode: item.purchaseWordCode,
            taxAmount: item.taxAmount,
            taxRate: item.taxRate,
            purchaseWordCode: item.purchaseWordCode,
            purchaseWordId: item.purchaseWordId,
            resourceId: item.resourceId,
            resourceCode: item.resourceCode,
            resourceType: item.resourceType,
            resourceDetailsId: item.resourceDetailsId,
            materialName: item.materialName,
            materialId: item.materialId,
            size: item.size,
            unit: item.unit,
            number: item.number
              ? item.number.toFixed(this.numberDecimal)
              : (0).toFixed(this.numberDecimal),
            originalPrice: item.taxPrice
              ? item.taxPrice.toFixed(this.priceDecimal)
              : (0).toFixed(this.priceDecimal),
            unusualAmount: (0).toFixed(this.amountDecimal), // 异常处理
            counteractAmount: (0).toFixed(this.amountDecimal), // 冲抵金额
            remark: item.remark,
            resourceType: item.resourceType,
            workId: item.workId,
            workCode: item.workCode,
            originalAmount: item.amount
              ? item.amount.toFixed(this.amountDecimal)
              : (0).toFixed(this.amountDecimal),
            offsetAmount: (0).toFixed(this.amountDecimal),
            paymentAmount: item.remainAmount
              ? item.remainAmount.toFixed(this.amountDecimal)
              : (0).toFixed(this.amountDecimal),
          };
          const _item2 = this.tableMergeParams(_item);
          this.tableData.content.push(_item2);
          const formUpperData = this.$refs["formUpper"].returnFormData();
          const params = { id: formUpperData.contactId };
          this.Payment(params, this.tableData.content);
          let money = JSON.parse(JSON.stringify(this.counteractAmount));
          for (let i = 0; i < this.tableData.content.length; i++) {
            if (money && money !== 0) {
              if (money <= this.tableData.content[i].originalAmount) {
                this.tableData.content[i].offsetAmount = money;
                this.tableData.content[i].paymentAmount =
                  selectedList[i].remainingAmount - money;
                money = 0;
              } else {
                this.tableData.content[i].offsetAmount =
                  this.tableData.content[i].originalAmount;
                money = money - this.tableData.content[i].originalAmount;
                this.tableData.content[i].paymentAmount = 0;
              }
            }
          }
        });
      }
    },
    // 冲抵提醒
    Payment(params, Arr) {
      paymentApi
        .getPrePaymentVo(params)
        .then((res) => {
          if (res.success) {
            let residue = 0;
            if (res.data.content) {
              res.data.content.forEach((item) => {
                residue = accAdd(residue, item.prePaymentResidue);
                return residue;
              });
            }
            // let amount = 0;
            // if (Arr) {
            //   Arr.forEach((item) => {
            //     amount = accAdd(amount, item.offsetAmount);
            //     return amount;
            //   });
            // }

            if (Number(residue) > 0) {
              Arr.forEach((item) => {
                this.$set(
                  item,
                  "hilight",
                    1 
                );
              });
            } else {
              Arr.forEach((item) => {
                this.$set(
                  item,
                  "hilight",
                    0 
                )
              });
            }
          }
        })
        .catch(() => {});
    },

    // 添加明细
    addReceiptRow() {
      const _item = {
        saleDeliveryId: "",
        saleDeliveryCode: "",
        resourceCode: "",
        materialName: "",
        materialId: "",
        size: "",
        unit: "",
        number: 0,
        originalPrice: 0,
        originalAmount: 0,
        sumAmount: 0,
        unusual: 0,
        counteractAmount: 0,
        remark: "",
        paymentAmount: 0,
        resourceDId: "",
        resourceDetailsId: "",
        iniStorageCode: "",
        unusualAmount: 0,
      };
      if (this.paymentType == "预付" && this.tableData.content.length >= 1) {
        this.$message.warning("只能添加一条预付明细信息!");
        return;
      }
      this.tableData.content.push(this.tableMergeParams(_item));
    },
    // 选择冲抵数据
    selectReceiptCoverDudData(selectList) {
      console.log(selectList, "selectListselectList");
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const row = this.tableData.content[this.rowFocusIndex];

      let counteractAmount = 0;
      let tableCounteractAmount = 0;
      const paymentOffsetRecordDtoList = [];
      this.offsetRecordList = [];
      let offsetRecordList = [];
      selectList.forEach((item) => {
        this.offsetRecordList.push({
          amount: item.amount,
          id: "",
          prePaymentId: item.id,
        });

        offsetRecordList.push({
          amount: item.amount,
          id: "",
          prePaymentId: item.prePaymentId || "",
          prePaymentDetailId: item.prePaymentDetailId,
        });

        paymentOffsetRecordDtoList.push({
          paymentId: this.dataId || "", // form id
          paymentDetailId: row.id || "", // 表格 row id
          prePaymentId: item.prePaymentId || "",
          prePaymentDetailId: item.prePaymentDetailId,
          amount: item.amount,
          receiveDate: item.receiveDate,
          remark: item.remark,
          code: item.code,
          // id: item.id || ''
        });
        if (this.paymentType == "正式") {
          tableCounteractAmount = accAdd(tableCounteractAmount, item.amount);
        }
      });
      this.tableData.content[this.rowFocusIndex].offsetAmount =
        tableCounteractAmount;
      this.tableData.content[this.rowFocusIndex].paymentOffsetRecordDtoList =
        paymentOffsetRecordDtoList;
      this.tableData.content[this.rowFocusIndex].offsetRecordList =
        offsetRecordList;
      this.tableData.content.forEach((item) => {
        counteractAmount += Number(item.offsetAmount);
      });
      formUpperData.counteractAmount = counteractAmount;
      this.counteractAmount = counteractAmount;

      const params = { id: formUpperData.contactId };
      this.Payment(params, this.tableData.content);

      this.$refs["formUpper"].copyFromData(formUpperData);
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
      // if (this.tableData.content.length > 0) {
      //   this.tableData.content.forEach((item) => {})
      // }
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
      // debugger
      if (this.commonValid()) {
        const formUpperData = this.$refs["formUpper"].returnFormData();
        const formLowerData = this.$refs["formLower"].returnFormData();
        let params = Object.assign(
          {},
          formUpperData,
          formLowerData,
          this.extendParams
        );
        params["paymentDetailsDtoList"] = this.tableData.content;
        params["id"] = this.id;
        params["delList"] = this.delList;
        params["state"] = this.state;
        params["amount"] = this.totalAmount;
        params["unusualAmount"] = this.totalUnusualAmount;
        params["unusual"] = this.totalUnusualAmount;
        params["paymentType"] = this.paymentType;
        params["subAmount"] = this.totalAmount;
        if (this.paymentType == "正式") {
          let delOffsetRecordList = [];
          if (this.oldOffsetRecordList && this.oldOffsetRecordList.length) {
            this.oldOffsetRecordList.forEach((item) => {
              let hasRecord = false;
              this.offsetRecordList.forEach((item2) => {
                if (item.prePaymentId == item2.prePaymentId) {
                  item2.id = item.id;
                  hasRecord = true;
                  return;
                }
              });
              if (hasRecord == false) {
                delOffsetRecordList.push(item.id);
              }
            });
          }
          params["offsetRecordList"] = this.offsetRecordList;
          params["delOffsetRecordList"] = delOffsetRecordList;
        } else {
          if (this.tableData.content[0].paymentAmount == 0) {
            this.showMessage("警告", "预付款金额不能为零", "warning");
            return null;
          }
        }
        return params;
      }
      return null;
    },
    /**
     *按钮列表click事件
     */
    stateLoading(type, state = true) {
      this.receiptLoading = state
    },
    handleClickSave(val) {
      this.stateLoading(val);

      const params = this.commonMergeParams();
      if (params == null) {
        this.stateLoading(val, false);
        return;
      }
      paymentApi
        .billPaymentSave(params)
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
        case "billReceiptImport":
          // 打开导入单据窗口
          this.showBillReceiptImport();
          break;
        case "add":
          this.addReceiptRow();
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
        this.stateLoading(val, false);
        return;
      }
      paymentApi
        .billPaymentReview(params)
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
      paymentApi
        .billPaymentUnreview(params)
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
      if (val) {
        subCustomer(val).then((res) => {
          if (res.success) {
            const options = res.data.content;
            this.add.configurationUpper.forEach((item) => {
              if (item.fieldName === "subCompanyId") {
                item.dataSource = options;
                item.dataSourceCopy = options;
              }
            });
          }
        });
      }
      if (item.fieldName == "contactId") {
        let formUpperData = this.$refs["formUpper"].returnFormData();
        formUpperData.subCompanyId = "";
        this.$refs["formUpper"].copyFromData(formUpperData);
      }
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
        } else if (val == "LOGISTICS") {
          params = { contactType: "物流单位" };
        } else if (val == "CUSTOMER") {
          params = { contactType: "客户" };
        } else {
          params = { contactType: "外协单位" };
        }
        paymentApi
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
                  formUpperDataCopy["subCompanyId"] = "";
                  // formUpperDataCopy["contactType"] = val
                  this.$refs["formUpper"].copyFromData(formUpperDataCopy);
                }
              });
            }
          })
          .catch(() => {});
      }
    },
    /**
     * 打开导入单据选择
     */
    showBillReceiptImport() {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      if (!formUpperData.contactId) {
        this.$message.warning("请先选择相关单位!");
        return;
      }
      //拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: BillReceiptImport,
          parent: this,
          data: {
            contactId: formUpperData.contactId,
            contactType: formUpperData.contactType,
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
    handleClick() {},
    /**
     * 新增订单-自定义布局数据处理
     */
   async hanleLayoutData_add() {
      //原始数据
      const formDataUpperConfig = findConfig("211");
      let tableDataConfig = null;
      if (this.paymentType == "正式") {
        tableDataConfig = findConfig("212");
      } else {
        tableDataConfig = findConfig("214");
      }
      const formDataLowerConfig = findConfig("213");
      //处理后数据(select数据+操作项添加)
      //构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig,
      ];
      let formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      formDataUpperConfigCopy.layoutDetailsDtos.forEach((item) => {
        if (item.fieldName == "counteractAmount") {
          if (this.paymentType == "正式") {
            item.visible = true;
          } else {
            item.visible = false;
          }
        }
      });

      let formDataLowerConfigCopy = JSON.parse(
        JSON.stringify(formDataLowerConfig)
      );
      let tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      //添加空列填充，必须放在操作列上面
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
    handleTableCellClick(row, fieldName, index) {
      console.log(row, 33333333);
      this.rowFocusIndex = index;
      if (fieldName === "offsetAmount") {
        this.showCounteractAmount(
          row.offsetRecordList ? row.offsetRecordList : []
        );
      }
    },
    /**
     * 冲抵金额
     */
    showCounteractAmount(paymentOffsetRecordDtoList) {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      if (!formUpperData.contactId) {
        this.$message.warning("请先选择相关单位!");
        return;
      }
      // 拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: BillReceiptCoverDud,
          parent: this,
          data: {
            state: this.state,
            contactId: formUpperData.contactId,
            paymentOffsetRecordDtoList: {
              content: paymentOffsetRecordDtoList.length
                ? paymentOffsetRecordDtoList
                : [],
            },
          },
        },
        area: ["1100px", "750px"],
        title: "预付冲抵",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1100, 750),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
        end: () => {
          console.log(12222222);
        },
      });
    },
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
      } else if (handleType == "edit") {
        console.log("edit");
        this.showCounteractAmount(row.paymentOffsetRecordDtoList);
      } else if (handleType == "coverDud") {
        // 冲抵
        this.handleCoverDud(row);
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
    // 冲抵
    handleCoverDud(row) {
      //拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: BillReceiptCoverDud,
          parent: this,
          data: {},
        },
        area: defaultWindowSize(),
        title: "预付冲抵",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, //开启最大化最小化
        resize: false, //允许拉伸
      });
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
      let printDataObj = JSON.parse(JSON.stringify(this.originalPrintData));
      printDataObj.contactTypeName = printDataObj.contactName
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.paymentDetailsDtoList)
      );
      delete printDataObj.paymentDetailsDtoList;
      //插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase;
      this.printTemplate.main.push(printDataObj);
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
</script scoped>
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
