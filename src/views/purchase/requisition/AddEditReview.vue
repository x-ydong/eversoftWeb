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
            v-if="item.status.includes(state)"
            @click="handleBtnClick(item.type)"
            >{{ item.text }}</el-button
          >
        </template>
        <!-- 上查 -->
        <el-popover
          v-if="
            state == 'REVIEWED' ||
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
            state == 'FINISHED' ||
            (state == 'SAVED' && id)
          "
          :moduleName="'REQUISITION'"
          :printTemplate="printTemplate"
        >
        </template-print>
      </div>
      <!-- <div class="documents-title">
        请购单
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
    </div>
  </div>
</template>

<script>
import * as requisitionApi from "@/api/purchase/requisition";
import * as commonApi from "@/api/common";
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
import { buttonDataPermission } from "@/utils/permission";
import { accMul, accAdd } from "@/utils/math.js";
import Material from "@/components/material";
import WorkOrder from "@/components/WorkOrder";
import bus from "@/utils/bus";
import ColumnConfig from "@/components/ColumnConfig";
import { initData } from "@/api/data";
export default {
  name: "RequisitionReceipt",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Material,
    WorkOrder,
    TemplatePrint,
    Stamp,
  },
  data() {
    return {
      id: "",
      state: "EDIT",
      receiptLoading: false,
      multiple: true,
      currentIndex: null,
      add: {
        buttonList: [
          {
            col: "primary",
            type: "importWorkOrderCode",
            text: "导入工单",
            status: ["EDIT"],
          },
          {
            col: "primary",
            type: "importMaterial",
            text: "导入物料",
            status: ["EDIT"],
          },
          {
            col: "primary",
            type: "edit",
            text: "编辑",
            btnLoading: false,
            status: ["SAVED"],
            btnPermissionSingle: "requisition:edit",
          },
          {
            col: "primary",
            type: "save",
            text: "保存",
            btnLoading: false,
            status: ["EDIT"],
            btnPermissionSingle: "requisition:add",
          },
          {
            col: "primary",
            type: "audit",
            text: "审核",
            status: ["SAVED"],
            btnPermissionSingle: "requisition:review",
          },
          {
            col: "primary",
            type: "unreview",
            text: "反审核",
            status: ["REVIEWED"],
            btnPermissionSingle: "requisition:unreview",
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: ["EDIT", "SAVED", "REVIEWED", "FINISHED", "DELETED"],
          },
          {
            col: "primary",
            type: "edit_column",
            text: "编辑列",
            status: ["EDIT", "SAVED", "REVIEWED", "FINISHED", "DELETED"],
            btnPermissionSingle: "requisition:editColumn",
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
      // 上下查数据列
      showUpPopover: false,
      showDownPopover: false,
      // 上查数据列表
      upOrderList: [
        {
          value: '工单',
          label: '工单管理',
          children: []
        }
      ],
      // 下查数据列表
      downOrderList: [
        {
          value: '采购单',
          label: '采购单',
          children: []
        },
      ],
    };
  },
  watch: {
    state(val) {
      if (val == "EDIT") {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "请购单编辑" })
        );
      } else {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "请购单查看" })
        );
      }
    },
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
    if (this.$route.query.id) {
      this.id = this.$route.query.id;
    } else {
      setTimeout(() => {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "请购单编辑" })
        );
      }, 0);
    }
    // 初始化数据
    this.initFormTableData();
    bus.$on("reception", this.reception);
    bus.$on("selectedWorkOrder", this.selectedWorkOrder);
    bus.$on("selectData", this.selectedClient);
    bus.$on("refresh", this.layoutRefresh);
    // 按钮权限
    this.add.buttonList = buttonDataPermission(
      this.add.buttonList,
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
    this.queryDataNum();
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
      const res = await requisitionApi.getDownUpData(query);
      if (res.success) {
        if (res.data.content.length > 0) {
          res.data.content.forEach(item => {
            item.label = item.code;
            item.value = item.code;
          })
          this.$set(this.upOrderList[0], 'children', res.data.content);
        }
      }
    },
    // 点击单据跳转
    async clickUpOrder(item) {
      if (item.length == 2) {
        // 根据code获取工单
        const url = "mes/work";
        let params = {
          blurry: item[1],
        }
        const res = await initData(url, params);
        if (res.success) {
          if (res.data.content.length > 0) {
            let row = res.data.content[0];
            if (row.businessTypeDesc === "报业") {
              // 报业
              this.openPressSheet(row.id);
            } else if (row.isUnion) {
              // 合版
              this.editUnion(row);
            } else {
              this.toWorkDetailEdit(row);
            }
          } else {
            this.$message.warning("当前单据不存在工单列表中!")
          }
        }
        // 取消选中
        this.$refs.upCascaderRef.clearCheckedNodes();
      }
    },
    async handleDownExpandChange(arr) {
      let query = {
        checkType: 'down',
        id: this.id,
      }
      const res = await requisitionApi.getDownUpData(query);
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
      let routeName = 'PurchaseOrderReceipt';
      let query =  {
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
    // 报业工单跳转
    async openPressSheet(id) {
      this.jumpRoute(
        "BomWorkOrderDetails",
        { id },
        {
          isBom: false,
        }
      );
    },
    // 合版工单跳转
    editUnion(row) {
      this.jumpRoute("UWorkOrderDetails", {
        id: row.id,
        businessType: row.businessType,
      });
    },
    // 专版工单跳转
    toWorkDetailEdit(row) {
      this.jumpRoute("WorkOrderDetails", {
        id: row.id,
        businessType: row.businessType,
        state: row.state,
      });
    },
    jumpRoute(routerName, query = {}, params = null) {
      const workRoute = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == routerName
      );
      if (workRoute) {
        if (workRoute.title == "工单编辑") {
          this.$confirm("已打开的工单正在编辑中，是否放弃保存？", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          })
            .then(() => {
              this.$store
                .dispatch("tagsView/delView", workRoute)
                .then(({ visitedViews }) => {
                  this.$router.push({
                    name: routerName,
                    query,
                    params,
                  });
                });
            })
            .catch(() => {
              //取消就跳转到已经打开的单据
              this.$router.push(workRoute);
            });
        } else {
          this.$store
            .dispatch("tagsView/delView", workRoute)
            .then(({ visitedViews }) => {
              this.$router.push({
                name: routerName,
                query,
                params,
              });
            });
        }
      } else {
        this.$router.push({
          name: routerName,
          query,
          params,
        });
      }
    },
    queryDataNum() {
      let params = { current: 1, size: 100 };
      commonApi.getMesWork(params).then((res) => {
        if (res.success) {
          this.add.buttonList[0].text =
            "导入工单(" + res.data.totalElements + ")";
        }
      });
    },

    // 下拉选择改变
    formSelectChange(val, item) {
      if (item.fieldName == "deptId") {
        const params = { id: val };
        this.deptSelectChange(val, "requisitionId", ["requisitionId"]);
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
                item.dataSourceCopy = item.dataSource;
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
        let params = { id: this.id };
        requisitionApi
          .requisitionGetById(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // // 下拉框人员回显
              this.deptSelectChange(
                fromData.deptId,
                "requisitionId",
                ["requisitionId"],
                fromData.requisitionId
              );
              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              fromData.purchaseRequisitionDetailsDtoList.forEach((item) => {
                this.tableMergeParams(item);
                this.tableData.content.push(item);
              });
              // 缓存拓展参数
              this.extendParams.workCode = fromData.workCode;
              this.extendParams.workId = fromData.workId;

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
      //------------打印数据start
      let printDataObj = JSON.parse(JSON.stringify(this.originalPrintData));
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.purchaseRequisitionDetailsDtoList)
      );
      delete printDataObj.purchaseRequisitionDetailsDtoList;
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
      if (selectedList.length > 0) {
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
          let remainingNumber = 0;
          if (item.remainingNumber && item.remainingNumber >= 0) {
            remainingNumber = item.remainingNumber;
          }
          this.tableData.content.push({
            amount: 0,
            arrivalDate: item.arrivalDate,
            materialId: item.materialId,
            materialName: item.materialName,
            number: remainingNumber,
            originalPrice: 0,
            remark: "",
            size: item.size,
            unit: item.unit,
            workCode: item.workCode,
            workId: item.workId,
            workMaterialId: item.workMaterialId,
            saleOrderDetailsId: item.saleOrderDetailsId,
            saleOrderId: item.saleOrderId,
            saleOrderCode: item.saleOrderCode,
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
        this.showMessage("警告", "未导入物料数据", "warning");
      }
      // 表格数据校验
      let detailValid = true;
      if (this.tableData.content.length > 0) {
        this.tableData.content.forEach((item) => {
          if (detailValid == false) {
            return;
          }
          if (!item.arrivalDate) {
            this.showMessage("警告", "未填写要求到货时间", "warning");
            detailValid = false;
            return;
          }
          // if (!item.originalPrice) {
          //   this.showMessage("警告", "未填写指导价", "warning");
          //   detailValid = false;
          //   return;
          // }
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
        let params = Object.assign(
          {},
          formUpperData,
          formLowerData,
          this.extendParams
        );
        params["purchaseRequisitionDetailsDtoList"] = this.tableData.content;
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
    stateLoading(state = true) {
      this.receiptLoading = state;
    },
    /**
     *按钮列表click事件
     */
    handleClickSave() {
      this.stateLoading();
      const params = this.commonMergeParams();
      if (params == null) {
        this.stateLoading(false);
        return;
      }

      requisitionApi
        .requisitionSave(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(false);
            this.$message.success("保存成功！");
            // 初始化数据
            this.initFormTableData();
          } else {
            this.stateLoading(false);
          }
        })
        .catch(() => {
          this.stateLoading(false);
        });
    },
    /**
     *按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case "importWorkOrderCode":
          this.importWorkOrderCode();
          break;
        case "importMaterial":
          // 打开导入物料窗口
          this.showImportMaterial();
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
    handleAudit() {
      const params = this.commonMergeParams();
      if (params == null) {
        return;
      }
      this.stateLoading();
      requisitionApi
        .requisitionReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(false);
            this.$message.success("审核成功！");
            // 初始化数据
            this.initFormTableData();
          } else {
            this.stateLoading(false);
          }
        })
        .catch(() => {
          this.stateLoading(false);
        });
    },
    /**
     * 单据反审
     */
    handleUnreview() {
      const params = { id: this.id };
      this.stateLoading();
      requisitionApi
        .requisitionUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.$message.success("反审核成功！");
            this.stateLoading(false);
            // 初始化数据
            this.initFormTableData();
          } else {
            this.stateLoading(false);
          }
        })
        .catch(() => {
          this.stateLoading(false);
        });
    },
    /**
     * 打开导入物料选择
     */
    showImportMaterial() {
      this.multiple = true;
      //拿对应的dialog数据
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
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
      });
    },
    /**
     * 打开变更物料选择窗口
     */
    showChangeMaterial() {
      this.multiple = false;
      //拿对应的dialog数据
      this.materialLayerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: { multiple: this.multiple },
        },
        area: ["1000px", "740px"],
        title: "导入物料",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1000, 740),
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
      });
    },
    // 物料选择确定
    reception(selectedList) {
      if (selectedList.length > 0) {
        if (this.multiple) {
          //导入物料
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
            this.tableData.content.push({
              amount: 0,
              arrivalDate: "",
              materialId: item.materialId,
              materialName: item.name,
              number: 0,
              remark: "",
              originalPrice: item.guidePrice || 0,
              size: item.size,
              unit: item.unit,
              workCode: "",
              workId: "",
              workMaterialId: "",
              saleOrderDetailsId: item.saleOrderDetailsId,
              saleOrderId: item.saleOrderId,
              saleOrderCode: item.saleOrderCode,
            });
          });
        } else {
          //变更物料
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
     * tabclick
     */
    handleClick() {},
    /**
     * 新增订单-自定义布局数据处理
     */
    hanleLayoutData_add() {
      //原始数据
      const formDataUpperConfig = findConfig("15");
      const tableDataConfig = findConfig("16");
      const formDataLowerConfig = findConfig("17");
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
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
      switch (val) {
        // case 'saleOrderCode':
        //   this.importWorkOrderCode()
        //   break
        // case 'workCode':
        //   this.importWorkOrderCode()
        //   break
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
        area: defaultWindowSize(),
        title: "选择客户",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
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
        area: defaultWindowSize(),
        title: "导入工单",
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
    handleTableChange(val, tableRowData) {
      tableRowData.content.forEach((item, index, arr) => {
        item.amount = accMul(
          item.originalPrice,
          item.number,
          this.amountDecimal
        );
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
      //变更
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
