<template>
  <div class="app-container" v-loading="receiptLoading">
    <div class="add">
      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button
            v-if="
              item.type == 'approve'
                ? item.status.includes(state) && showApprove
                : item.status.includes(state)
            "
            :key="index"
            type="warning"
            size="mini"
            plain
            @click="handleBtnClick(item.type)"
            >{{ item.text }}
          </el-button>
        </template>
        <!-- 上查 -->
        <el-popover
          v-if="
            (state == 'REVIEWED' ||
              state == 'APPROVED' ||
              state == 'SAVED' ||
              state == 'FINISHED') &&
            id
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
              style="margin-left: 10px;"
            >上查</el-button>
        </el-popover>
        <!-- 下查 -->
        <el-popover
          v-if="
            state == 'APPROVED' ||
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
            style="margin-left: 10px;"
          >下查</el-button>
        </el-popover>
        <template-print
          v-if="
            (state == 'REVIEWED' ||
              state == 'APPROVED' ||
              state == 'SAVED' ||
              state == 'FINISHED') &&
            id
          "
          :module-name="'OUT'"
          :print-template="printTemplate"
        />
      </div>
      <stamp v-if="state == 'DELETED'"></stamp>
      <AdvancedForm
        style="margin-top: 10px"
        ref="formUpper"
        :form-name="'formUpper'"
        :configuration="add.configurationUpper"
        :delivery-button-show="add.buttonShow"
        labelWidth="100px"
        @chooseDialog="handleChooseDialog"
      />
      <div class="tabs_box">
        <div class="right_btns">
          <el-button v-if="state == 'EDIT'" size="mini" @click="addDetails">
            添加
          </el-button>
          <el-button v-if="state == 'EDIT'" size="mini" @click="delDetails">
            删除
          </el-button>
        </div>
        <el-tabs v-model="activeIndex" @tab-click="tabsChange">
          <el-tab-pane
            v-for="(item, index) in formData.detailDtos"
            :key="index"
            :label="item.workCode || item.processName || '请选择工单工艺'"
            :name="String(index)"
          >
            <AdvancedForm
              :key="index"
              :ref="`formMiddle_${index}`"
              :form-name="`formMiddle_${index}`"
              :configuration="add.configurationMiddle"
              :delivery-button-show="add.buttonShow"
              labelWidth="100px"
              @inputChange2="inputChange"
              @chooseDialog="handleChooseDialog"
              @handleCheckBoxChange="handleCheckBoxChange"
            />
          </el-tab-pane>
        </el-tabs>
      </div>

      <AdvancedForm
        ref="formLower"
        :configuration="add.configurationLower"
        :table-data="tableData"
        :hide-page="true"
        :table-height="550"
        :min-height="400"
        @tableBtnClick="tableBtnClick"
      />
    </div>
    <!-- 工单工艺选择 -->
    <el-dialog
      class="process-dialog"
      title="工单工艺选择"
      append-to-body
      :visible.sync="showProcessSelector"
      width="60%"
      lock-scroll
      top="7vh"
    >
      <processSelector3 @processChange="processChange" />
    </el-dialog>
  </div>
</template>

