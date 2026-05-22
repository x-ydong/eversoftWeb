<template>
  <div class="app-container" v-loading="receiptLoading">
    <div class="add">
      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button
            style="margin-top: 5px"
            :key="index"
            :type="item.col"
            size="mini"
            v-if="item.status.includes(state)"
            @click="handleBtnClick(item.type)"
            >{{ item.text }}</el-button
          >
        </template>
        <template-print
          v-if="state == 'REVIEWED' || (state == 'SAVED' && id)"
          :moduleName="'SALE_DELIVERY_BACK'"
          :printTemplate="printTemplate"
        ></template-print>
      </div>
      <!-- <div class="documents-title">销售退货单</div> -->
      <stamp v-if="state == 'DELETED'"></stamp>
      <!-- 客户 -->
      <AdvancedForm
        style="margin-top: 10px"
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
      <el-divider></el-divider>
      <!-- 下部 -->
      <AdvancedForm
        ref="formLower"
        :formName="'formLower'"
        :configuration="add.configurationLower"
        :deliveryButtonData="add.buttonData"
        :deliveryButtonShow="add.buttonShow"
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
import TemplatePrint from "@/components/TemplatePrint";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import Stamp from "@/components/Stamp";
import * as orderBackApi from "@/api/sale/goodsReturn.js";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { accMul, accAdd, accDevide,accDiv } from "@/utils/math.js";
import Import from "./Import.vue";
import WorkOrder from "@/components/WorkOrder";
import bus from "@/utils/bus";
import ColumnConfig from "@/components/ColumnConfig";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
export default {
  name: "GoodsReceipt",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Import,
    WorkOrder,
    TemplatePrint,
    Stamp,
  },
  data() {
    return {
      id:'',
      state: "EDIT",
      add: {
        buttonList: [
          {
            col: "",
            type: "importOrder",
            text: "导入销售单",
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
            status: ["EDIT"],
          },
          {
            col: "",
            type: "audit",
            text: "审核",
            status: ["SAVED"],
          },
          {
            col: "",
            type: "unreview",
            text: "反审核",
            status: ["REVIEWED"],
          },
          {
            col: "",
            type: "close",
            text: "关闭",
            status: ["EDIT","SAVED", "REVIEWED", "FINISHED", "DELETED", "OVER"],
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
      receiptLoading: false
    };
  },
  computed: {
    // 计算物料总价
    totalAmount() {
      let totalAmount = 0;
      this.tableData.content.forEach((item, index, arr) => {
        totalAmount = accAdd(totalAmount, item.amount);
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
          Object.assign({}, this.$route, { title: '销售退货单编辑' })
        );
      })
    }

    // 初始化数据
    this.initFormTableData();
    bus.$on("selectOrderData", this.reception);
    bus.$on("refresh", this.layoutRefresh);
    // bus.$on("selectedWorkOrder", this.selectedWorkOrder);
    // bus.$on("selectData", this.selectedClient);
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
    bus.$off("selectOrderData");
    // bus.$off("selectedWorkOrder");
    // bus.$off("selectData");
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
          Object.assign({}, this.$route, { title: '销售退货单编辑' })
        );
      }else{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '销售退货单查看' })
        );
      }
    }
  },
  methods: {
    // 下拉选择改变
    formSelectChange(val, item) {
      if (item.fieldName == "deptId") {
        const params = { id: val };
        this.deptSelectChange(val, "id", ["id"]);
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
        this.receiptLoading = true
        let params = { id: this.id };
        orderBackApi
          .orderBackGetQuery(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // // 下拉框人员回显
              this.deptSelectChange(fromData.deptId, "id", ["id"], fromData.id);
              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              fromData.saleDeliveryDetailsBackDtoList.forEach((item) => {
                this.tableData.content.push(item);
              });
              // 缓存拓展参数
              // this.extendParams.workCode = fromData.workCode;
              // this.extendParams.workId = fromData.workId;
              // this.extendParams.saleOrderId = fromData.saleOrderId
              // this.extendParams.saleOrderCode = fromData.saleOrderCode
              // this.extendParams.customerName = fromData.customerName
              this.extendParams.customerId = fromData.customerId;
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
            this.receiptLoading = false
          })
          .catch(() => {
            this.receiptLoading = false
          });
      }else{
        this.receiptLoading = false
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
        JSON.stringify(printDataObj.saleDeliveryDetailsBackDtoList)
      );
      delete printDataObj.saleDeliveryDetailsBackDtoList;
      //插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase;
      this.printTemplate.main.push(printDataObj);
      //-----------------------------打印数据end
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
      let formUpperData = this.$refs["formUpper"].returnFormData();
      let formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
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
        this.showMessage("警告", "未导入订单数据", "warning");
      }
      // 表格数据校验
      let detailValid = true;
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
        let params = Object.assign(
          {},
          formUpperData,
          formLowerData,
          this.extendParams
        );
        params["saleDeliveryDetailsBackDtoList"] = this.tableData.content;
        // if (!this.id) {
        params["resourceType"] = "OTHER";
        // }
        params["id"] = this.id;
        params["amount"] = this.totalAmount;
        params["delList"] = this.delList;
        return params;
      }
      return null;
    },
    /**
     *按钮列表click事件
     */
    handleClickSave(val) {
      const params = this.commonMergeParams();
      this.receiptLoading = true
      if (params == null) {
        this.receiptLoading = false
        return;
      }
      orderBackApi
        .orderBackSave(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            //this.showMessage("成功", "单据保存成功！", "success");
            this.$message.success("保存成功！");
            // 初始化数据
            this.initFormTableData();
            this.receiptLoading = false
          }else{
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
          let formUpperData = this.$refs["formUpper"].returnFormData();
          if (formUpperData.customerId) {
            this.showimportOrder(formUpperData.customerId);
          } else {
            this.$message.warning("请先选择客户");
          }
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
    handleAudit() {
      this.receiptLoading = true
      const params = this.commonMergeParams();
      if (params == null) {
        this.receiptLoading = false
        return;
      }
      orderBackApi
        .orderBackReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            //this.showMessage("成功", "单据审核成功", "success");
            this.$message.success("审核成功！");
            // 初始化数据
            this.initFormTableData();
            this.receiptLoading = false
          }else{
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
    handleUnreview() {
      this.receiptLoading = true
      const params = { id: this.id };
      orderBackApi
        .orderBackUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            //this.showMessage("成功", "单据反审成功", "success");
            this.$message.success("反审核成功！");
            // 初始化数据
            this.initFormTableData();
            this.receiptLoading = false
          }
        })
        .catch(() => {
          this.receiptLoading = false
        });
    },
    /**
     * 打开导入销售单
     */
    showimportOrder(customerId) {
      //拿对应的dialog数据
      this.ImportLayerId = this.$layer.iframe({
        content: {
          content: Import,
          parent: this,
          data: {
            customerId: customerId,
          },
        },
        area: defaultWindowSize(),
        title: "导入销售单",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
      });
    },
    // 订单选择确定
    reception(selectedList) {
      console.log(selectedList);
      if (selectedList.length > 0) {
        if (this.tableData.content.length == 0) {
          //顶部表单回显
          let formUpper = {};
          selectedList.map((item, index) => {
            formUpper = {
              saleDeliveryCode: item.saleDeliveryCode,
              linkman: item.linkman,
              salesman: item.salesman,
              customerId: item.customerId,
            };
            this.extendParams.salesmanId = item.salesmanId;
            return;
          });
          this.$refs["formUpper"].copyFromData(formUpper);
        }
        //表格数据处理
        this.tableData.content.forEach((item_2) => {
          selectedList.forEach((item, index) => {
            if (item.saleDeliveryDetailsId == item_2.saleDeliveryDetailsId) {
              selectedList.splice(index, 1);
            }
          });
        });
        console.log(selectedList);
        selectedList.forEach((item) => {
          this.tableData.content.push({
            amount: item.amount,
            materialName: item.materialName,
            materialId: item.materialId,
            number: item.number - item.hasOutStorageNumber,
            taxPrice: item.price,
            taxAmount: item.taxAmount,
            taxRate: item.taxRate,
            price: accDevide(item.price, item.taxRate, this.priceDecimal),
            remark: item.remark,
            size: item.size,
            unit: item.unit,
            batchNo:item.batchNo || '',
            giveawayNumber: item.giveawayNumber,
            cusBatchNo: item.cusBatchNo,
            cusOrderCode: item.cusOrderCode,
            saleDeliveryId: item.saleDeliveryId,
            saleDeliveryDetailsId: item.saleDeliveryDetailsId,
            saleDeliveryCode: item.saleDeliveryCode,
            deptId: item.deptId,
          });
        });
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
      const formDataUpperConfig = findConfig("37");
      const tableDataConfig = findConfig("38");
      const formDataLowerConfig = findConfig("39");
      //构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig,
      ];
      console.log(this.configurationArr);
      //处理后数据(select数据+操作项添加)
      let formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      let formDataLowerConfigCopy = JSON.parse(
        JSON.stringify(formDataLowerConfig)
      );
      let tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));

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
        area: ["1000px", "650px"],
        title: "选择客户",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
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
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
      });
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableRowData) {
      tableRowData.content.forEach((item, index, arr) => {
        item.price = accDevide(item.taxPrice, item.taxRate, this.priceDecimal);
              // 含税金额
        item.taxAmount = accMul(item.taxPrice, item.number, this.amountDecimal);
        // 不含税总价
        item.amount = accDiv(
          item.taxAmount,
          accAdd(1, accDiv(item.taxRate, 100)),
          this.amountDecimal
        );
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
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
    /**
     * 编辑列后的更新
     */
    layoutRefresh() {
      //原始数据
      const formDataUpperConfig = findConfig("37");
      const tableDataConfig = findConfig("38");
      const formDataLowerConfig = findConfig("39");
      //构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig,
      ];
      console.log(this.configurationArr);
      //处理后数据(select数据+操作项添加)
      let formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      let formDataLowerConfigCopy = JSON.parse(
        JSON.stringify(formDataLowerConfig)
      );
      let tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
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
      //拿下拉数据
      getSelectData(this.add.configurationUpper);
      getSelectData(this.add.configurationLower);
      // 布局更新完成，强制组件重新渲染
      this.$nextTick(() => {
        // 强制更新所有 AdvancedForm 组件
        if (this.$refs.formUpper) {
          this.$refs.formUpper.$forceUpdate();
        }
        if (this.$refs.formMiddle) {
          this.$refs.formMiddle.$forceUpdate();
        }
        if (this.$refs.formLower) {
          this.$refs.formLower.$forceUpdate();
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
</style>
