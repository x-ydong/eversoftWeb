<template>
  <div class="app-container"  v-loading="receiptLoading">
    <div class="add">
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
        <template-print
          v-if="state == 'REVIEWED' || (state == 'SAVED' && id)"
          :moduleName="'PURCHASE_BACK'"
          :printTemplate="printTemplate"
        >
        </template-print>
      </div>
      <!-- <div class="documents-title">
        采购退货单
        <span v-if="state == 'DELETED'" class="documents-title-deleted">已作废</span>
      </div>-->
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
      />
      <div>
        <AdvancedForm
          ref="formMiddle"
          @tableBtnClick="tableBtnClick"
          :formName="'formMiddle'"
          :configuration="add.configurationMiddle"
          :tableData="tableData"
          @row_change="handleTableRowChange"
          :hidePage="true"
          :tableHeight="550"
          :minHeight="400"
        />
      </div>
      <el-divider></el-divider>
      <div>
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
    </div>
  </div>
</template>

<script>
import * as purchaseOrderBackApi from "@/api/purchase/orderback";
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
import { accMul, accAdd, accDiv } from "@/utils/math.js";
import Material from "@/components/material";
import PurchaseOrderBackImport from "./PurchaseOrderBackImport";
import bus from "@/utils/bus";
import ColumnConfig from "@/components/ColumnConfig";
import { buttonDataPermission, isAdmin } from '@/utils/permission'
export default {
  name: "OrderbackReceipt",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Material,
    PurchaseOrderBackImport,
    TemplatePrint,
    Stamp,
  },
  data() {
    return {
      id: "",
      state: "EDIT",
      add: {
        buttonList: [
          {
            col: "primary",
            type: "purchaseOrderBackImport",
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
            text: "保存",
            btnLoading: false,
            status: ["EDIT"],
            btnPermissionSingle: 'purchaseOrder:add'
          },
          {
            col: "primary",
            type: "audit",
            btnLoading: false,

            text: "审核",
            btnLoading: false,
            status: ["SAVED"],
            btnPermissionSingle: 'purchaseOrder:review'
          },
          {
            col: "primary",
            type: "unreview",
            text: "反审核",
            btnLoading: false,

            status: ["REVIEWED"],
            btnPermissionSingle: 'purchaseOrder:unreview'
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
            btnPermissionSingle: "purchaseOrder:editColumn",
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
      tableInputField: {},
      totalAmount: 0,
      delList: [],
      originalPrintData: {}, // 审核后打印数据
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
      },
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
    };
  },
  computed: {
    // 计算物料总价
    // totalAmount() {
    //   let totalAmount = 0
    //   this.tableData.content.forEach((item) => {
    //     this.initDefaultVal('taxAmount', item)
    //     totalAmount = accAdd(totalAmount, item.taxAmount)
    //   })
    //   return totalAmount
    // },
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
          Object.assign({}, this.$route, { title: '采购退货单编辑' })
        );
      },0)
    }
    // 初始化数据
    this.initFormTableData();
    bus.$on("selectData", this.selectedSupplier);
    bus.$on("selectPurchaseOrderBackData", this.selectPurchaseOrderBackData);
    bus.$on("refresh", this.layoutRefresh);
    this.add.buttonList = buttonDataPermission(
      this.add.buttonList,
      'btnPermissionSingle'
    )
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("selectData");
    bus.$off("selectPurchaseOrderBackData");
    bus.$off("refresh");
  },
  mounted() {
    this.hanleLayoutData_add();
    getSelectData(this.add.configurationUpper);
    this.queryDataNum();
  },
  watch: {
    state(val){
      if(val == 'EDIT'){
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '采购退货单编辑' })
        );
      }else{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: '采购退货单查看' })
        );
      }
    }
  },
  methods: {
    queryDataNum() {
      const params = { current: 1, size: 100 };
      purchaseOrderBackApi.purchaseOrderBackImportVo(params).then((res) => {
        if (res.success) {
          this.add.buttonList[0].text =
            "导入单据(" + res.data.totalElements + ")";
        }
      });
    },
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        this.receiptLoading = true
        let params = { id: this.id };
        purchaseOrderBackApi
          .purchaseOrderBackGetById(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // 数据表格回显
              this.extendParams.purchaseOrderId = fromData.purchaseOrderId;
              this.tableData.content = [];
              this.delList = [];
              let totalAmount = 0;
              fromData.purchaseOrderDetailsBackDtoList.forEach((item) => {
                this.tableMergeParams(item);
                this.tableData.content.push(item);
                this.initDefaultVal("taxAmount", item);
                totalAmount = accAdd(totalAmount, item.taxAmount);
              });
              // 价格
              this.totalAmount = totalAmount;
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
      //------------打印数据start
      let printDataObj = JSON.parse(JSON.stringify(this.originalPrintData));
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.purchaseOrderDetailsBackDtoList)
      );
      delete printDataObj.purchaseOrderDetailsBackDtoList;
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
     * 选择供应商
     */
    selectedSupplier(row) {
      let formUpperData = this.$refs["formUpper"].returnFormData();
      let formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
      formUpperDataCopy.supplierName = row[0].name;
      formUpperDataCopy.supplierId = row[0].id;
      formUpperDataCopy.address = row[0].address;
      formUpperDataCopy.linkman = row[0].linkman;
      formUpperDataCopy.tel = row[0].tel;
      this.extendParams.supplierId = row[0].id;
      this.$refs["formUpper"].copyFromData(formUpperDataCopy);
    },
    /**
     * 选择导入单据明细
     */
    selectPurchaseOrderBackData(selectedList) {
      if (selectedList.length > 0) {
        // 校验是否属于同一采购单
        let formUpperData = this.$refs["formUpper"].returnFormData();
        let formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
        let tempItem = selectedList[0];
        if (this.tableData.content.length == 0) {
          // 没有清空表头采购单信息
          formUpperDataCopy.purchaseOrderCode = "";
          formUpperDataCopy.purchaseOrderId = "";
          this.extendParams.purchaseOrderCode = "";
          this.extendParams.purchaseOrderId = "";
          this.$refs["formUpper"].copyFromData(formUpperDataCopy);
        }
        // 如果有单据，判断单据是否是同一个采购单
        if (formUpperDataCopy.purchaseOrderCode) {
          if (
            tempItem.purchaseOrderCode != formUpperDataCopy.purchaseOrderCode
          ) {
            this.$message.warning("选中数据不属于同一单据!");
            return;
          }
        } else {
          formUpperDataCopy.purchaseOrderCode = tempItem.purchaseOrderCode;
          formUpperDataCopy.purchaseOrderId = tempItem.purchaseOrderId;
          this.extendParams.purchaseOrderCode = tempItem.purchaseOrderCode;
          this.extendParams.purchaseOrderId = tempItem.purchaseOrderId;
          this.$refs["formUpper"].copyFromData(formUpperDataCopy);
        }
        this.tableData.content.forEach((item_2) => {
          selectedList.forEach((item, index) => {
            if (item.id == item_2.reqId) {
              selectedList.splice(index, 1);
            }
          });
        });
        selectedList.forEach((item) => {
          // if (item.hasInStorageNumber && item.hasInStorageNumber > 0) {
          const _item = {
            taxRate: item.taxRate || 0,
            amount: item.amount,
            deliveryDate: item.arrivalDate,
            materialId: item.materialId,
            materialName: item.materialName,
            taxAmount: item.taxAmount,
            remark: item.remark,
            number: item.number,
            originalPrice: item.price,
            taxPrice: item.taxPrice,
            size: item.size,
            unit: item.unit,
            purchaseOrderDetailsId: item.purchaseOrderDetailsId,
            canBackNumber: item.hasInStorageNumber,
          };
          const _item2 = this.tableMergeParams(_item);
          this.tableData.content.push(_item2);
          // }
        });
        formUpperDataCopy.linkman = selectedList[0].linkman;
        formUpperDataCopy.tel = selectedList[0].tel;
        formUpperDataCopy.fax = selectedList[0].fax;
        formUpperDataCopy.address = selectedList[0].address;
        formUpperDataCopy.supplierName = selectedList[0].supplierName;
        formUpperDataCopy.supplierId = selectedList[0].supplierId;
        this.extendParams.supplierId = selectedList[0].supplierId;
        this.$refs["formUpper"].copyFromData(formUpperDataCopy);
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
          if (item.number > item.canBackNumber) {
            this.showMessage("警告", "退货数量大于可退数量", "warning");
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
        params["purchaseOrderDetailsBackDtoList"] = this.tableData.content;
        // if (!this.id) {
        // params['resourceType'] = 'OTHER'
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
      purchaseOrderBackApi
        .purchaseOrderBackSave(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.stateLoading(val, false);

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
        case "purchaseOrderBackImport":
          // 打开导入单据窗口
          this.showPurchaseOrderBackImport();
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
      purchaseOrderBackApi
        .purchaseOrderBackReview(params)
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
      purchaseOrderBackApi
        .purchaseOrderBackUnreview(params)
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
    /**
     * 打开导入单据选择
     */
    showPurchaseOrderBackImport() {
      //拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: PurchaseOrderBackImport,
          parent: this,
          data: {
            supplierId: this.extendParams.supplierId,
          },
        },
        area: defaultWindowSize(),
        title: "导入单据",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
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
    hanleLayoutData_add() {
      //原始数据
      const formDataUpperConfig = findConfig("27");
      const tableDataConfig = findConfig("28");
      const formDataLowerConfig = findConfig("29");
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
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      switch (val) {
        case "supplierId":
          this.showChooseClientSupplier();
          break;
        case "supplierName":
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
            funcType: "supplier",
            enabled: 1,
          },
        },
        area: defaultWindowSize(),
        title: "选择供应商",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        resize: true, //允许拉伸
      });
    },
    /**
     * 修改table单元格
     */
    handleTableRowChange(row, fieldName, index, tableData) {
      switch (fieldName) {
        case "taxPrice": // 判断含税单价
          // 计算含税单价
          this.computeAmountByTaxPrice(row, fieldName, index, tableData);
          break;
        case "number": // 判断是数量
          break;
        case "taxRate": // 判断是税率
          break;
        case "taxAmount": // 判断含税金额
          break;
        case "tonPrice": // 判断吨价
          break;
        case "squarePrice": // 判断平方价
          break;
        case "squarePrice": // 判断税率
          break;
        case "square": // 判断平方米
          break;
      }
      // 含税金额 = 含税单价 * 数量
      row.taxAmount = accMul(row.taxPrice, row.number, this.amountDecimal);
      this.computeAmountByPrice(row, fieldName, index, tableData);
      let totalAmount = 0;
      this.tableData.content.forEach((item) => {
        this.initDefaultVal("taxAmount", item);
        totalAmount = accAdd(totalAmount, item.taxAmount);
      });
      this.totalAmount = totalAmount;
    },
    computeAmountByTaxPrice(row, fieldName, index, tableData) {
      row.taxAmount = accMul(row.taxPrice, row.number, this.amountDecimal);
    },
    computeAmountByPrice(row, fieldName, index, tableData) {
      this.initDefaultVal("taxAmount", row);
      this.initDefaultVal("taxRate", row);
      // 无税金额 = 含税金额 *（1+适用税率）
      row.amount = accDiv(
        row.taxAmount,
        accAdd(1, accDiv(row.taxRate, 100)),
        this.amountDecimal
      );
      // 无税单价 = 含税单价 *  （1+适用税率）
      row.price = accDiv(
        row.taxPrice,
        accAdd(1, accDiv(row.taxRate, 100)),
        this.priceDecimal
      );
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
      this.$message({
        message: _message,
        type: _type,
      });

      // this.$notify({
      //   title: _title,
      //   message: _message,
      //   type: _type,
      // });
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