<script>
import outApi from "@/api/out/out/index.js";
import {
  outSave,
  outReview,
  outCheckPrice,
  outUnReview,
  workProcessToDetail,
  outExamine,
} from "@/api/out/out/task.js";
import { getMaterialPlanNumber } from "@/api/base/material";
import { getErpSettingData } from "@/api/system/sys";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { accMul, accAdd, accDiv, accDevide } from "@/utils/math.js";
import bus from "@/utils/bus";
import { buttonDataPermission } from "@/utils/permission";
import AdvancedForm from "@/components/AdvancedForm";
import ColumnConfig from "@/components/ColumnConfig";
import Stamp from "@/components/Stamp";
import Material from "@/components/material";
import outCompany from "@/components/OutCompany";
import processSelector3 from "@/components/processSelector3";
import TemplatePrint from "@/components/TemplatePrint";
import taskList from "./taskList";
import { initData } from "@/api/data";
const newDeatils = {
  amount: 0,
  archiveCode: "",
  backArchiveCodes: "",
  bookSize: "",
  color: "",
  comboNumber: 0,
  confirmNumber: 0,
  dieCode: "",
  dockingCode: "",
  field1: "",
  field10: "",
  field11: "",
  field12: "",
  field13: "",
  field14: "",
  field15: "",
  field2: "",
  field3: "",
  field4: "",
  field5: "",
  field6: "",
  field7: "",
  field8: "",
  field9: "",
  frontArchiveCodes: "",
  gmtCreate: "",
  gmtModified: "",
  gmtReqFinish: "",
  golds: "",
  hasCheckingAmount: 0,
  hasCheckingNumber: 0,
  hasInvoiceAmount: 0,
  hasInvoiceNumber: 0,
  id: "",
  isCheckWare: true,
  loss: 0,
  lossNumber: 0,
  manuscript: "",
  materialDtos: [],
  materialPurchaseNumber: 0,
  materialSpec: "",
  number: 0,
  openSize: 0,
  otherPrice: 0,
  outCode: "",
  outId: "",
  outStorageNumber: 0,
  paidAmount: 0,
  paperWeightName: "",
  partId: "",
  partName: "",
  planId: "",
  price: 0,
  printzNumber: 0,
  processId: "",
  processName: "",
  prodName: "",
  prodSize: "",
  qc: true,
  receivePeople: "",
  receiveRemark: "",
  receivedNumber: 0,
  recycleNumber: 0,
  remark: "",
  reqTime: "",
  reservedField3: "",
  reservedField4: "",
  reservedField5: "",
  squarePrice: "",
  taskId: "",
  taskNumber: 0,
  temp: true,
  thisReceivedNumber: 0,
  trayNumber: 0,
  typeId: "",
  wareMaterialId: "",
  wareMaterialName: "",
  workCode: "",
  workGroup: "",
  workId: "",
  workPartCode: "",
  workPartRemark: "",
  workProcessId: "",
  workRemark: "",
};
export default {
  name: "OutReceipt",
  components: {
    Stamp,
    ColumnConfig,
    AdvancedForm,
    Material,
    outCompany,
    taskList,
    processSelector3,
    TemplatePrint,
  },
  data() {
    return {
      state: "EDIT",
      id: "",
      activeIndex: 0,
      formData: {
        detailDtos: [],
      },
      tableData: {
        content: [],
      },
      receiptLoading: false,
      showApprove: false,
      configurationArr: [],
      //表格操作按钮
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
      add: {
        buttonList: [
          {
            col: "primary",
            type: "importReceipt",
            text: "导入单据",
            status: ["EDIT"],
          },
          {
            col: "primary",
            type: "importMaterial",
            text: "导入物料",
            status: ["EDIT"],
          },
          {
            col: "",
            type: "edit",
            text: "编辑",
            status: ["SAVED"],
          },
          {
            col: "primary",
            type: "save",
            text: "保存",
            status: ["EDIT"],
            btnPermission: ["out:add"],
          },
          {
            col: "warning",
            type: "review",
            text: "审核",
            status: ["SAVED"],
            btnPermission: ["out:review"],
          },
          {
            col: "warning",
            type: "unreview",
            text: "反审核",
            status: ["REVIEWED"],
            btnPermission: ["out:unreview"],
          },
          {
            col: "warning",
            type: "approve",
            text: "审批",
            status: ["REVIEWED"],
            btnPermission: ["out:unreview"],
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: [
              "EDIT",
              "SAVED",
              "REVIEWED",
              "FINISHED",
              "APPROVED",
              "DELETED",
            ],
          },
          {
            col: "warning",
            type: "edit_column",
            text: "编辑列",
            status: [
              "EDIT",
              "SAVED",
              "REVIEWED",
              "FINISHED",
              "APPROVED",
              "DELETED",
            ],
          },
        ],
        configurationUpperBak: [],
        configurationMiddleBak: [],
        configurationLowerBak: [],
        configurationUpper: [],
        configurationMiddle: [],
        configurationLower: [],
        buttonShow: false,
      },
      originalPrintData:{},
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
        material: [],
      },
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
      showProcessSelector: false,
      multiple: false,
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
          value: '外协发票',
          label: '外协发票',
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
          Object.assign({}, this.$route, { title: "外协单编辑" })
        );
      } else {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "外协单查看" })
        );
      }
    },
  },
  created() {
    if (this.$route.query.id) {
      //查看
      this.id = this.$route.query.id;
    } else {
      //新增
      setTimeout(() => {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "外协单编辑" })
        );
      }, 0);
    }
    this.getTaskCount();
    this.add.buttonList = buttonDataPermission(
      this.add.buttonList,
      "btnPermissionSingle"
    );

    bus.$on("refresh", this.layoutRefresh);
    bus.$on("reception", this.materialReceive);
    bus.$on("companySelect", this.companySelect);
    bus.$on("taskToDetail", this.taskReceive);
  },
  destroyed() {
    bus.$off("refresh");
    bus.$off("reception");
    bus.$off("companySelect");
    bus.$off("taskToDetail");
  },
  mounted() {
    this.getErpSettingData();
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
        orderType: arr[0]
      }
      const res = await outApi.getDownUpData(query);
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
        id: this.id
      }
      const res = await outApi.getDownUpData(query);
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
      if (items.length == 2) {
        let query = {id: items[1]};
        const route = this.$store.state.tagsView.visitedViews.find(
          (item) => item.name == 'OutInvoice'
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
                    this.$router.push({ name: "OutInvoice", query });
                  });
              }) .catch(() => {
                //取消就跳转到已经打开的单据
                this.$router.push(route);
              });
          }else{
            this.$store
              .dispatch("tagsView/delView", route)
              .then(({ visitedViews }) => {
                this.$router.push({ name: "OutInvoice", query });
              });
          }
        }else{
          this.$router.push({ name: "OutInvoice", query });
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
    /**
     * 获取ERP设置数据
     */
    getErpSettingData() {
      getErpSettingData()
        .then((res) => {
          if (res.success) {
            res.data.content.forEach((item) => {
              if (item.sysKey === "外协审批" && item.sysValue === "true") {
                this.showApprove = true;
              }
            });
          }
        })
        .catch((error) => {});
    },
    //获取单据详情
    async initFormTableData() {
      if (this.id) {
        this.receiptLoading = true;
        const res = await outApi.getOutDetail(this.id);
        if (res.success) {
          this.receiptLoading = false;
          this.formData = res.data.content;
          this.state = this.formData.state;
          this.id = res.data.content.id;
          this.activeIndex = "";
          this.tableData.content = [];
          this.formData.detailDtos.forEach((item) => {
            item.materialDtos = item.materialDtos ? item.materialDtos : [];
          });
          // 赋值原始打印参数
          this.originalPrintData = res.data.content;
          this.printParams();
          if (this.formData.detailDtos.length) {
            this.activeIndex = "0";
            this.tabsChange();
            this.$refs["formUpper"].copyFromData(this.formData);
            this.formData.detailDtos.forEach((item, index) => {
              this.$nextTick(() => {
                this.$refs[`formMiddle_${index}`][0].copyFromData(item);
              });
            });
          }
          this.initComponentEdit();
          // 禁止操作 删除操作列
          if (
            this.add.configurationLowerBak.length <
            this.add.configurationLower.length
          ) {
            this.add.configurationLower.splice(
              this.add.configurationLower.length - 1,
              1
            );
          }
        } else {
          this.receiptLoading = false;
        }
      }
    },
    printParams(){
      this.printTemplate.main = [];
      this.printTemplate.details = [];
      this.printTemplate.material = [];
      const printDataObj = JSON.parse(JSON.stringify(this.originalPrintData));
      printDataObj.detailDtos.forEach(item=>{
        if (item.materialSpec) {
          const arr = item.materialSpec.split("*");
          item.specL = arr[0] || 0;
          item.specW = arr[1] || 0;
        } else {
          item.specL = 0;
          item.specW = 0;
        }
        this.printTemplate.material.push(...item.materialDtos)
        let materialDtoStr = ''
        item.materialDtos.forEach(el=>{
          if (materialDtoStr === "") {
            materialDtoStr = " 数量：" + el.number;
            } else {
              materialDtoStr = materialDtoStr + "/" + " 数量：" + el.number;
            }
        })
        item.materialDtos = materialDtoStr
      })
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.detailDtos)
      );
      printDataObj.amountUppercase = numberToUpper(printDataObj.amount);
      delete printDataObj.detailDtos
      this.printTemplate.main.push(printDataObj);
    },
    //tbas栏改变
    tabsChange() {
      this.tableData.content =
        this.formData.detailDtos[this.activeIndex].materialDtos;
    },
    //添加外协明细
    addDetails() {
      this.formData.detailDtos.push({
        ...newDeatils,
      });
      this.activeIndex = String(this.formData.detailDtos.length - 1);
      this.tabsChange();
    },
    //删除外协明细
    delDetails() {
      if (this.formData.detailDtos.length == 1) {
        return this.$message.warning("最少保留一个明细!");
      }
      //解决  删除之后布局不会正常更新,合并完整明细数据然后重新赋值布局数据
      const oldDetails = [];
      this.formData.detailDtos.forEach((item, index) => {
        oldDetails.push({
          ...item,
          ...this.$refs[`formMiddle_${index}`][0].returnFormData(),
        });
      });
      oldDetails.splice(this.activeIndex, 1);
      this.formData.detailDtos = oldDetails;
      this.formData.detailDtos.forEach((item, index) => {
        this.$nextTick(() => {
          this.$refs[`formMiddle_${index}`][0].copyFromData(item);
        });
      });
      if (this.activeIndex - 1 < 0) {
        this.activeIndex = "0";
      } else {
        this.activeIndex = String(this.activeIndex - 1);
      }
      this.countTotal();
      this.tabsChange();
    },
    //打开弹窗
    handleChooseDialog(val) {
      switch (val) {
        case "companyName":
          this.$layer.iframe({
            content: {
              content: outCompany,
              parent: this,
            },
            area: ["1224px", "740px"],
            title: "外协单位",
            shade: true,
            shadeClose: false,
            offset: iframeLocation(1224, 740),
            maxmin: false, // 开启最大化最小化
            resize: true, // 允许拉伸
          });
          break;
        case "workCode":
          this.showProcessSelector = true;
          break;
        case "wareMaterialName":
          this.multiple = false;
          this.$layer.iframe({
            content: {
              content: Material,
              parent: this,
              data: {
                multiple: this.multiple,
              },
            },
            area: ["1224px", "740px"],
            title: "导入物料",
            shade: true,
            shadeClose: false,
            offset: iframeLocation(1224, 740),
            maxmin: false, // 开启最大化最小化
            resize: true, // 允许拉伸
          });
          break;
      }
    },
    handleCheckBoxChange(val, item) {
      const middleFormData =
        this.$refs[`formMiddle_${this.activeIndex}`][0].returnFormData();
      const middleFormData2 = this.formData.detailDtos[this.activeIndex];
      if (item.fieldName == "isCheckWare" && !middleFormData2.wareMaterialId) {
        if (val) {
          if (!middleFormData.wareMaterialName) {
            if (middleFormData.processName === "整单外协") {
              middleFormData.wareMaterialName = middleFormData.prodName;
            } else {
              middleFormData.wareMaterialName =
                middleFormData.prodName +
                middleFormData.partName +
                middleFormData.processName;
            }
          }
        } else {
          middleFormData.wareMaterialName = "";
        }
      }
    },
    //明细选择工单工艺
    async processChange(val) {
      this.showProcessSelector = false;
      const res = await workProcessToDetail(val);
      if (res.success) {
        const arr = ["模切版生产", "烫金版生产", "压纹版生产", "起鼓版生产"];
        if (arr.includes(res.data.content.processName)) {
          newItem.number = 1;
        }
        res.data.content.materialDtos = [];
        this.formData.detailDtos[this.activeIndex] = res.data.content;
        this.$refs[`formMiddle_${this.activeIndex}`][0].copyFromData(
          res.data.content
        );
        this.tabsChange();
        this.$forceUpdate();
      }
    },
    //接收外协单位
    companySelect(data) {
      const formData = this.$refs.formUpper.returnFormData();
      this.$set(formData, "companyName", data.name);
      this.$set(formData, "companyLinkMan", data.linkman);
      this.$set(formData, "tel", data.tel);
      this.$set(formData, "address", data.address);
      this.formData.companyId = data.id;
    },
    //明细输入框改变
    inputChange(val, item) {
      if (item.fieldName == "number" || item.fieldName == "price") {
        const middleFormData =
          this.$refs[`formMiddle_${this.activeIndex}`][0].returnFormData();
        middleFormData.amount = accMul(
          middleFormData.price,
          middleFormData.number,
          this.amountDecimal
        );
      }
      this.countTotal();
    },
    //计算总单价
    countTotal() {
      let price = 0;
      let amount = 0;
      // 总单价 = 明细单价合计
      // 总金额 = 明细 金额 + 其他金额 合计
      this.formData.detailDtos.forEach((item, index) => {
        const middleFormData =
          this.$refs[`formMiddle_${index}`][0].returnFormData();
        price = accAdd(Number(price), Number(middleFormData.price));
        amount = accAdd(
          accAdd(Number(amount), Number(middleFormData.amount)),
          middleFormData.otherPrice
        );
      });
      const formData = this.$refs["formUpper"].returnFormData();
      formData.mainPrice = price;
      formData.amount = amount;
    },
    //主单据按钮操作
    handleBtnClick(type) {
      switch (type) {
        case "edit":
          //编辑
          this.state = "EDIT";
          // 重置表单状态
          this.resetForm();
          // 添加操作列
          if (
            this.add.configurationLowerBak.length ==
            this.add.configurationLower.length
          ) {
            this.add.configurationLower.push(this.tableOperate);
          }
          break;
        case "importMaterial":
          // 打开导入物料窗口
          this.showImportMaterial();
          break;
        case "importReceipt":
          this.showImportReceipt();
          break;
        case "save":
          this.handleClickSave();
          break;
        case "review":
          this.handleClickReview();
          break;
        case "unreview":
          this.handleClickUnreview();
          break;
        case "approve":
          this.handleClickApprove();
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
    //保存
    async handleClickSave() {
      const params = this.commonMergeParams();
      if (params) {
        this.receiptLoading = true;
        const res = await outSave(params);
        if (res.success) {
          this.id = res.data.content.id;
          this.initFormTableData();
          this.$message.success("操作成功!");
          this.receiptLoading = false;
        } else {
          this.receiptLoading = false;
        }
      }
    },
    //审核
    async handleClickReview() {
      const res = await outReview(this.id);
      if (res.success) {
        this.receiptLoading = false;
        this.$message.success("审核成功");
        this.initFormTableData();
      } else {
        this.receiptLoading = false;
      }
    },
    //反审核
    async handleClickUnreview() {
      this.receiptLoading = true;
      const res = await outUnReview(this.id);
      if (res.success) {
        this.receiptLoading = false;
        this.$message.success("反审核成功！");
        this.initFormTableData();
      } else {
        this.receiptLoading = false;
      }
    },
    //审批
    async handleClickApprove() {
      this.receiptLoading = true;
      const res = await outExamine(this.id);
      if (res.success) {
        this.receiptLoading = false;
        this.$message.success("审批成功！");
        this.initFormTableData();
      } else {
        this.receiptLoading = false;
      }
    },
    //处理保存参数
    commonMergeParams() {
      if (this.commonValid()) {
        const formUpperData = this.$refs["formUpper"].returnFormData();
        const formData = { ...this.formData, ...formUpperData };
        this.formData.detailDtos.forEach((item, index) => {
          formData.detailDtos[index] = {
            ...formData.detailDtos[index],
            ...this.$refs[`formMiddle_${index}`][0].returnFormData(),
          };
        });
        return formData;
      }
    },
    commonValid() {
      const validUpper = this.$refs["formUpper"].validateFormData();
      const validLower = this.$refs["formLower"].validateFormData();
      let detailsValid = true;
      this.formData.detailDtos.some((item, index) => {
        if (!this.$refs[`formMiddle_${index}`][0].validateFormData()) {
          detailsValid = false;
          return true;
        }
      });
      if (validUpper && validLower && detailsValid) {
        return true;
      }
      this.$message.warning("请输入必填项");
      return false;
    },
    async getTaskCount() {
      const res = await outApi.getTaskCount();
      if (res.success) {
        const importBtn = this.add.buttonList.find(
          (item) => item.type == "importReceipt"
        );
        if (importBtn) {
          importBtn.text = `导入单据 (${res.data.content})`;
        }
      }
    },
    //打开导入物料
    showImportMaterial() {
      this.multiple = true;
      this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: {
            multiple: this.multiple,
          },
        },
        area: ["1224px", "740px"],
        title: "导入物料",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1224, 740),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    //接收导入物料
    materialReceive(selectedList) {
      if (this.multiple) {
        //多选为 导入物料按钮导入
        this.tableData.content.forEach((item_2, index, arr) => {
          selectedList.forEach((item, index, arr) => {
            if (item.materialId == item_2.materialId) {
              selectedList.splice(index, 1);
            }
          });
        });
        selectedList.forEach(async (item) => {
          const res = await getMaterialPlanNumber(
            this.formData.detailDtos[this.activeIndex].workId,
            item.materialId
          );
          const _item = {
            code: item.code,
            gmtCreate: "",
            gmtModified: "",
            hasOutStorageNumber: 0,
            id: "",
            materialId: item.materialId,
            name: item.name,
            number: res.data.content || 0,
            outDetailId: "",
            outId: "",
            purNumber: 0,
            remark: item.remark,
            size: item.size,
            unit: item.unit,
            weight: item.weight,
          };
          const _item2 = this.tableMergeParams(_item);
          this.tableData.content.push(_item2);
        });
      } else {
        //单选为 点击外协物料名称选择物料
        const middleFormData =
          this.$refs[`formMiddle_${this.activeIndex}`][0].returnFormData();
        middleFormData.wareMaterialName = selectedList[0].name;
        middleFormData.wareMaterialId = selectedList[0].materialId;
        this.formData.detailDtos[this.activeIndex].wareMaterialId =
          selectedList[0].materialId;
        this.multiple = false;
      }
    },
    //打开导入单据
    showImportReceipt() {
      this.$layer.iframe({
        content: {
          content: taskList,
          parent: this,
        },
        area: defaultWindowSize(),
        title: "外协任务",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    taskReceive(data) {
      this.formData.detailDtos = this.formData.detailDtos.filter((item) => {
        return item.workCode && item.processName;
      });
      data.forEach((item, index) => {
        const arr = ["模切版生产", "烫金版生产", "压纹版生产", "起鼓版生产"];
        if (arr.includes(item.processName)) {
          item.number = 1;
        }
        item.isNew = true;
        item.materialDtos = [];
        this.formData.detailDtos.push(item);
      });
      this.$nextTick(() => {
        this.formData.detailDtos.forEach((item, index) => {
          if (item.isNew) {
            this.$refs[`formMiddle_${index}`][0].copyFromData(item);
            item.isNew = false;
          }
        });
        this.tabsChange();
      });
    },
    // 关闭标签页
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
    // 编辑列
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
        maxmin: true,
        minBtnOnly: true,
      });
    },
    // 编辑列后的更新
    layoutRefresh() {
      this.hanleLayoutData_add();
      this.initFormTableData();
    },
    // 物料明细操作按钮
    tableBtnClick(row, handleType, index) {
      switch (handleType) {
        case "delete":
          this.tableData.content.splice(index, 1);
          break;
      }
    },
    //获取布局
    hanleLayoutData_add() {
      var formDataUpperConfig = findConfig("1880");
      var formDataLowerConfig = findConfig("1881");
      var tableDataConfig = findConfig("1882");
      //构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        formDataLowerConfig,
        tableDataConfig,
      ];
      const tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      tableDataConfigCopy.layoutDetailsDtos.push({ visible: true });
      const formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      const formDataLowerConfigCopy = JSON.parse(
        JSON.stringify(formDataLowerConfig)
      );
      // 备份布局配置
      this.add.configurationUpperBak = JSON.parse(
        JSON.stringify(formDataUpperConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationMiddleBak = JSON.parse(
        JSON.stringify(formDataLowerConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationLowerBak = JSON.parse(
        JSON.stringify(tableDataConfigCopy.layoutDetailsDtos)
      );
      tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      this.add.configurationMiddle = formDataLowerConfigCopy.layoutDetailsDtos;
      this.add.configurationLower = tableDataConfigCopy.layoutDetailsDtos;

      getSelectData(this.add.configurationUpper);
      getSelectData(this.add.configurationMiddle);
      getSelectData(this.add.configurationLower);
      this.$nextTick(() => {
        if (this.id) {
          //查看
          this.initFormTableData();
        } else {
          //新增
          this.formData.detailDtos.push({
            ...newDeatils,
          });
          this.tabsChange();
        }
      });
    },
    // 合并补全默认的表格表单对象key(防止只输入一个数字后自动跳焦)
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
            // 还原只读类型
            if (item["readonly"] != item2["readonly"]) {
              item["readonly"] = item2["readonly"];
            }
          }
        });
      });
    },
    // 设置类型为不可编辑(查看弹窗中)
    initComponentEdit() {
      this.updateComponentEditStatus(this.add.configurationUpper);
      this.updateComponentEditStatus(this.add.configurationMiddle);
      this.updateComponentEditStatus(this.add.configurationLower);
    },
    updateComponentEditStatus(configuration) {
      configuration.forEach((item) => {
        item["readonly"] = true;
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.app-container {
  .buttons {
    display: flex;
    justify-content: flex-start;
    background-color: #e2e0e1;
    border-radius: 3px;
    padding: 0 0 5px 12px;
    position: sticky;
    width: 100%;
    top: 0px;
    left: 0;
    z-index: 4;
  }
  ::v-deep .el-button {
    color: #909399;
    background: #f4f4f5;
    height: 12px;
    box-sizing: content-box;
    margin-top: 5px
  }
  ::v-deep .el-button--warning {
    border-color: transparent;
  }
  ::v-deep .el-button:hover {
    color: #fff;
    background: #909399;
    border-color: #606266;
  }
  ::v-deep .el-divider--horizontal {
    margin: 10px 0;
  }
  .tabs_box {
    margin-top: 5px;
    position: relative;
    .right_btns {
      position: absolute;
      right: 0;
    }
    .el-tabs {
      margin-bottom: 0;
      ::v-deep.el-tabs__header {
        width: calc(100% - 150px);
        margin-bottom: 5px;
        .el-tabs__nav-prev,
        .el-tabs__nav-next {
          height: 100%;
          display: flex;
          // font-size: 20px;
          align-items: center;
          justify-content: center;
        }
      }
      ::v-deep.el-tabs__item {
        border-radius: 5px;
        color: #909399;
        background: #f4f4f5;
        border-color: #d3d4d6;
        margin-right: 5px;
        padding-left: 20px !important;
        padding-right: 20px !important;
        line-height: 30px;
        height: 30px;
      }
      ::v-deep.is-active {
        color: #fff;
        background-color: #909399;
      }
      ::v-deep.el-tabs__active-bar {
        display: none;
      }
    }
  }
}
</style>
