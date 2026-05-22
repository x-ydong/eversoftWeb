<template>
  <div class="app-container" v-loading="receiptLoading">
    <div class="add">
      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button
            v-if="
              item.status.includes(state) &&
              item.receiveType.includes(receiveType)
            "
            :key="index"
            :loading="item.btnLoading"
            style="margin-top: 5px"
            :type="item.col"
            :disabled="item.disabled"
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
        <template-print
          v-if="state == 'REVIEWED' || (state == 'SAVED' && id)"
          :module-name="receiveType == '正式' ? 'RECEIVE' : 'ADV_RECEIVE'"
          :print-template="printTemplate"
        />
      </div>
      <stamp v-if="state == 'DELETED'" />
      <!-- 客户 -->
      <AdvancedForm
        style="margin-top: 10px"
        ref="formUpper"
        :form-name="'formUpper'"
        :configuration="add.configurationUpper"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
        @selectChange="handleSelectChange"
      />
      <div>
        <AdvancedForm
          ref="formMiddle"
          :form-name="'formMiddle'"
          :configuration="add.configurationMiddle"
          :table-data="tableData"
          :hide-page="true"
          :table-height="550"
          :min-height="400"
          @tableBtnClick="tableBtnClick"
          @cell_change="handleTableChange"
          @row_change="handleTableRowChange"
          @row_focus="handleTableRowFocus"
          @cell_click="handleTableCellClick"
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
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { buttonDataPermission } from "@/utils/permission";
import { excuteResult } from "@/utils/common-function";
import { subCustomer } from "@/api/base/customer";
import * as receiveApi from "@/api/bill/receive";
import AdvancedForm from "@/components/AdvancedForm";
import Stamp from "@/components/Stamp";
import TemplatePrint from "@/components/TemplatePrint";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { accAdd, accSub } from "@/utils/math.js";
import BillReceiptCoverDud from "./BillReceiptCoverDud";
import BillReceiptImport from "./BillReceiptImport";
import bus from "@/utils/bus";
import ColumnConfig from "@/components/ColumnConfig";
export default {
  name: "ProceedsReceipt",
  components: {
    AdvancedForm,
    BillReceiptImport,
    TemplatePrint,
    Stamp,
  },
  data() {
    return {
      rowFocusIndex: 0,
      id: "",
      state: "EDIT",
      receiveType: "",
      receiptLoading: false,
      add: {
        buttonList: [
          {
            col: "primary",
            type: "billReceiptImport",
            text: "导入单据",
            status: ["EDIT"],
            receiveType: ["正式"],
          },
          {
            col: "primary",
            type: "add",
            text: "添加明细",
            status: ["EDIT"],
            receiveType: ["预收"],
          },
          {
            col: "primary",
            type: "edit",
            text: "编辑",
            status: ["SAVED"],
            receiveType: ["正式", "预收"],
          },
          {
            col: "primary",
            type: "save",
            text: "保存",
            status: ["EDIT"],
            receiveType: ["正式", "预收"],
            btnPermissionSingle: "receipt:edit",
            btnLoading: false,
            disabled: false,
          },
          {
            col: "primary",
            type: "audit",
            text: "审核",
            btnLoading: false,
            disabled: false,
            status: ["SAVED"],
            receiveType: ["正式", "预收"],
            btnPermissionSingle: "receipt:review",
          },
          {
            col: "primary",
            type: "unreview",
            text: "反审核",
            status: ["REVIEWED"],
            btnLoading: false,

            receiveType: ["正式", "预收"],
            btnPermissionSingle: "receipt:unreview",
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: ["EDIT", "SAVED", "REVIEWED", "FINISHED", "DELETED"],
            receiveType: ["正式", "预收"],
          },
          {
            col: "warning",
            type: "edit_column",
            text: "编辑列",
            status: ["EDIT", "SAVED", "REVIEWED", "FINISHED", "DELETED"],
            receiveType: ["正式", "预收"],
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
            icon: "el-icon-view",
            handleType: "edit",
            text: "查看",
          },
        ],
      },
      tableOperate1: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 100,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "el-icon-folder-opened",
            handleType: "edit",
            text: "查看",
          },
        ],
      },
      emptyColumn: {
        visible: true,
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
          value: '销售发票',
          label: '销售发票',
          children: []
        }
      ],
    };
  },
  computed: {
    // 计算物料总价
    totalAmount() {
      let totalAmount = 0;
      this.tableData.content.forEach((item) => {
        totalAmount = accAdd(totalAmount, item.receiveAmount);
      });
      return excuteResult(
        accSub(
          accAdd(totalAmount, this.counteractAmount),
          this.totalUnusualAmount
        ).toFixed(this.amountDecimal)
      );
    },
    // 计算物料总价
    totalUnusualAmount() {
      let totalAmount = 0;
      this.tableData.content.forEach((item) => {
        totalAmount = accAdd(totalAmount, item.unusualAmount || 0);
      });
      return accAdd(totalAmount, 0).toFixed(this.amountDecimal);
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
          Object.assign({}, this.$route, {
            title: `(${this.receiveType})收款管理编辑`,
          })
        );
      } else {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, {
            title: `(${this.receiveType})收款管理查看`,
          })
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
          const formUpperData = this.$refs["formUpper"].returnFormData();
          if (!formUpperData.receiveType) {
            const fromData = {};
            if (this.receiveType == "正式") {
              fromData.receiveType = "正式";
            } else {
              fromData.receiveType = "预收";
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
  created() {
    setTimeout(() => {
      const { id = "", receiveType = "" } = this.$route.query;
      this.id = id;
      this.receiveType = receiveType;
      if (this.state == "EDIT") {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, {
            title: `(${this.receiveType})收款管理编辑`,
          })
        );
      } else {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, {
            title: `(${this.receiveType})收款管理查看`,
          })
        );
      }
      // 初始化数据
      this.initFormTableData();
      this.hanleLayoutData_add();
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
      }
      const res = await receiveApi.getDownUpData(query);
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
        let query = { id: items[1] };
        const route = this.$store.state.tagsView.visitedViews.find(
          (item) => item.name == "SalesInvoice"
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
                    this.$router.push({ name: "SalesInvoice", query });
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
                this.$router.push({ name: "SalesInvoice", query });
              });
          }
        } else {
          this.$router.push({ name: "SalesInvoice", query });
        }
      }
      // 取消选中
      this.$refs.upCascaderRef.clearCheckedNodes();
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
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        const params = {
          id: this.id,
        };
        this.receiptLoading = true;
        receiveApi
          .billReceiveGetById(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              // console.log(res,"保存后数据回显")
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              fromData.receiveDetailsDtoList.forEach((item) => {
                this.tableMergeParams(item);
                item.number = item.number
                  ? item.number.toFixed(this.numberDecimal)
                  : (0).toFixed(this.numberDecimal);
                // item.originalPrice=item.taxPrice?item.taxPrice.toFixed(this.priceDecimal):(0).toFixed(this.priceDecimal);
                item.originalAmount = item.originalAmount
                  ? item.originalAmount.toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal);
                item.unusualAmount = item.unusualAmount.toFixed(
                  this.amountDecimal
                );

                // item.counteractAmount=(item.counteractAmount).toFixed(this.amountDecimal);
                item.invoiceAmount = item.invoiceAmount
                  ? item.invoiceAmount.toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal);
                item.offsetAmount = Number(item.offsetAmount).toFixed(
                  this.amountDecimal
                );
                item.receiveAmount = item.receiveAmount.toFixed(
                  this.amountDecimal
                );
                this.$set(
                  item,
                  "hilight",
                  item.offsetRecordList.length > 0 ? 1 : ""
                );
                this.tableData.content.push(item);
              });
              // 处理冲抵数据
              // this.oldOffsetRecordList = fromData.
              // this.offsetRecordList = fromData.offsetRecordList
              this.counteractAmount = fromData.counteractAmount;
              this.initComponentEdit();
              this.add.configurationMiddle.splice(
                this.add.configurationMiddle.length - 1,
                1
              );
              this.receiptLoading = false;
              // 赋值原始打印参数
              this.originalPrintData = fromData;
              this.printParams();
              // 子公司下拉
              if (fromData.customerId) {
                subCustomer(fromData.customerId).then((res) => {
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
        JSON.stringify(printDataObj.receiveDetailsDtoList)
      );
      delete printDataObj.receiveDetailsDtoList;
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
          // if (this.id && item.fieldName == "customerId") {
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
      console.log(this.tableData.content, selectedList);
      // console.log(selectedList);
      if (selectedList.length > 0) {
        this.tableData.content.forEach((item_2) => {
          selectedList.forEach((item, index) => {
            if (item.outStorageDetailsId == item_2.outStorageDetailsId) {
              selectedList.splice(index, 1);
            }
          });
        });
        // return
        selectedList.forEach((item) => {
          const _item = {
            currencyTypeId: item.currencyTypeId || null,
            saleDeliveryId: item.saleDeliveryId,
            saleDeliveryCode: item.saleDeliveryCode,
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
            hasReceiveAmount: item.hasReceiveAmount
              ? item.hasReceiveAmount.toFixed(this.priceDecimal)
              : (0).toFixed(this.priceDecimal), // 已收款金额
            originalAmount: item.taxAmount
              ? item.taxAmount.toFixed(this.amountDecimal)
              : (0).toFixed(this.amountDecimal), // 应收金额
            receiveAmount: (
              Number(item.taxAmount || 0) - Number(item.hasReceiveAmount || 0)
            ).toFixed(this.amountDecimal), // 实收金额
            unusualAmount: (0).toFixed(this.amountDecimal), // 异常处理
            counteractAmount: (0).toFixed(this.amountDecimal), // 冲抵金额
            salesman: item.salesman,
            salesmanId: item.salesmanId,
            remark: item.remark,
            outStorageCode: item.outStorageCode,
            outStorageDetailsId: item.outStorageDetailsId,
            outStorageId: item.outStorageId,
            saleOrderCode: item.saleOrderCode,
            saleOrderId: item.saleOrderId,
            workCode: item.workCode,
            workId: item.workId,
            invoiceAmount: item.taxAmount
              ? item.taxAmount.toFixed(this.amountDecimal)
              : (0).toFixed(this.amountDecimal),
            offsetAmount: (0).toFixed(this.amountDecimal),
          };
          const _item2 = this.tableMergeParams(_item);
          this.tableData.content.push(_item2);
          let money = JSON.parse(JSON.stringify(this.counteractAmount));
          for (let i = 0; i < this.tableData.content.length; i++) {
            if (money <= this.tableData.content[i].originalAmount) {
              this.tableData.content[i].offsetAmount = money;
              this.tableData.content[i].receiveAmount = (
                selectedList[i].taxAmount || 0 - money
              ).toFixed(this.amountDecimal);
              money = 0;
            } else {
              this.tableData.content[i].offsetAmount =
                this.tableData.content[i].originalAmount;
              money = money - this.tableData.content[i].originalAmount;
              this.tableData.content[i].receiveAmount = (0).toFixed(
                this.amountDecimal
              );
            }
          }
        });
      }
    },
    // 添加明细
    addReceiptRow() {
      const _item = {
        saleDeliveryId: "",
        saleDeliveryCode: "",
        outStorageCode: "",
        materialName: "",
        materialId: "",
        size: "",
        unit: "",
        number: 0,
        originalPrice: 0,
        originalAmount: 0,
        receiveAmount: 0,
        unusualAmount: 0,
        counteractAmount: 0,
        salesman: "",
        salesmanId: "",
        remark: "",
      };
      if (this.receiveType == "预收" && this.tableData.content.length >= 1) {
        this.$message.warning("只能添加一条预收明细信息!");
        return;
      }
      this.tableData.content.push(this.tableMergeParams(_item));
    },
    // 选择冲抵数据
    selectReceiptCoverDudData(selectList, delList) {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const row = this.tableData.content[this.rowFocusIndex];
      let counteractAmount = 0;
      let tableCounteractAmount = 0;
      const receiveOffsetRecordDtoList = [];
      this.offsetRecordList = [];
      selectList.forEach((item) => {
        this.offsetRecordList.push({
          amount: item.amount,
          id: "",
          preReceiveId: item.id,
        });
        receiveOffsetRecordDtoList.push({
          receiveId: this.dataId || "",
          receiveDetailsId: row.id || "",
          preReceiveId: item.preReceiveId || "",
          preReceiveDetailsId: item.preReceiveDetailsId || "",
          amount: item.amount,
          paymentDate: item.receiveDate,
          remark: item.remark,
          code: item.code,
          // id: item.id || ''
        });
        if (this.receiveType == "正式") {
          // counteractAmount = accAdd(counteractAmount, item.offset)
          tableCounteractAmount = accAdd(tableCounteractAmount, item.amount);
        }
      });
      // 还原已冲抵id
      // this.oldOffsetRecordList.forEach((item) => {
      //   this.offsetRecordList.forEach((item2) => {
      //     if (item.preReceiveId == item2.preReceiveId) {
      //       item2.id = item.id
      //       return
      //     }
      //   })
      // })

      this.tableData.content[this.rowFocusIndex].offsetAmount =
        tableCounteractAmount;
      this.tableData.content[this.rowFocusIndex].offsetRecordList =
        receiveOffsetRecordDtoList;
      // this.tableData.content[this.rowFocusIndex].receiveOffsetRecordDeleteList = delList
      this.tableData.content.forEach((item) => {
        counteractAmount += Number(item.offsetAmount);
      });
      formUpperData.counteractAmount = counteractAmount;
      this.counteractAmount = counteractAmount;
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
      if (!formUpperData.customerId) {
        this.showMessage("警告", "未选择客户", "warning");
        return false;
      }
      // 表格数据校验
      if (this.tableData.content.length == 0) {
        this.showMessage("警告", "未添加明细数据", "warning");
        return false;
      }
      // 表格数据校验
      const detailValid = true;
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
      if (this.commonValid()) {
        const formUpperData = this.$refs["formUpper"].returnFormData();
        const formLowerData = this.$refs["formLower"].returnFormData();
        const params = Object.assign(
          {},
          formUpperData,
          formLowerData,
          this.extendParams
        );
        params["receiveDetailsDtoList"] = this.tableData.content;
        params["id"] = this.id;
        params["delList"] = this.delList;
        params["state"] = this.state;
        params["amount"] = this.totalAmount;
        params["unusualAmount"] = this.totalUnusualAmount;
        params["unusual"] = this.totalUnusualAmount;
        if (this.receiveType == "正式") {
          const delOffsetRecordList = [];
          this.oldOffsetRecordList.forEach((item) => {
            let hasRecord = false;
            this.offsetRecordList.forEach((item2) => {
              if (item.preReceiveId == item2.preReceiveId) {
                item2.id = item.id;
                hasRecord = true;
                return;
              }
            });
            if (hasRecord == false) {
              delOffsetRecordList.push(item.id);
            }
          });
          params["offsetRecordList"] = this.offsetRecordList;
          params["delOffsetRecordList"] = delOffsetRecordList;
        }
        return params;
      }
      return null;
    },
    /**
     *按钮列表click事件
     */
    stateLoading(type, state = true) {
      this.receiptLoading = state;
    },
    handleClickSave(val, index) {
      this.stateLoading(val);
      const params = this.commonMergeParams();
      if (params == null) {
        this.stateLoading(val, false);
        return;
      }
      receiveApi
        .billReceiveSave(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
              // this.add.buttonList[2].btnLoading = false;
              // console.log(res, "保存后数据值");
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
      receiveApi
        .billReceiveReview(params)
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

      const params = {
        id: this.id,
      };
      receiveApi
        .billReceiveUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.stateLoading(val, false);

              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            this.$message.success("反审核成功！");
            // 初始化数据
            this.stateLoading(val, false);

            this.initFormTableData();
          } else {
            this.stateLoading(val, false);
          }
        })
        .catch(() => {
          this.stateLoading(val, false);
        });
    },
    // 选择客户
    handleSelectChange(val, item) {
      if (item.fieldName == "customerId") {
        const formUpperData = this.$refs["formUpper"].returnFormData();
        formUpperData.subCompanyId = "";
        this.$refs["formUpper"].copyFromData(formUpperData);
        // 如果未保存过，清理表格相关数据、冲抵数据
        if (!this.id) {
          this.tableData.content = [];
          formUpperData.counteractAmount = "";
          this.counteractAmount = 0;
          this.offsetRecordList = [];
        }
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
      }
    },
    /**
     * 打开导入单据选择
     */
    showBillReceiptImport() {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      if (!formUpperData.customerId) {
        this.$message.warning("请先选择客户!");
        return;
      }
      // 拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: BillReceiptImport,
          parent: this,
          data: {
            customerId: formUpperData.customerId,
          },
        },
        area: defaultWindowSize(),
        title: "导入单据",
        shade: true,
        shadeClose: false,
        maxmin: true, // 开启最大化最小化
        minBtnOnly: false, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        resize: true, // 允许拉伸
        offset: iframeLocation(),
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
      // 原始数据
      const formDataUpperConfig = findConfig("602");
      let tableDataConfig = null;
      if (this.receiveType == "正式") {
        tableDataConfig = findConfig("603");
      } else {
        tableDataConfig = findConfig("605");
      }
      const formDataLowerConfig = findConfig("604");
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
      formDataUpperConfigCopy.layoutDetailsDtos.forEach((item) => {
        if (item.fieldName == "counteractAmount") {
          if (this.receiveType == "正式") {
            item.visible = true;
          } else {
            item.visible = false;
          }
        }
      });

      const formDataLowerConfigCopy = JSON.parse(
        JSON.stringify(formDataLowerConfig)
      );
      const tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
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
      await getSelectData(this.add.configurationLower);

      this.initTableInputParams(this.add.configurationMiddle);
    },
    /**
     * 编辑列后的更新
     */
    layoutRefresh() {
      this.hanleLayoutData_add();
      // 拿下拉数据
      getSelectData(this.add.configurationUpper);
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
     * 冲抵金额
     */
    showCounteractAmount(paymentOffsetRecordDtoList) {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      if (!formUpperData.customerId) {
        this.$message.warning("请先选择客户!");
        return;
      }
      // 拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: BillReceiptCoverDud,
          parent: this,
          data: {
            state: this.state,
            customerId: formUpperData.customerId,
            paymentOffsetRecordDtoList: {
              content: paymentOffsetRecordDtoList.length
                ? paymentOffsetRecordDtoList
                : [],
            },
          },
        },
        area: defaultWindowSize(),
        title: "预收冲抵",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        resize: true, // 允许拉伸
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableData) {
      console.log("handleTableChange");
    },
    handleTableRowChange(row, fieldName, index, tableData) {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      let counteractAmount = 0;
      console.log("handleTableRowChange");
      tableData.content.forEach((item) => {
        counteractAmount += Number(item.offsetAmount);
      });
      formUpperData.counteractAmount = counteractAmount;
      this.counteractAmount = counteractAmount;
      this.$refs["formUpper"].copyFromData(formUpperData);
    },
    handleTableRowFocus(row, fieldName, index, tableData) {
      console.log("handleTableRowFocus");
      this.rowFocusIndex = index;
      if (fieldName === "offsetAmount") {
        this.showCounteractAmount();
      }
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
      console.log(row, handleType, index);
      // 删除
      if (handleType == "delete") {
        this.handleDelete(row, index);
        return;
      } else if (handleType == "edit") {
        console.log("edit");
        this.showCounteractAmount(row.offsetRecordList);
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
      // 拿对应的dialog数据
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
        resize: false, // 允许拉伸
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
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
.vl-notify-content {
  position: relative;
}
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
