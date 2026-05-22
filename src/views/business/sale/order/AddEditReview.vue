<template>
  <div class="app-container" v-loading="receiptLoading">
    <div class="add">
      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button
            v-if="item.status.includes(state)"
            :key="index"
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
          :module-name="'SALE_DELIVERY'"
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
        @chooseDialog="handleChooseDialog"
        @selectChange="formSelectChange"
      />
      <div>
        <AdvancedForm
          ref="formMiddle"
          :hide-page="true"
          :form-name="'formMiddle'"
          :configuration="add.configurationMiddle"
          :table-data="tableData"
          :table-height="550"
          :min-height="400"
          :loading="loading"
          @tableBtnClick="tableBtnClick"
          @cell_change="handleTableChange"
          @tableVisibleChange="handleVisibleChange"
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
        @selectChange="downSelectChange"
      />
    </div>
  </div>
</template>

<script>
import LinkMan from "@/components/LinkMan";
import crudCustomer from "@/api/base/customer";
import * as commonApi from "@/api/common";
import AdvancedForm from "@/components/AdvancedForm";
import TemplatePrint from "@/components/TemplatePrint";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import Stamp from "@/components/Stamp";
import * as orderApi from "@/api/sale/order.js";
import {
  findConfig,
  numberToUpper,
  getSelectData,
  getDeliveryAddressKmCustomerId
} from "@/utils/configuration.js";
import { accMul, accAdd, accDevide, accDiv } from "@/utils/math.js";
import Import from "./Import.vue";
import ImportWordOrder from "./ImportWordOrder";
import WorkOrder from "@/components/WorkOrder";
import bus from "@/utils/bus";
import ColumnConfig from "@/components/ColumnConfig";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { buttonDataPermission } from "@/utils/permission";
import { excuteResult } from "@/utils/common-function";
import { initData } from "@/api/data";
export default {
  name: "SaleReceipt",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Import,
    ImportWordOrder,
    WorkOrder,
    TemplatePrint,
    LinkMan,
    Stamp,
  },
  data() {
    return {
      id: '',
      state: "EDIT",
      add: {
        // 联系人数据
        linkMan: [],
        buttonList: [
          {
            col: "",
            type: "importOrder",
            text: "导入订单",
            status: ["EDIT"],
          },
          {
            col: "",
            type: "importWorkOrder",
            text: "导入工单",
            status: ["EDIT"],
          },
          {
            col: "",
            type: "edit",
            text: "编辑",
            btnLoading: false,
            status: ["SAVED"]
          },
          {
            col: "",
            type: "save",
            text: "保存",
            btnLoading: false,
            status: ["EDIT"],
            btnPermissionSingle: "sale:save",
          },
          {
            col: "",
            type: "audit",
            text: "审核",
            btnLoading: false,
            status: ["SAVED"],
            btnPermissionSingle: "sale:review",
          },
          {
            col: "",
            type: "unreview",
            text: "反审核",
            btnLoading: false,
            status: ["REVIEWED"],
            btnPermissionSingle: "sale:unreview",
          },
          {
            col: "",
            type: "close",
            text: "关闭",
            status: ["EDIT","SAVED", "REVIEWED", "FINISHED", "DELETED"],
          },
          {
            col: "",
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
      configurationArr: [],
      originalPrintData: {}, // 审核后打印数据
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
      },
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
      deliveryAddress: [],
      contentAddress: [],
      receiptLoading: false,
      showUpPopover: false,
      showDownPopover: false,
      // 上查数据列表
      upOrderList: [
        {
          value: '订单',
          label: '订单',
          children: []
        }
      ],
      // 下查数据列表
      downOrderList: [
        {
          value: '销售出库',
          label: '销售出库',
          children: []
        }
      ],
    };
  },
  watch:{
    state(val){
      if(val == 'EDIT'){
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '销售单编辑' })
        );
      }else{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '销售单查看' })
        );
      }
    }
  },
  computed: {
    // 计算物料总价
    totalAmount() {
      let totalAmount = 0;
      this.tableData.content.forEach((item) => {
        const amt = Number(item.amount) || 0;
        totalAmount = accAdd(totalAmount, amt);
      });
      return totalAmount;
    },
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
          Object.assign({}, this.$route, { title: '销售单编辑' })
        );
      },0)
    }

    // 初始化数据
    this.initFormTableData();
    bus.$on("selectOrderData", this.reception);
    bus.$on("ImportWordOrder", this.importWordOrder);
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
    bus.$off("reception");
    bus.$off("ImportWordOrder");
    bus.$off("selectedWorkOrder");
    bus.$off("selectData");
    bus.$off("selectOrderData");
    bus.$off("select_linkman");
  },
  mounted() {
    this.queryOrderNum();
    this.hanleLayoutData_add();
    // getSelectData(this.add.configurationUpper)
    // getSelectData(this.add.configurationLower)
    // 解决下部表单验证失效的问题
    setTimeout(() => {
      if (!this.id) {
        const lower = {};
        this.add.configurationLower.forEach((item) => {
          if (item.validate_rules) {
            lower[item.fieldName] = "";
          }
        });
        this.$refs["formLower"].copyFromData(lower);
        this.$refs["formLower"].clearValidate();
      }
    }, 500);
    /**
     * 选择联系人
     */
    bus.$on("select_linkman", (val) => {
      // 对选中联系人的数据进行处理
      const res = this.$refs["formUpper"].returnFormData();
      res.linkman = val[0].linkman;
      res.tel = val[0].tel;
      this.$refs["formUpper"].copyFromData(res);
    });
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
        orderType: arr[0]
      }
      const res = await orderApi.getDownUpData(query);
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
          (item) => item.name == "OrderReceipt"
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
                    this.$router.push({ name: "OrderReceipt", query: { id: items[1] } });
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
                this.$router.push({ name: "OrderReceipt", query: { id: items[1] } });
              });
          }
        } else {
          this.$router.push({ name: "OrderReceipt", query: { id: items[1] } });
        }
      }
      // 取消选中
      this.$refs.upCascaderRef.clearCheckedNodes();
    },
    async handleDownExpandChange(arr) {
      let query = {
        checkType: 'down',
        id: this.id,
        orderType: arr[0]
      }
      const res = await orderApi.getDownUpData(query);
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
        let query = {titleName: "销售", id: items[1]};
        const route = this.$store.state.tagsView.visitedViews.find(
          (item) => item.name == 'OutStorageReceipt'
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
                    this.$router.push({ name: "OutStorageReceipt", query });
                  });
              }) .catch(() => {
                //取消就跳转到已经打开的单据
                this.$router.push(route);
              });
          }else{
            this.$store
              .dispatch("tagsView/delView", route)
              .then(({ visitedViews }) => {
                this.$router.push({ name: "OutStorageReceipt", query });
              });
          }
        }else{
          this.$router.push({ name: "OutStorageReceipt", query });
        }
      }
      // 取消选中
      this.$refs.downCascaderRef.clearCheckedNodes();
    },
    /**
     * formatDataSource
     */
    async formatDataSource(id = "") {
      //送货地址
      const res = await crudCustomer.addressKmGet(id);
      const content = res.data.content.map((item) => {
        return {
          key: item.id,
          label: item.address,
          name: null,
          value: item.id,
        };
      });
      // const res = await getDeliveryAddressKmCustomerId(id);
      this.add.configurationLower.map((item) => {
        if (item.fieldName == "deliveryAddress") {
          item.dataSource = content ? content : [];
          this.deliveryAddress = content ? content : [];
          item.dataSourceCopy = JSON.parse(JSON.stringify(item.dataSource));
        }
      });
      // 联系人
      /*const res2 = await getLinkmanAccordingCustomerId(id);
      this.add.configurationUpper.map((item) => {
        if (item.fieldName == "linkman") {
          item.dataSource = res2.data.content ? res2.data.content : [];
          item.dataSourceCopy = JSON.parse(JSON.stringify(item.dataSource));
        }
      });*/
    },
    queryOrderNum() {
      const params = { current: 1, size: 1 };
      orderApi.saleOrderDetailsVo(params).then((res) => {
        if (res.success) {
          this.add.buttonList[0].text =
            "导入订单(" + res.data.totalElements + ")";
        }
      });
    },

    downSelectChange(val, item) {
      console.log(val, item);
      this.$refs["formLower"].$forceUpdate();
      // console.log(e);
    },

    // 下拉选择改变
    formSelectChange(val, item) {
      if (item.fieldName == "deptId") {
        const params = { id: val };
        this.deptSelectChange(val, "id", ["id"]);
      }
      if (item.fieldName == "warehouseId") {
        // 将明细中的仓库全部替换
        this.tableData.content.forEach(item => {
          this.$set(item, 'warehouseId', val);
        })
      }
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
        const params = { id: this.id };
        orderApi
          .orderGetQuery(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              fromData.receivingUnit = fromData.receivingUnit
                ? fromData.receivingUnit
                : fromData.customerName;

              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // // 下拉框人员回显
              this.deptSelectChange(fromData.deptId, "id", ["id"], fromData.id);
              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              fromData.saleDeliveryDetailsDtoList.forEach((item) => {
                item.number = item.number
                  ? item.number.toFixed(this.numberDecimal)
                  : (0).toFixed(this.priceDecimal);
                item.taxPrice = item.taxPrice
                  ? item.taxPrice.toFixed(this.priceDecimal)
                  : (0).toFixed(this.priceDecimal);
                item.taxAmount = item.taxAmount
                  ? Number(item.taxAmount).toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal);
                item.price = item.price
                  ? item.price.toFixed(this.priceDecimal)
                  : (0).toFixed(this.priceDecimal);
                item.amount = item.amount
                  ? Number(item.amount).toFixed(this.amountDecimal)
                  : (0).toFixed(this.amountDecimal);
                item.giveawayNumber = item.giveawayNumber
                  ? item.giveawayNumber.toFixed(this.numberDecimal)
                  : (0).toFixed(this.numberDecimal);
                item.pcsNumber = item.pcsNumber
                  ? item.pcsNumber.toFixed(this.numberDecimal)
                  : (0).toFixed(this.numberDecimal);
                this.tableData.content.push(item);
              });
              // 缓存拓展参数
              // this.extendParams.workCode = fromData.workCode;
              // this.extendParams.workId = fromData.workId;
              // this.extendParams.saleOrderId = fromData.saleOrderId
              // this.extendParams.saleOrderCode = fromData.saleOrderCode
              // this.extendParams.customerName = fromData.customerName
              this.extendParams.customerId = fromData.customerId;

              crudCustomer.addressKmGet(fromData.customerId).then((res) => {
                const content = res.data.content.map((item) => {
                  return {
                    key: item.id,
                    label: item.address,
                    name: null,
                    value: item.id,
                  };
                });
                this.contentAddress = content
                this.add.configurationLower.map((item) => {
                  if (item.fieldName == "deliveryAddress") {
                    item.dataSource = content || [];
                    this.deliveryAddress = res.data.content ? res.data.content : [];
                    item.dataSourceCopy = JSON.parse(JSON.stringify(item.dataSource));
                  }
                });
              });

              //禁用操作和数据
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
          .catch(() => {})
          .finally(() => {
            this.loading = false;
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
        JSON.stringify(printDataObj.saleDeliveryDetailsDtoList)
      );
      delete printDataObj.saleDeliveryDetailsDtoList;
      // 插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase;
      const deliveryAddress = this.contentAddress.filter(item => item.key == printDataObj.deliveryAddress)
      if (deliveryAddress.length) {
        printDataObj.deliveryAddress = deliveryAddress[0].label
      } else {
        printDataObj.deliveryAddress = ""
      }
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
      configuration.forEach((item) => {
        item["readonly"] = true;
        // item['inputType'] = 'text'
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
    async selectedClient(row) {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));

      // 底部form赋值
      const formLowerData = this.$refs["formLower"].returnFormData();
      formLowerData.payStyleId = row[0].payStyleId;
      formLowerData.invoiceStyleId = row[0].invoiceStyleId;
      formLowerData.settleStyleId = row[0].settleStyleId;
      formLowerData.arriveStyleId = row[0].arriveStyleId;
      formLowerData.freightPay = row[0].freightPay;
      formLowerData.deliveryAddress = [];
      this.$refs["formLower"].copyFromData(formLowerData);
      formUpperDataCopy.customerName = row[0].name;
      formUpperDataCopy.customerId = row[0].id;
      formUpperDataCopy.linkman = row[0].linkman;
      formUpperDataCopy.tel = row[0].tel;
      console.log(
        row[0].address,
        formUpperDataCopy,
        "选择客户选择客户",
        this.add.configurationMiddle
      );
      // if (row[0].address) {
      //   const address = row[0].address.split("\n");
      //   if (address) {
      //     const address1 = address.slice(1, address.length);
      //     let dataSource = [];
      //     address1.forEach((item) => {
      //       dataSource.push({
      //         key: item,
      //         value: item,
      //         label: item,
      //       });
      //     });
      //     this.add.configurationMiddle.forEach((item) => {
      //       if (item.fieldName == "address") {
      //         item.dataSource = dataSource;
      //       }
      //     });
      //   }
      // }
      if (
        row[0].defaultSaleManItem != undefined &&
        row[0].defaultSaleManItem != null
      ) {
        formUpperDataCopy.dept = row[0].defaultSaleManItem.dept;
        formUpperDataCopy.deptId = row[0].defaultSaleManItem.deptId;
        formUpperDataCopy.salesmanId = row[0].defaultSaleManItem.id;
        formUpperDataCopy.salesman = row[0].defaultSaleManItem.username;
      }
      this.$refs["formUpper"].copyFromData(formUpperDataCopy);
      // 获取对应客户的地址
      const res = await crudCustomer.addressKmGet(row[0].id);
      const content = res.data.content.map((item) => {
        return {
          key: item.id,
          label: item.address,
          name: null,
          value: item.id,
        };
      });
      this.add.configurationLower.map((item) => {
        if (item.fieldName == "deliveryAddress") {
          item.dataSource = content || [];
          // this.deliveryAddress = res.data.content ? res.data.content : [];
          item.dataSourceCopy = JSON.parse(JSON.stringify(item.dataSource));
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
        this.showMessage("警告", "未导入订单数据", "warning");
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
        params["saleDeliveryDetailsDtoList"] = this.tableData.content;
        // if (!this.id) {
        params["resourceType"] = "OTHER";
        // }
        params["id"] = this.id;
        params["amount"] = this.totalAmount;
        params["delList"] = this.delList;
        
        // 处理 deliveryAddress：移除数组中的 null 元素，如果数组为空则设为 null
        if (Array.isArray(params.deliveryAddress)) {
          params.deliveryAddress = params.deliveryAddress.filter(addr => addr !== null);
          if (params.deliveryAddress.length === 0) {
            params.deliveryAddress = null;
          }
        }
        
        return params;
      }
      return false;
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
    /**
     *保存按钮操作
     */
    handleClickSave(val) {
      this.receiptLoading = true
      const params = this.commonMergeParams();
      if (params == false) {
        this.receiptLoading = false
        return;
      }
      orderApi
        .orderSave(params)
        .then(async (res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            const fromData = res.data.content;
            fromData.receivingUnit = fromData.receivingUnit
              ? fromData.receivingUnit
              : fromData.customerName;
            this.state = fromData.state;
            this.$refs["formUpper"].copyFromData(fromData);
            this.$refs["formLower"].copyFromData(fromData);
            // // 下拉框人员回显
            this.deptSelectChange(fromData.deptId, "id", ["id"], fromData.id);
            // 数据表格回显
            this.tableData.content = [];
            this.delList = [];
            fromData.saleDeliveryDetailsDtoList.forEach((item) => {
              item.number = item.number
                ? item.number.toFixed(this.numberDecimal)
                : (0).toFixed(this.priceDecimal);
              item.taxPrice = item.taxPrice
                ? item.taxPrice.toFixed(this.priceDecimal)
                : (0).toFixed(this.priceDecimal);
              item.taxAmount = item.taxAmount
                ? Number(item.taxAmount).toFixed(this.amountDecimal)
                : (0).toFixed(this.amountDecimal);
              item.price = item.price
                ? item.price.toFixed(this.priceDecimal)
                : (0).toFixed(this.priceDecimal);
              item.amount = item.amount
                ? Number(item.amount).toFixed(this.amountDecimal)
                : (0).toFixed(this.amountDecimal);
              item.giveawayNumber = item.giveawayNumber
                ? item.giveawayNumber.toFixed(this.numberDecimal)
                : (0).toFixed(this.numberDecimal);
              item.pcsNumber = item.pcsNumber
                ? item.pcsNumber.toFixed(this.numberDecimal)
                : (0).toFixed(this.numberDecimal);
              this.tableData.content.push(item);
            });

            // 赋值原始打印参数
            this.originalPrintData = fromData;
            this.printParams();
            //禁用操作和数据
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
            this.$message.success("保存成功！");
            this.receiptLoading = false
          } else {
            this.receiptLoading = false
          }
        })
        .catch(() => {
          this.receiptLoading = false
        });
    },
    /**
     *按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case "importOrder":
          // 打开导入订单窗口
          // let formUpperData = this.$refs["formUpper"].returnFormData();
          this.showimportOrder(this.extendParams.customerId);
          break;
        case "importWorkOrder":
          this.showimportWorkOrder(this.extendParams.customerId);
          break;
        case "edit":
          // 编辑
          this.state = "EDIT";
          // 重置表单状态（从备份恢复 readonly 等）
          this.resetForm();
          // 强制使含税总额字段可编辑
          if (this.add.configurationMiddle && this.add.configurationMiddle.length) {
            this.add.configurationMiddle.forEach((cfg, idx) => {
              if (cfg.fieldName === "taxAmount") {
                this.$set(this.add.configurationMiddle[idx], "readonly", false);
              }
            });
          }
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
     * 单据审核
     */
    handleAudit(val) {
      this.receiptLoading = true
      const params = this.commonMergeParams();
      if (params == false || !this.id) {
        this.receiptLoading = false
        return;
      }
      orderApi
        .orderReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            // this.showMessage("成功", "单据审核成功", "success");
            this.$message.success("审核成功！");
            // 初始化数据
            this.initFormTableData();
            this.receiptLoading = false
          } else {
            this.receiptLoading = false
          }
        })
        .catch(() => {
          this.receiptLoading = false
        });
    },
    /**
     * 单据反审
     */
    handleUnreview(val) {
      this.receiptLoading = true
      const params = { id: this.id };
      orderApi
        .orderUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.$message.success("反审核成功！");
            // 初始化数据
            this.initFormTableData();
            this.receiptLoading = false
          } else {
            this.receiptLoading = false
          }
        })
        .catch(() => {
          this.receiptLoading = false
        });
    },
    /**
     * 打开导入订单选择
     */
    showimportOrder(customerId) {
      // 拿对应的dialog数据
      this.ImportLayerId = this.$layer.iframe({
        content: {
          content: Import,
          parent: this,
          data: {
            customerId: customerId,
          },
        },
        area: ["1100px", "760px"],
        title: "导入订单",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1100, 650),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    /**
     * 打开导入工单
     */
    showimportWorkOrder(customerId) {
      // 拿对应的dialog数据
      this.ImportLayerId = this.$layer.iframe({
        content: {
          content: ImportWordOrder,
          parent: this,
          data: {
            // customerId: customerId,
          },
        },
        area: ["1100px", "650px"],
        title: "导入工单",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1100, 650),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },

    /**
     * 表格下拉选择
     */
    handleVisibleChange(val, index, rowIndex) {
      console.log(this.add.configurationMiddle[index]);
      if (
        val === true &&
        this.add.configurationMiddle[index].fieldName === "batchNo"
      ) {
        this.tableData.content[rowIndex].loading = true;
        orderApi
          .batchNo({ materialId: this.tableData.content[rowIndex].materialId })
          .then((res) => {
            if (res.success) {
              this.add.configurationMiddle[index].dataSource = res.data.content;
              this.tableData.content[rowIndex].loading = false;
            }
          })
          .catch(() => {});
      }
      if (this.add.configurationMiddle[index].fieldName === "address") {
        console.log(this.tableData.content);
        const addressClear =
          this.tableData.content[rowIndex].deliveryAddress.trim();
        const address = addressClear.split("\n");
        console.log("adddd", address);
        if (address.length) {
          let dataSource = [];
          address.forEach((item) => {
            dataSource.push({
              key: item,
              value: item,
              label: item,
            });
          });
          this.add.configurationMiddle[index].dataSource = dataSource;
        } else {
          this.add.configurationMiddle[index].dataSource = [];
        }
      }
    },
    // 订单选择确定
    async reception(selectedList) {
      console.log(selectedList, "selectedList");
      if (selectedList.length > 0) {
        // this.tableData.content.forEach(item_2 => {
        //   selectedList.forEach((item, index) => {
        //     if (item.saleOrderDetailsId == item_2.saleOrderDetailsId) {
        //       selectedList.splice(index, 1);
        //     }
        //   });
        // });
        let deliveryRemark = "";
        selectedList.forEach((item) => {
          // 统一按：数量、含税总额/含税单价 为基准计算各金额字段，避免单字段不一致导致合计错误
          let numberVal = Number(item.number) || 0;
          numberVal = numberVal - (Number(item.hasSellNumber) || 0);
          if (numberVal < 0) numberVal = 0;
          const taxRate = Number(item.taxRate) || 0;

          // 优先取含税总额 taxAmount，如果没有则尝试由含税单价或不含税单价/不含税总额计算
          let taxAmountVal = null;
          if (item.taxAmount !== undefined && item.taxAmount !== null) {
            taxAmountVal = Number(item.taxAmount);
          } else if (item.taxPrice !== undefined && item.taxPrice !== null) {
            taxAmountVal = Number(accMul(Number(item.taxPrice) || 0, numberVal, this.amountDecimal));
          } else if (item.price !== undefined && item.price !== null) {
            // price 可能是不含税单价，先计算含税单价再计算含税总额
            const taxPriceFromPrice = accMul(Number(item.price) || 0, accAdd(1, accDiv(taxRate, 100)), this.priceDecimal);
            taxAmountVal = Number(accMul(taxPriceFromPrice, numberVal, this.amountDecimal));
          } else if (item.amount !== undefined && item.amount !== null) {
            // amount 可能是含税或不含税，总是尝试作为含税总额的后备
            taxAmountVal = Number(item.amount);
          } else {
            taxAmountVal = 0;
          }

          const taxPriceVal = numberVal !== 0 ? accDiv(taxAmountVal, numberVal, this.priceDecimal) : 0;
          const priceVal = Number(accDiv(taxPriceVal, accAdd(1, accDiv(taxRate, 100)), this.priceDecimal));
          const amountVal = Number(accDiv(taxAmountVal, accAdd(1, accDiv(taxRate, 100)), this.amountDecimal));

          this.tableData.content.push({
            customerMaterialCode: item.customerMaterialCode,
            address: item.address,
            materialName: item.materialName,
            materialId: item.materialId,
            number: numberVal ? numberVal.toFixed(this.numberDecimal) : (0).toFixed(this.numberDecimal),
            taxPrice: taxPriceVal ? Number(taxPriceVal).toFixed(this.priceDecimal) : (0).toFixed(this.priceDecimal),
            taxAmount: taxAmountVal ? Number(taxAmountVal).toFixed(this.amountDecimal) : (0).toFixed(this.amountDecimal),
            taxRate: item.taxRate,
            price: priceVal ? Number(priceVal).toFixed(this.priceDecimal) : (0).toFixed(this.priceDecimal),
            amount: amountVal ? Number(amountVal).toFixed(this.amountDecimal) : (0).toFixed(this.amountDecimal),
            remark: item.productRemark,
            size: item.size,
            unit: item.unit,
            giveawayNumber: item.giveawayNumber ? item.giveawayNumber.toFixed(this.numberDecimal) : (0).toFixed(this.numberDecimal),
            cusBatchNo: item.cusBatchNo,
            cusOrderCode: item.cusOrderCode,
            workCode: item.workCode,
            saleOrderCode: item.saleOrderCode,
            saleOrderDetailsId: item.saleOrderDetailsId,
            saleOrderId: item.saleOrderId,
            workId: item.workId,
            deliveryDate: item.deliveryDate,
            pcsNumber: item.pcsNumber ? item.pcsNumber.toFixed(this.numberDecimal) : (0).toFixed(this.numberDecimal),
            boxNumber: item.boxNumber,
            batchNo: item.batchNo,
            qcLevelType: item.qcLevelType || null,
            deliveryRemark: item.deliveryRemark,
            currencyTypeId: item.currencyTypeId || null,
            saleBatchNoId: item.saleBatchNoId || "",
            boxNumber: item.boxNumber
              ? Math.floor(excuteResult(Number(numberVal) / Number(item.pcsNumber))) + "件" + excuteResult(Number(numberVal) % Number(item.pcsNumber)) + "只"
              : item.boxNumber,
          });
          if (item.deliveryRemark) {
            if (deliveryRemark) {
              deliveryRemark = deliveryRemark + "\r\n" + item.deliveryRemark;
            } else {
              deliveryRemark = item.deliveryRemark;
            }
          }
        });

        this.extendParams.customerId = selectedList[0].customerId;
        // 顶部form赋值
        const formUpperData = this.$refs["formUpper"].returnFormData();
        formUpperData.customerName = selectedList[0].customerName;
        formUpperData.salesmanId = selectedList[0].salesmanId;
        formUpperData.linkman = selectedList[0].linkman;
        formUpperData.deptId = selectedList[0].deptId;
        formUpperData.tel = selectedList[0].tel;
        this.$set(formUpperData, "receivingUnit", selectedList[0].customerName);
        this.$refs["formUpper"].copyFromData(formUpperData);
        // 底部form赋值
        const formLowerData = this.$refs["formLower"].returnFormData();
        formLowerData.payStyleId = selectedList[0].payStyleId;
        formLowerData.invoiceStyleId = selectedList[0].invoiceStyleId;
        formLowerData.settleStyleId = selectedList[0].settleStyleId;
        formLowerData.arriveStyleId = selectedList[0].arriveStyleId;
        formLowerData.freightPay = selectedList[0].freightPay;
        //送货地址
        await this.formatDataSource(this.extendParams.customerId);
        let adress = [];
        if (this.deliveryAddress.length > 0) {
          adress = this.deliveryAddress.map(i => i.value);
        }
        //formLowerData.deliveryAddress = adress;

        if (this.tableData.content[0] && this.tableData.content[0].address) {
          adress = this.tableData.content[0].address.split(",");
        }
        //选择第一条数据的送货地址
        formLowerData.deliveryAddress = [selectedList[0].deliveryAddress];
        formLowerData.remark = selectedList[0].orderRemark;
        formLowerData.deliveryRemark = deliveryRemark;
        this.$refs["formLower"].copyFromData(formLowerData);
      }
      this.$layer.close(this.materialLayerId);
    },
    // 工单确定
    async importWordOrder(selectedList) {
      if (selectedList.length > 0) {
        selectedList.forEach((item) => {
          const numberVal = Number(item.orderNumber) || 0;
          const taxRate = Number(item.taxRate) || 0;
          // 优先使用含税总额/含税单价，保证各字段一致
          let taxAmountVal = null;
          if (item.taxAmount !== undefined && item.taxAmount !== null) {
            taxAmountVal = Number(item.taxAmount);
          } else if (item.taxPrice !== undefined && item.taxPrice !== null) {
            taxAmountVal = Number(accMul(Number(item.taxPrice) || 0, numberVal, this.amountDecimal));
          } else if (item.price !== undefined && item.price !== null) {
            const taxPriceFromPrice = accMul(Number(item.price) || 0, accAdd(1, accDiv(taxRate, 100)), this.priceDecimal);
            taxAmountVal = Number(accMul(taxPriceFromPrice, numberVal, this.amountDecimal));
          } else {
            taxAmountVal = 0;
          }

          const taxPriceVal = numberVal !== 0 ? accDiv(taxAmountVal, numberVal, this.priceDecimal) : 0;
          const priceVal = Number(accDiv(taxPriceVal, accAdd(1, accDiv(taxRate, 100)), this.priceDecimal));
          const amountVal = Number(accDiv(taxAmountVal, accAdd(1, accDiv(taxRate, 100)), this.amountDecimal));

          this.tableData.content.push({
            customerMaterialCode: item.customerMaterialCode,
            taxPrice: taxPriceVal ? Number(taxPriceVal).toFixed(this.priceDecimal) : (0).toFixed(this.priceDecimal),
            taxAmount: taxAmountVal ? Number(taxAmountVal).toFixed(this.amountDecimal) : (0).toFixed(this.amountDecimal),
            taxRate: item.taxRate,
            price: priceVal ? Number(priceVal).toFixed(this.priceDecimal) : (0).toFixed(this.priceDecimal),
            amount: amountVal ? Number(amountVal).toFixed(this.amountDecimal) : (0).toFixed(this.amountDecimal),
            remark: item.remark,
            unit: item.unit,
            giveawayNumber: parseFloat(item.giveawayNumber),
            workId: item.workId,
            saleOrderId: item.saleOrderId,
            pcsNumber: item.pcsNumber,
            materialName: item.prodName,
            materialId: item.prodId, // 工单的prodId
            number: numberVal ? numberVal.toFixed(this.numberDecimal) : (0).toFixed(this.numberDecimal),
            size: item.prodSpec,
            cusBatchNo: item.cusBatchNo,
            cusOrderCode: item.cusOrderCode,
            workCode: item.code,
            saleOrderCode: item.orderCode,
            saleOrderDetailsId: item.saleOrderDetailsId,
            deliveryDate: item.gmtCreate,
            boxNumber: item.boxNumber,
            batchNo: item.batchNo,
            deliveryRemark: item.deliveryRemark,
            qcLevelType: item.qcLevelType || null,
          });
          if (item.deliveryRemark) {
            if (deliveryRemark) {
              deliveryRemark = deliveryRemark + "\r\n" + item.deliveryRemark;
            } else {
              deliveryRemark = item.deliveryRemark;
            }
          }
        });
      }

      let deliveryRemark = "";
      this.extendParams.customerId = selectedList[0].customerId;
      //console.log(selectedList[0], 'selectedList[0]')
      // 顶部form赋值
      const formUpperData = this.$refs["formUpper"].returnFormData();
      formUpperData.customerName = selectedList[0].customerName;
      formUpperData.salesmanId = selectedList[0].salesmanId;
      formUpperData.linkman = selectedList[0].linkman;
      formUpperData.deptId = selectedList[0].deptId;
      formUpperData.tel = selectedList[0].tel;
      this.$set(formUpperData, "receivingUnit", selectedList[0].customerName);
      this.$refs["formUpper"].copyFromData(formUpperData);
      // 底部form赋值
      const formLowerData = this.$refs["formLower"].returnFormData();
      formLowerData.payStyleId = selectedList[0].payStyleId;
      formLowerData.invoiceStyleId = selectedList[0].invoiceStyleId;
      formLowerData.settleStyleId = selectedList[0].settleStyleId;
      formLowerData.arriveStyleId = selectedList[0].arriveStyleId;
      formLowerData.freightPay = selectedList[0].freightPay;
      //送货地址
      await this.formatDataSource(this.extendParams.customerId);
      let adress = [];
      if (this.deliveryAddress.length > 0) {
        adress = this.deliveryAddress.map(i => i.value);
      }
      //formLowerData.deliveryAddress = adress;
      formLowerData.remark = selectedList[0].orderRemark;
      formLowerData.deliveryRemark = deliveryRemark;
      this.$refs["formLower"].copyFromData(formLowerData);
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
      const formDataUpperConfig = findConfig("8");
      const tableDataConfig = findConfig("9");
      const formDataLowerConfig = findConfig("10");
      // 构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig,
      ];
      // console.log(this.configurationArr);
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
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      console.log(val, "33");
      switch (val) {
        case "saleOrderCode":
          this.importWorkOrderCode();
          break;
        case "workCode":
          this.importWorkOrderCode();
          break;
        case "customerId":
        case "customerName":
          this.showChooseClientSupplier();
          break;
        case "linkman":
          this.form_upper = this.$refs["formUpper"].returnFormData();
          if (!this.form_upper.customerName) {
            this.$message.error("请先选择客户");
            return false;
          }
          this.getLinkMan(this.extendParams.customerId)
            .then((res) => {
              if (res.success) {
                this.linkMan = res.data.content;
                this.$layer.iframe({
                  content: {
                    content: LinkMan,
                    parent: this,
                    data: {
                      linkMan: this.linkMan,
                    },
                  },
                  area: ["700px", "650px"],
                  title: "选择联系人",
                  shade: true,
                  shadeClose: false,
                  offset: iframeLocation(700, 650),
                  maxmin: false, // 开启最大化最小化
                  resize: true, // 允许拉伸
                });
              }
            })
            .catch((err) => {
              this.$message.error("发生未知错误或服务器未连接，请稍后重试");
            });
          break;
      }
    },
    /**
     * 获取联系人
     */
    getLinkMan(id) {
      return new Promise((resolve, reject) => {
        crudCustomer
          .queryLinkById(id)
          .then((res) => {
            resolve(res);
          })
          .catch((err) => {
            reject(err);
          });
      });
    },
    showChooseClientSupplier() {
      // 拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: ChooseClientSupplier,
          parent: this,
          data: {
            funcType: "client",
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
        area: ["1000px", "760px"],
        title: "导入订单",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    /**
     * 修改table单元格
     * 区分用户实际修改的列：优先根据传入的 `val` 在行中匹配字段（taxAmount/taxPrice/number），
     * 若能识别则按该字段计算；否则降级到原有的预期值比较策略。
     */
    handleTableChange(val, tableRowData) {
      tableRowData.content.forEach((item) => {
        const numberVal = Number(item.number) || 0;
        const taxRate = Number(item.taxRate) || 0;

        // 先尝试通过传入的 val 推断用户修改的是哪一列
        let editedField = null;
        try {
          if (String(item.taxAmount) === String(val)) {
            editedField = "taxAmount";
          } else if (String(item.taxPrice) === String(val)) {
            editedField = "taxPrice";
          } else if (String(item.number) === String(val)) {
            editedField = "number";
          }
        } catch (e) {
          editedField = null;
        }

        if (editedField === "taxAmount") {
          // 用户修改了含税总额，以含税总额为准
          const taxAmountVal = Number(item.taxAmount) || 0;
          const taxPriceVal = numberVal !== 0 ? accDiv(taxAmountVal, numberVal, this.priceDecimal) : 0;
          item.taxPrice = Number(taxPriceVal).toFixed(this.priceDecimal);
          item.price = Number(
            accDiv(taxPriceVal, accAdd(1, accDiv(taxRate, 100)), this.priceDecimal)
          ).toFixed(this.priceDecimal);
          item.amount = Number(
            accDiv(taxAmountVal, accAdd(1, accDiv(taxRate, 100)), this.amountDecimal)
          ).toFixed(this.amountDecimal);
        } else if (editedField === "taxPrice" || editedField === "number") {
          // 用户修改了含税单价或数量，以含税单价和数量为准
          item.taxAmount = Number(accMul(Number(item.taxPrice) || 0, numberVal, this.amountDecimal)).toFixed(this.amountDecimal);
          item.price = Number(
            accDiv(Number(item.taxPrice) || 0, accAdd(1, accDiv(taxRate, 100)), this.priceDecimal)
          ).toFixed(this.priceDecimal);
          item.amount = Number(
            accDiv(Number(item.taxAmount) || 0, accAdd(1, accDiv(taxRate, 100)), this.amountDecimal)
          ).toFixed(this.amountDecimal);
        } else {
          // 降级：原先的比较策略（兼容未能识别场景）
          const expectedTaxAmount = accMul(Number(item.taxPrice) || 0, numberVal, this.amountDecimal);
          if (numberVal !== 0 && (Number(item.taxAmount) || 0) !== Number(expectedTaxAmount)) {
            const taxAmountVal = Number(item.taxAmount) || 0;
            const taxPriceVal = accDiv(taxAmountVal, numberVal, this.priceDecimal);
            item.taxPrice = Number(taxPriceVal).toFixed(this.priceDecimal);
            item.price = Number(
              accDiv(taxPriceVal, accAdd(1, accDiv(taxRate, 100)), this.priceDecimal)
            ).toFixed(this.priceDecimal);
            item.amount = Number(
              accDiv(taxAmountVal, accAdd(1, accDiv(taxRate, 100)), this.amountDecimal)
            ).toFixed(this.amountDecimal);
          } else {
            item.taxAmount = Number(accMul(Number(item.taxPrice) || 0, numberVal, this.amountDecimal)).toFixed(this.amountDecimal);
            item.price = Number(
              accDiv(Number(item.taxPrice) || 0, accAdd(1, accDiv(taxRate, 100)), this.priceDecimal)
            ).toFixed(this.priceDecimal);
            item.amount = Number(
              accDiv(Number(item.taxAmount) || 0, accAdd(1, accDiv(taxRate, 100)), this.amountDecimal)
            ).toFixed(this.amountDecimal);
          }
        }

        // 包装数+零数
        if (Number(item.pcsNumber) != 0) {
          item.boxNumber =
            Math.floor((Number(item.number) + Number(item.giveawayNumber)) / parseInt(Number(item.pcsNumber))) +
            "+" +
            ((Number(item.number) + Number(item.giveawayNumber)) % parseInt(Number(item.pcsNumber)));
        } else {
          item.boxNumber = 0;
        }
      });
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      // 删除
      if (handleType == "delete") {
        this.handleDelete(row);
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
    async layoutRefresh() {
      // 原始数据
      const formDataUpperConfig = findConfig("8");
      const tableDataConfig = findConfig("9");
      const formDataLowerConfig = findConfig("10");
      // 构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig,
      ];
      console.log(this.configurationArr);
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
