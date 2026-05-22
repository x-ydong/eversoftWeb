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
            :disabled="item.disabled"
            size="mini"
            @click="handleBtnClick(item.type)"
            >{{ item.text }}</el-button
          >
        </template>
        <!-- 打印 -->
        <!-- <template-print
          v-if="state == 'REVIEWED' || (state == 'SAVED' && id)"
          :module-name="receiveType == '正式' ? 'RECEIVE' : 'ADV_RECEIVE'"
          :print-template="printTemplate"
        /> -->
      </div>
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
          :is-show-summary="true"
          :sum-methods="getSummaries"
          @tableBtnClick="tableBtnClick"
          @cell_change="handleTableChange"
          @row_change="handleTableRowChange"
          @row_focus="handleTableRowFocus"
          @cell_click="handleTableCellClick"
        />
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
      <!-- <div style="height: 50px" /> -->
    </div>
  </div>
</template>

<script>
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { buttonDataPermission } from "@/utils/permission";
import { excuteResult } from "@/utils/common-function";
import AdvancedForm from "@/components/AdvancedForm";
import * as verifyApi from "@/api/verify/verify";
// import AdvancedTable from "@/components/AdvancedTable";
// import TemplatePrint from "@/components/TemplatePrint";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { accMul, accAdd, accDiv, accSub } from "@/utils/math.js";
import bus from "@/utils/bus";
import ColumnConfig from "@/components/ColumnConfig";
import orderImport from "./Import.vue";
export default {
  name: "VerifyOutReceipt",
  components: {
    AdvancedForm,
    // AdvancedTable,
    // TemplatePrint,
  },
  props: {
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
      rowFocusIndex: 0,
      id:"",
      state: "EDIT",
      receiptLoading: false,
      add: {
        buttonList: [
          {
            col: "primary",
            type: "orderImport",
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
            status: ["EDIT"],
            //btnPermissionSingle: "receipt:save",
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
            //btnPermissionSingle: "receipt:review",
          },
          {
            col: "primary",
            type: "unreview",
            text: "反审核",
            status: ["REVIEWED"],
            btnLoading: false,
            //btnPermissionSingle: "receipt:unreview",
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
      tableInputField: {},
      delList: [],
      oldOffsetRecordList: [], // 原始冲抵数据
      offsetRecordList: [], // 当前冲抵数据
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
      // 含税总额
      allAmount: 0,
      // 对账总数
      allNumber: 0,
    };
  },
  watch: {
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
          this.$refs["formUpper"].copyFromData(formUpperData);
        }
      },
      deep: true,
      immediate: true,
    },
    state(val){
      if(val == 'EDIT'){
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `外协往来对账编辑` })
        );
      }else{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `外协往来对账查看` })
        );
      }
    }
  },
  created() {
    this.id = this.$route.query.id
    if (this.state == 'EDIT') {
      this.$store.dispatch(
        "tagsView/updateVisitedView",
        Object.assign({}, this.$route, { title: `外协往来对账编辑` })
      );
    } else {
      this.$store.dispatch(
        "tagsView/updateVisitedView",
        Object.assign({}, this.$route, { title: `外协往来对账查看` })
      );
    }
    // 初始化数据
    this.initFormTableData();
    bus.$on("refresh", this.layoutRefresh);
    bus.$on("selectOrderData2", this.reception);
    // 按钮权限
    const buttonList = this.add.buttonList;
    this.add.buttonList = buttonDataPermission(
      buttonList,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("selectOrderData2");
    bus.$off("refresh");
  },
  mounted() {
    this.hanleLayoutData_add();
    getSelectData(this.add.configurationUpper,{contactType:'外协单位'});
    getSelectData(this.add.configurationLower);
    // 对账日期默认赋值为当前时间
    this.initDate();
  },
  methods: {
    initDate() {
      // 获取新的时间
      const date = new Date()
      // 获取当前时间的年份转为字符串
      const year = date.getFullYear().toString()
      // 获取月份，由于月份从0开始，此处要加1，判断是否小于10，如果是在字符串前面拼接'0'
      const month =
        date.getMonth() + 1 < 10
          ? '0' + (date.getMonth() + 1).toString()
          : (date.getMonth() + 1).toString()
      // 获取天，判断是否小于10，如果是在字符串前面拼接'0'
      const da =
        date.getDate() < 10
          ? '0' + date.getDate().toString()
          : date.getDate().toString();
      let form = this.$refs["formUpper"].returnFormData();
      let checkDate = year + '-' + month + '-' + da;
      this.$set(form,'checkDate', checkDate);
      this.$forceUpdate();
    },
    /**
     * 修改table单元格
     */
    handleTableCellClick(row, fieldName, index) {
      console.log(row, 33333333);
    },
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        this.receiptLoading = true
        verifyApi
          .verifyGetById(this.id)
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
              fromData.accountCheckingDetailsDtoList.forEach((item) => {
                this.tableMergeParams(item);
                item.number = item.number
                  ? item.number.toFixed(this.numberDecimal)
                  : (0).toFixed(this.numberDecimal);
                this.tableData.content.push(item);
              });
              this.initComponentEdit();
              // 表格数据操作回显操作处理,禁止删除操作列
              this.add.configurationMiddle.splice(
                this.add.configurationMiddle.length - 1,
                1
              );
              this.receiptLoading = false
              // 赋值原始打印参数
              this.originalPrintData = fromData;
              this.printParams();
              // 子公司下拉
              // if (fromData.customerId) {
              //   subCustomer(fromData.customerId).then((res) => {
              //     if (res.success) {
              //       const options = res.data.content;
              //       this.add.configurationUpper.forEach((item) => {
              //         if (item.fieldName === "subCompanyId") {
              //           item.dataSource = options;
              //           item.dataSourceCopy = options;
              //         }
              //       });
              //     }
              //   });
              // }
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
        JSON.stringify(printDataObj.accountCheckingDetailsDtoList)
      );
      delete printDataObj.accountCheckingDetailsDtoList;
      this.printTemplate.main.push(printDataObj);
      // -----------------------------打印数据end
    },
    // 合计
    getSummaries(param) {
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = '合计';
          return;
        }
        if (
          column.property != "resourceCode"
          && column.property != "number"
          && column.property != "taxAmount"
          && column.property != "tax"
          && column.property != "amount"
        ) {
          sums[index] = '';
          return;
        }
        const values = data.map((item) => Number(item[column.property]));
        if (!values.every((value) => isNaN(value))) {
          sums[index] = values.reduce((prev, curr) => {
            const value = Number(curr);
            if (!isNaN(value)) {
              return prev + curr;
            } else {
              return prev;
            }
          }, 0);
        } else {
          sums[index] = "--";
        }
        if (column.property == 'taxAmount') {
          this.allAmount = sums[index];
        }
        if (column.property == 'number') {
          this.allNumber = sums[index];
        }
      });
      return sums;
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
    /**
     * 提交公共校验
     */
    commonValid() {
      const validUpper = this.$refs["formUpper"].validateFormData();
      const validMiddle = this.$refs["formMiddle"].validateFormData();
      const validLower = this.$refs["formLower"].validateFormData();
      // 保底必填参数校验
      const formUpperData = this.$refs["formUpper"].returnFormData();
      // if (!formUpperData.customerId) {
      //   this.showMessage("警告", "未选择客户", "warning");
      //   return false;
      // }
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
        params["accountCheckingDetailsDtoList"] = this.tableData.content;
        params["id"] = this.id;
        params["delList"] = this.delList;
        params["state"] = this.state;
        params['amount'] = this.allAmount;
        params["number"] = this.allNumber;
        params["type"] = '外协往来';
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
    handleClickSave(val, index) {
      this.stateLoading(val);
      const params = this.commonMergeParams();
      if (params == null) {
        this.stateLoading(val, false);
        return;
      }
      verifyApi
        .verifySave(params)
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
        case "orderImport":
          // 打开导入单据窗口
          this.orderImport();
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
      // const params = this.commonMergeParams();
      // if (params == null) {
      //   this.stateLoading(val, false);
      //   return;
      // }
      if (this.id) {
        verifyApi
        .verifyReview(this.id).then((res) => {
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
      } else {
        this.$message.warning('请先保存单据后审核!')
      }
    },
    /**
     * 单据反审
     */
    handleUnreview(val) {
      this.stateLoading(val);
      verifyApi
        .verifyUnReview(this.id)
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
      console.log(val, item);
    },
    /**
     * 打开导入单据选择
     */
    orderImport() {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      this.$layer.iframe({
        content: {
          content: orderImport,
          parent: this,
          data: { type: '外协往来' },
        },
        area: defaultWindowSize(),
        title: "单据导入",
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
            number: item.remainingNumber
              ? item.remainingNumber.toFixed(this.numberDecimal)
              : (0).toFixed(this.numberDecimal),
            taxPrice: item.taxPrice
              ? item.taxPrice.toFixed(this.priceDecimal)
              : (0).toFixed(this.priceDecimal),
            taxAmount: item.taxAmount.toFixed(
              this.amountDecimal
            ),
            price: item.price,
            amount: item.amount.toFixed(
              this.numberDecimal
            ),
            processName: item.processName,
            partName: item.partName,
            outNumber: item.outNumber,
            tax: accSub(Number(item.taxAmount), Number(item.amount)),
            resourceUpCode: item.resourceUpCode,
            remark: item.remark,
            size: item.size,
            unit: item.unit,
            orderCode: item.saleOrderCode,
            saleOrderId: item.saleOrderId,
            contactId: item.contactId,
            resourceDetailsId: item.resourceDetailsId,
            resourceId: item.resourceId,
            resourceCode: item.resourceCode,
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
      // this.calcTotalAmount();
    },
    /**
     * tabclick
     */
    handleClick() {},
    /**
     * 新增订单-自定义布局数据处理
     */
    hanleLayoutData_add() {
      // 原始数据
      const formDataUpperConfig = findConfig("1172");
      let tableDataConfig = findConfig("1173");
      const formDataLowerConfig = findConfig("1174");
      // 外协导入表单特异化处理
      tableDataConfig.layoutDetailsDtos.forEach(item =>{
        if (item.fieldName == 'materialName') {
          item.label = '成品名称'
        }
        if (item.fieldName == 'partName') {
          item.label = '部件名称'
        }
        if (item.fieldName == 'processName') {
          item.label = '工艺'
        }
        if (item.fieldName == 'outNumber') {
          item.label = '外协数量'
        }
        if (item.fieldName == 'number') {
          item.label = '回单数量'
        }
        if (item.fieldName == 'inOutDate') {
          item.label = '回单时间'
        }
        if (
          item.fieldName == 'hasCheckingNumber' ||
          item.fieldName == 'hasCheckingNumber' ||
          item.fieldName == 'remainingNumber' ||
          item.fieldName == 'remainingAmount' ||
          item.fieldName == 'cusOrderCode' ||
          item.fieldName == 'cusBatchNo'
        ) {
          item.visible = false
        }
      })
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
      // 拿下拉数据
      getSelectData(this.add.configurationUpper,{contactType:'外协单位'});
      // getSelectData(this.add.configurationLower)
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
     * 修改table单元格
     */
    handleTableChange(val, tableRowData, fieldName) {
      tableRowData.content.forEach((item, index, arr) => {
        this.calcAmount(item, index);
      });
    },
    handleTableRowChange(row, fieldName, index, tableData) {
      console.log("handleTableRowChange", row, fieldName, index, tableData);
    },
    // 计算金额
    calcAmount(row, index) {
      row.taxAmount = accMul(row.taxPrice ? Number(row.taxPrice) : 0, Number(row.number));
      // 无税单价
      row.price = accDiv(
        row.taxPrice ? Number(row.taxPrice) : 0,
        accAdd(1, accDiv(row.taxRate ? Number(row.taxRate) : 0, 100)),
        this.priceDecimal
      );
      row.amount = accMul(row.price, Number(row.number), this.amountDecimal);
      row.tax = accSub(Number(row.taxAmount), Number(row.amount));
    },
    handleTableRowFocus(row, fieldName, index, tableData) {
      console.log("handleTableRowFocus", row, fieldName, index, tableData);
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
