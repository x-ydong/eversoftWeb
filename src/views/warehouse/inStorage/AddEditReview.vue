<template>
  <div class="app-container" v-loading="receiptLoading">
    <div class="add">
      <div class="buttons">
        <template v-if="importReceiptButton.includes(this.titleName)">
          <template v-for="(item, index) in add.buttonList">
            <el-button
              :loading="item.btnLoading"
              v-if="item.status.includes(state)"
              :key="index"
              style="margin-top: 5px"
              :type="item.col"
              size="mini"
              @click="handleBtnClick(item.type)"
              >{{ item.text }}
            </el-button>
          </template>
        </template>
        <template v-if="notImportReceiptButton.includes(this.titleName)">
          <template v-for="(item, index) in add.buttonList2">
            <el-button
              :loading="item.btnLoading"
              v-if="item.status.includes(state)"
              :key="index"
              style="margin-top: 5px"
              :type="item.col"
              size="mini"
              @click="handleBtnClick(item.type)"
              >{{ item.text }}
            </el-button>
          </template>
        </template>
        <template v-if="notImportMaterialButton.includes(this.titleName)">
          <template v-for="(item, index) in add.buttonList3">
            <el-button
              :loading="item.btnLoading"
              v-if="item.status.includes(state)"
              :key="index"
              style="margin-top: 5px"
              :type="item.col"
              size="mini"
              @click="handleBtnClick(item.type)"
              >{{ item.text }}
            </el-button>
          </template>
        </template>
        <!-- 上查 -->
        <el-popover
          v-if="
            (state == 'REVIEWED' || 'SAVED') && id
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
        <template-print
          v-if="(state == 'REVIEWED' || 'SAVED') && id"
          :module-name="'IN_STORAGE'"
          :print-template="printTemplate"
          fromModel="inStorage"
        />

        <el-input
          size="mini"
          ref="materialId"
          v-model="materialId"
          placeholder="输入物料编码"
          style="width: 120px; margin-top: 5px; margin-left: 10px; opacity: 0"
          @change="qrCode"
          :disabled="state !== 'SAVED' && state !== '' && state !== null"
        />
      </div>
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
      <AdvancedForm
        ref="formMiddle"
        :configuration="add.configurationMiddle"
        :table-data="tableData"
        :hide-page="true"
        :table-height="550"
        :min-height="400"
        @tableBtnClick="tableBtnClick"
        @row_change="handleTableRowChange"
        @row_focus="rowFocus"
        @cell_click="tableCellClick"
      />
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
      <!-- <div style="height: 60px"></div> -->
    </div>
  </div>
</template>

<script>
import * as InStorageApi from "@/api/warehouse/inStorage";
import AdvancedForm from "@/components/AdvancedForm";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { _warehousePermission } from "@/utils/permission";
import Material from "@/components/material";
import bus from "@/utils/bus";
import { accMul, accAdd, accDiv, accDevide } from "@/utils/math.js";
import ImportReceipt from "../components/importReceipt";
import TemplatePrint from "@/components/TemplatePrint";
import ColumnConfig from "@/components/ColumnConfig";
import InRollPaperAdd from "@/components/RollPaperAdd/InRollPaperAdd";
import Stamp from "@/components/Stamp";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { excuteResult } from "@/utils/common-function";
import Loaction from "@/components/Loaction";
import { getErpSettingData } from "@/api/system/sys.js";
import { formatDatetime } from "@/utils/configuration.js";
export default {
  name: "InStorageReceipt",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Material,
    ImportReceipt,
    TemplatePrint,
    Stamp,
    InRollPaperAdd,
  },
  data() {
    return {
      id: null,
      titleName: "",
      receiptLoading: false,
      cellClickIndex: "",
      isVolume: false, // 是否开启卷号管理
      state: "EDIT",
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
            col: "",
            type: "edit",
            text: "编辑",
            btnLoading: false,
            status: ["SAVED"],
          },
          {
            col: "primary",
            type: "importMaterial",
            text: "导入物料",
            status: ["EDIT"],
          },
          {
            col: "primary",
            type: "save",
            text: "保存",
            btnLoading: false,

            status: ["EDIT"],
            btnPermission: [
              "inStorage:trayEdit",
              "inStorage:paperWorkEdit",
              "inStorage:sfgEdit",
              "inStorage:otherEdit",
              "inStorage:outEdit",
              "inStorage:instockEdit",
              "inStorage:requisitionEdit",
              "inStorage:transVoucheEdit",
              "inStorage:fadeEdit",
              "inStorage:pickingEdit",
            ],
          },
          {
            col: "warning",
            type: "audit",
            text: "审核",
            btnLoading: false,

            status: ["SAVED"],
            btnPermission: [
              "inStorage:trayReview",
              "inStorage:paperWorkReview",
              "inStorage:sfgReview",
              "inStorage:otherReview",
              "inStorage:outReview",
              "inStorage:instockReview",
              "inStorage:requisitionReview",
              "inStorage:transVoucheReview",
              "inStorage:fadeReview",
              "inStorage:pickingReview",
            ],
          },
          {
            col: "warning",
            type: "unreview",
            text: "反审核",
            status: ["FINISHED", "REVIEWED"],
            btnPermission: [
              "inStorage:trayUnreview",
              "inStorage:paperWorkUnreview",
              "inStorage:sfgUnreview",
              "inStorage:otherUnreview",
              "inStorage:outUnreview",
              "inStorage:instockUnreview",
              "inStorage:requisitionUnreview",
              "inStorage:transVoucheUnreview",
              "inStorage:fadeUnreview",
              "inStorage:pickingUnreview",
            ],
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
        buttonList2: [
          {
            col: "",
            type: "edit",
            text: "编辑",
            btnLoading: false,
            status: ["SAVED"],
          },
          {
            col: "primary",
            type: "importMaterial",
            text: "导入物料",
            status: ["EDIT"],
          },
          {
            col: "primary",
            type: "save",
            btnLoading: false,

            text: "保存",
            status: ["EDIT"],
            btnPermission: [
              "inStorage:trayEdit",
              "inStorage:paperWorkEdit",
              "inStorage:sfgEdit",
              "inStorage:otherEdit",
              "inStorage:outEdit",
              "inStorage:instockEdit",
              "inStorage:requisitionEdit",
              "inStorage:transVoucheEdit",
              "inStorage:fadeEdit",
              "inStorage:pickingEdit",
            ],
          },
          {
            col: "warning",
            type: "audit",
            text: "审核",
            btnLoading: false,

            status: ["SAVED"],
            btnPermission: [
              "inStorage:trayReview",
              "inStorage:paperWorkReview",
              "inStorage:sfgReview",
              "inStorage:otherReview",
              "inStorage:outReview",
              "inStorage:instockReview",
              "inStorage:requisitionReview",
              "inStorage:transVoucheReview",
              "inStorage:fadeReview",
              "inStorage:pickingReview",
            ],
          },
          {
            col: "warning",
            type: "unreview",
            text: "反审核",
            btnLoading: false,

            status: ["FINISHED", "REVIEWED"],
            btnPermission: [
              "inStorage:trayUnreview",
              "inStorage:paperWorkUnreview",
              "inStorage:sfgUnreview",
              "inStorage:otherUnreview",
              "inStorage:outUnreview",
              "inStorage:instockUnreview",
              "inStorage:requisitionUnreview",
              "inStorage:transVoucheUnreview",
              "inStorage:fadeUnreview",
              "inStorage:pickingUnreview",
            ],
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
        buttonList3: [
          {
            col: "primary",
            type: "importReceipt",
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
            text: "保存",
            btnLoading: false,
            status: ["EDIT"],
            btnPermission: [
              "inStorage:trayEdit",
              "inStorage:paperWorkEdit",
              "inStorage:sfgEdit",
              "inStorage:otherEdit",
              "inStorage:outEdit",
              "inStorage:instockEdit",
              "inStorage:requisitionEdit",
              "inStorage:transVoucheEdit",
              "inStorage:fadeEdit",
              "inStorage:pickingEdit",
            ],
          },
          {
            col: "warning",
            type: "audit",
            text: "审核",
            btnLoading: false,

            status: ["SAVED"],
            btnPermission: [
              "inStorage:trayReview",
              "inStorage:paperWorkReview",
              "inStorage:sfgReview",
              "inStorage:otherReview",
              "inStorage:outReview",
              "inStorage:instockReview",
              "inStorage:requisitionReview",
              "inStorage:transVoucheReview",
              "inStorage:fadeReview",
              "inStorage:pickingReview",
            ],
          },
          {
            col: "warning",
            type: "unreview",
            text: "反审核",
            status: ["FINISHED", "REVIEWED"],
            btnPermission: [
              "inStorage:trayUnreview",
              "inStorage:paperWorkUnreview",
              "inStorage:sfgUnreview",
              "inStorage:otherUnreview",
              "inStorage:outUnreview",
              "inStorage:instockUnreview",
              "inStorage:requisitionUnreview",
              "inStorage:transVoucheUnreview",
              "inStorage:fadeUnreview",
              "inStorage:pickingUnreview",
            ],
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
      // 导入收据按钮
      importReceiptButton: [
        "领料还库",
        "成品",
        "销退",
        "外协",
        "半成品",
        "复卷分切",
        "调整",
      ],
      notImportReceiptButton: ["调拨", "盘盈", "其他", "托管"],
      // 不导入材料按钮
      notImportMaterialButton: ["采购"],
      emptyColumn: {
        visible: true,
      },
      tableData: {
        content: [],
      },
      addRowTableData: {},
      delList: [],
      tableInputField: {},
      resourceType: "其他",
      originalPrintData: {}, // 审核后打印数据
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
        volumeNumber: [],
      },
      configurationArr: [],
      location: [],
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
      materialId: "",
      // 上下查数据列
      showUpPopover: false,
      // 上查数据列表
      upOrderList: [
        {
          value: '采购单',
          label: '采购单',
          children: []
        }
      ],
    };
  },
  watch: {
    state(val){
      if(val == 'EDIT'){
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `${this.titleName}入库单编辑` })
        );
      }else{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `${this.titleName}入库单查看` })
        );
      }
    }
  },
  computed: {
    // 计算物料总价
    totalAmount() {
      let totalAmount = 0;
      this.tableData.content.forEach((item, index, arr) => {
        totalAmount = accAdd(totalAmount, item.taxAmount);
      });
      return totalAmount;
    },
    totalAmountUppercase() {
      return numberToUpper(this.totalAmount);
    },
  },
  created() {
    const { id = "", titleName = "" } = this.$route.query;
    this.$store.dispatch(
      "tagsView/updateVisitedView",
      Object.assign({}, this.$route, { title: `${titleName}入库单` })
    );
    this.id = id;
    this.titleName = titleName;
    this.hanleLayoutData_add();
    if (this.id) {
      // 初始化数据
      this.initFormTableData();
    } else {
      // this.initComponentEdit();
      // // 表格数据操作回显操作处理,禁止删除操作列
      // if (
      //   this.add.configurationMiddleBak.length <
      //   this.add.configurationMiddle.length
      // ) {
      //   this.add.configurationMiddle.splice(
      //     this.add.configurationMiddle.length - 1,
      //     1
      //   );
      // }
    }
    // 物料选择
    bus.$on("reception", this.reception);
    // 单据选择
    bus.$on("selectReceiptData", this.selectReceipt);
    bus.$on("refresh", this.layoutRefresh);
    bus.$on("loactionDialog", this.loactionDialog);
    switch (this.titleName) {
      case "托管":
        const buttonList = _warehousePermission(
          this.add.buttonList,
          /^inStorage:tray*/
        );
        this.add.buttonList = this.trayNewSet(buttonList, "text");

        const buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^inStorage:tray*/
        );
        this.add.buttonList2 = this.trayNewSet(buttonList2, "text");

        const buttonList3 = _warehousePermission(
          this.add.buttonList3,
          /^inStorage:tray*/
        );
        this.add.buttonList3 = this.trayNewSet(buttonList3, "text");

        break;
      case "其他":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^inStorage:other*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^inStorage:other*/
        );
        this.add.buttonList3 = _warehousePermission(
          this.add.buttonList3,
          /^inStorage:other*/
        );
        break;
      case "领料还库":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^inStorage:picking*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^inStorage:picking*/
        );
        this.add.buttonList3 = _warehousePermission(
          this.add.buttonList3,
          /^inStorage:picking*/
        );
        break;
      case "成品":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^inStorage:fg*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^inStorage:fg*/
        );
        this.add.buttonList3 = _warehousePermission(
          this.add.buttonList3,
          /^inStorage:fg*/
        );
        break;
      case "销退":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^inStorage:fade*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^inStorage:fade*/
        );
        this.add.buttonList3 = _warehousePermission(
          this.add.buttonList3,
          /^inStorage:fade*/
        );
        break;
      case "调拨":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^inStorage:transVouche*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^inStorage:transVouche*/
        );
        this.add.buttonList3 = _warehousePermission(
          this.add.buttonList3,
          /^inStorage:transVouche*/
        );
        break;
      case "采购":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^inStorage:requisition*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^inStorage:requisition*/
        );
        this.add.buttonList3 = _warehousePermission(
          this.add.buttonList3,
          /^inStorage:requisition*/
        );
        break;
      case "盘盈":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^inStorage:instock*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^inStorage:instock*/
        );
        this.add.buttonList3 = _warehousePermission(
          this.add.buttonList3,
          /^inStorage:instock*/
        );
        break;
      case "外协":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^inStorage:out*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^inStorage:out*/
        );
        this.add.buttonList3 = _warehousePermission(
          this.add.buttonList3,
          /^inStorage:out*/
        );
        break;
      case "半成品":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^inStorage:sfg*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^inStorage:sfg*/
        );
        this.add.buttonList3 = _warehousePermission(
          this.add.buttonList3,
          /^inStorage:sfg*/
        );
        break;
      case "复卷分切":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^inStorage:paperWork*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^inStorage:paperWork*/
        );
        this.add.buttonList3 = _warehousePermission(
          this.add.buttonList3,
          /^inStorage:paperWork*/
        );
        break;
    }
  },
  destroyed() {
    // 关闭bus时间监听，防止事件多次注册，回调异常
    bus.$off("reception");
    bus.$off("selectReceiptData");
    bus.$off("refresh");
    bus.$off("loactionDialog");
  },
  mounted() {
    this.$refs.materialId.focus();
    document.onkeydown = (e) => {
      const _key = window.event.keyCode;
      // 触发回车
      if (_key === 13) {
        this.$refs.materialId.focus();
      }
    };
    this.queryDataNum();
    InStorageApi.queryLocationListByWarehouseId().then((res) => {
      this.location = res.data.content;
    });

    getErpSettingData().then((res) => {
      const item = res.data.content.filter(
        (item) => item.sysKey === "卷号管理"
      )[0];
      this.isVolume = JSON.parse(item.sysValue);
    });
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
      const res = await InStorageApi.getDownUpData(query);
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
          (item) => item.name == "PurchaseOrderReceipt"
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
                    this.$router.push({ name: "PurchaseOrderReceipt", query: { id: items[1] } });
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
                this.$router.push({ name: "PurchaseOrderReceipt", query: { id: items[1] } });
              });
          }
        } else {
          this.$router.push({ name: "PurchaseOrderReceipt", query: { id: items[1] } });
        }
      }
      // 取消选中
      this.$refs.upCascaderRef.clearCheckedNodes();
    },
    // 接收选择的库位
    loactionDialog(row) {
      console.log(row, 23);
      this.tableData.content[this.cellClickIndex].locationName = row.label;
      this.tableData.content[this.cellClickIndex].locationId = row.key;
    },
    rowFocus(row, fieldName, index, table) {
      console.log(row, fieldName, index, table);
      if (row.locationId) {
        let locationName = this.location.filter(
          (item) => item.key === row.locationId
        )[0];
        this.$set(row, "locationName", locationName.label);
      }
      console.log(row, fieldName, index, table);
    },
    // 新增托管入库 去重
    trayNewSet(btnPermission, key) {
      let map = new Map();
      for (let item of btnPermission) {
        if (!map.has(item[key])) {
          map.set(item[key], item);
        }
      }
      return [...map.values()];
    },
    queryDataNum() {
      let contactType = "";
      switch (this.titleName) {
        case "销退":
          contactType = "客户";
          break;
        case "成品":
          contactType = "客户";
          break;
        case "采购":
          contactType = "供应商";
          break;
        case "外协":
          contactType = "外协";
          break;
        case "托管":
          contactType = "客户";
          break;
      }
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const params = {
        current: 1,
        size: 1,
        inStorageStyle: this.titleName,
        contactType: contactType,
        contactId: formUpperData.contactId || "",
      };
      InStorageApi.inStorageReception(params).then((res) => {
        if (res.success) {
          this.add.buttonList[0].text =
            "导入单据(" + res.data.totalElements + ")";
          this.add.buttonList3[0].text =
            "导入单据(" + res.data.totalElements + ")";
        }
      });
    },
    tableCellClick(row, fieldName, index) {
      this.cellClickIndex = index;
      if (fieldName === "locationName") {
        const warehouseId =
          this.$refs["formUpper"].returnFormData().warehouseId || "";
        this.$layer.iframe({
          content: {
            content: Loaction,
            parent: this,
            data: {
              warehouseId,
              warehouseOutOrIn: "in",
            },
          },
          area: ["500px", "400px"],
          title: "库位查询",
          shade: true,
          shadeClose: false,
          offset: iframeLocation(500, 400),
          maxmin: true, // 开启最大化最小化
          minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
          resize: true, // 允许拉伸
          cancel: () => {},
        });
      }

      if (fieldName === "volumeNumber") {
        if (!this.isVolume) {
          this.$message.warning("请到系统管理开启卷号管理");
          return;
        }

        let tableData = [];
        if (row.volumeDtoList && row.volumeDtoList.length) {
          row.volumeDtoList.forEach((item, index) => {
            tableData.push({
              index: index + 1,
              materialName: row.materialName,
              size: row.size,
              weight: item.weight,
              code: item.code,
              core: item.core,
              quality: item.quality === 0 ? "良好" : "破损",
              remark: item.remark,
            });
          });
        } else {
          tableData.push({
            index: 1,
            materialName: row.materialName,
            size: row.size,
            weight: 0,
            code: "",
            core: "",
            quality: "状态请填写：良好，破碎",
            remark: "",
          });
        }

        this.$layer.iframe({
          content: {
            content: InRollPaperAdd, // 传递的组件对象
            parent: this, // 当前的vue对象
            data: {
              postData: row,
              excelTableData: tableData,
              excelHeader: {
                序号: "index",
                物料名称: "materialName",
                物料尺寸: "size",
                重量: "weight",
                码号: "code",
                状态: "quality",
                纸芯: "core",
                备注: "remark",
              },
            }, // props
          },
          shadeClose: false, // 点击遮罩是否关闭
          maxmin: true, // 开启最大化最小化
          shade: true,
          area: defaultWindowSize(),
          offset: iframeLocation(900, 650),
          title: "卷筒纸明细",
          end: () => {
            // this.fetchData(); // 关闭弹窗的回调
          },
        });
      }
    },
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        const params = { id: this.id };
        InStorageApi.inStorageGetById(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              fromData.inStorageDetailsDtoList.forEach((item) => {
                let _size = item.size.split("*");
                let size = 0;
                if (_size.length === 2) {
                  size = excuteResult(
                    (Number(_size[0]) * Number(_size[1])) / 1000000
                  );
                } else if (_size.length === 1) {
                  size = Number(_size[0]) / 1000000;
                }
                item.totalWeight = excuteResult(
                  (
                    (Number(item.weight) * size * Number(item.number)) /
                    1000
                  ).toFixed(this.numberDecimal)
                );

                this.tableMergeParams(item);
                item.amount = item.amount.toFixed(this.amountDecimal);
                item.number = item.number.toFixed(this.numberDecimal);
                item.price = item.price
                  ? item.price.toFixed(this.priceDecimal)
                  : (0).toFixed(this.priceDecimal);
                item.taxPrice = item.taxPrice.toFixed(this.priceDecimal);
                item.taxAmount = item.taxAmount.toFixed(this.amountDecimal);
                this.tableData.content.push(item);
              });
              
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
          .catch(() => {});
      }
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
            // 还原数据显示类型
            if (item["inputType"] != item2["inputType"]) {
              item["inputType"] = item2["inputType"];
            }
          }
          // item['readonly'] = true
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
        if (
          item["inputType"] != "select" &&
          item["inputType"] != "operate" &&
          item["inputType"] != "checkbox"
        ) {
          item["inputType"] = "text";
        }
      });
    },
    stateLoading(type, state = true) {
      this.receiptLoading = state;
    },
    /**
     *按钮列表click事件
     */
    handleClickSave(val) {
      this.stateLoading(val);
      const params = this.commonMergeParams();
      console.log(params, "resourceType");
      if (params == null) {
        this.stateLoading(val, false);
        return;
      }
      const inStorageStyle = this.titleName;
      params.inStorageStyle = inStorageStyle;
      if (params.inStorageDetailsDtoList[0].resourceType) {
        params.resourceType = params.inStorageDetailsDtoList[0].resourceType;
      }
      InStorageApi.inStorageSaveOrUpdate(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            // 初始化数据
            this.initFormTableData();
            // 弹窗提示操作成功
            this.$message.success("保存成功！");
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
        case "importMaterial":
          // 打开导入物料窗口
          this.showImportMaterial();
          break;
        case "importReceipt":
          // 打开导入单据窗口
          this.showImportReceipt();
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
    // 关闭标签页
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
          // if (!item.price) {
          //   this.showMessage("警告", "未填写不含税单价", "warning")
          //   detailValid = false
          //   return
          // }
          // if (!item.number) {
          //   this.showMessage("警告", "未填写数量", "warning");
          //   detailValid = false;
          //   return;
          // }
          // if (!item.taxPrice) {
          //   this.showMessage("警告", "未填写含税单价", "warning")
          //   detailValid = false
          //   return
          // }
          // if (!item.locationId) {
          //   this.showMessage("警告", "未选择库位", "warning")
          //   detailValid = false
          //   return
          // }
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
        if (this.titleName == "领料还库" || this.titleName == "成品") {
          params["resourceType"] = "工单";
        } else if (this.titleName == "盘盈") {
          params["resourceType"] = "盘点单";
        } else if (this.titleName == "采购") {
          params["resourceType"] = "采购单";
        } else {
          params["resourceType"] = this.resourceType; // 填写来源单据类型resourceType和入库类别inStorageStyle
        }
        params["inStorageDetailsDtoList"] = this.tableData.content;
        params["inStorageStyle"] = this.titleName;
        params["amount"] = this.totalAmount;
        params["id"] = this.id;
        params["delList"] = this.delList;
        return params;
      }
      return null;
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      });
    },
    // 接收卷数
    receiveRoll({ row, volumeDtoDelList, volumeDtoList }) {
      const _row = this.tableData.content[this.cellClickIndex];
      let weight = 0;

      volumeDtoList.forEach((item) => {
        this.$set(item, "materialId", row.materialId);
        weight += Number(item.weight);
      });
      this.$set(
        _row,
        "volumeDtoDelList",
        volumeDtoDelList ? volumeDtoDelList : []
      );
      this.$set(_row, "volumeDtoList", volumeDtoList);
      this.$set(_row, "volumeNumber", volumeDtoList.length);
      this.$set(_row, "number", weight);
    },

    /**
     * 打开物料窗口
     */
    showImportMaterial() {
      // 拿对应的dialog数据
      this.layerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: {},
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
    /**
     * 打开导入单据窗口
     */
    showImportReceipt() {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      //  if (!formUpperData.contactId && (this.titleName === "采购" || this.titleName === "外协" || this.titleName === "销退")) {
      //    this.$message.warning("请先选择相关单位!")
      //    return
      //  }
      // 构建传参
      let contactType = "";
      switch (this.titleName) {
        case "销退":
          contactType = "客户";
          break;
        case "成品":
          contactType = "客户";
          break;
        case "采购":
          contactType = "供应商";
          break;
        case "外协":
          contactType = "外协";
          break;
      }
      console.log("contactType", contactType);
      const storageType = "in";
      // 拿对应的dialog数据
      this.layerId = this.$layer.iframe({
        content: {
          content: ImportReceipt,
          parent: this,
          data: {
            storageStyle: this.titleName,
            storageType: storageType,
            contactId: formUpperData.contactId,
            contactType: contactType,
          },
        },
        area: defaultWindowSize(),
        title: "导入单据",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    selectReceipt(selectReceiptData) {
      // 处理数据
      this.selectReception(selectReceiptData);
    },
    // 物料选择确定
    reception(selectedList) {
      if (selectedList.length > 0) {
        this.tableData.content.forEach((item_2, index, arr) => {
          selectedList.forEach((item, index, arr) => {
            if (item.materialId == item_2.materialId) {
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
          const _item = {
            customerMaterialCode: item.customerMaterialCode,
            totalWeight: excuteResult(
              (
                (Number(item.weight) * size * Number(item.number)) /
                1000
              ).toFixed(this.numberDecimal)
            ),
            amount: 0,
            arrivalDate: "",
            // id: item.id,
            materialId: item.materialId,
            materialName: item.name,
            warehouseId: item.warehouseId,
            locationId: item.locationId,
            number: 0,
            price: 0,
            pid: "",
            remark: "",
            saleOrderCode: "",
            saleOrderId: "",
            size: item.size,
            unit: item.unit,
            unit2: item.unit2,
            workCode: "",
            workId: "",
            batchNo: item.batchNo ? item.batchNo : "",
            batchNo3: item.batchNo3 ? item.batchNo3 : "",
            batchNo2: item.batchNo2 ? item.batchNo2 : "",
            qcLevelType: null,
          };
          this.$refs["formUpper"].headFormData.contactId = item.contactId;
          this.$refs["formUpper"].headFormData.warehouseId = item.warehouseId;
          this.$refs["formUpper"].headFormData.unit2 = item.unit2;

          const _item2 = this.tableMergeParams(_item);
          this.tableData.content.push(_item2);
        });
      }
      this.$layer.close(this.layerId);
    },
    // 单据导入选择确定
    selectReception(selectedList) {
      console.log(selectedList, "selectedList");
      if (selectedList.length > 0) {
        this.tableData.content.forEach((item_2, index, arr) => {
          selectedList.forEach((item, index, arr) => {
            if (item.materialId == item_2.materialId) {
              selectedList.splice(index, 1);
            }
          });
        });
        selectedList.forEach((item) => {
          let price = 0;
          if (
            (this.titleName === "采购" || this.titleName === "成品") &&
            item.taxRate
          ) {
            price = item.price
              ? item.price.toFixed(this.priceDecimal)
              : (0).toFixed(this.priceDecimal);
          } else {
            price = item.price
              ? item.price.toFixed(this.priceDecimal)
              : (0).toFixed(this.priceDecimal);
          }

          let numbre = 0;
          if (this.titleName == "半成品") {
            numbre = item.number;
          } else {
            numbre = item.remainingNumber
              ? item.remainingNumber.toFixed(this.numberDecimal)
              : (0).toFixed(this.numberDecimal);
          }

          const _item = {
            customerMaterialCode: item.customerMaterialCode,
            warehouseId: item.warehouseId,
            locationId: item.locationId,
            locationName: item.locationName,
            unit2: item.unit2,
            batchNo: item.batchNo,
            batchNo2: item.batchNo2,
            batchNo3: item.batchNo3,
            arrivalDate: "",
            materialId: item.materialId,
            materialName: item.materialName,
            materialCode: item.materialCode,
            resourceDetailsId: item.resourceDetailsId,
            resourceId: item.resourceId,
            resourceType: item.resourceType,
            resourceCode: item.resourceCode,
            saleOrderId: item.saleOrderId,
            workId: item.workId,
            number: numbre,
            price: price,
            taxPrice: item.taxPrice
              ? item.taxPrice.toFixed(this.priceDecimal)
              : (0).toFixed(this.priceDecimal),
            taxRate: item.taxRate || 0,
            remark: item.remark,
            saleOrderCode: item.saleOrderCode,
            saleOrderId: item.saleOrderId,
            size: item.size,
            unit: item.unit,
            workCode: item.workCode,
            workId: item.workId,
            amount: accDiv(
              item.taxPrice * item.remainingNumber,
              accAdd(1, accDiv(item.taxRate || 0, 100)),
              this.amountDecimal
            ),
            taxAmount:
              item.taxAmount != 0
                ? ((item.taxPrice || 0) * (item.remainingNumber || 0)).toFixed(
                    this.amountDecimal
                  )
                : (item.taxAmount || 0).toFixed(this.amountDecimal),
            qcFlag: item.qcFlag,
            productionDate: item.gmtCreate,
            boxNumber:
              item.number != 0 &&
              item.boxOfNumber != 0 &&
              item.boxOfNumber &&
              item.number
                ? Math.ceil(item.number / item.boxOfNumber)
                : 0,
            boxOfNumber: item.boxOfNumber || 0,
            inStorageCode: item.inStorageCode,
            qcLevelType: item.qcLevelType ? item.qcLevelType : null,
            workRecordId: item.workRecordId || null,
          };
          this.$refs["formUpper"].headFormData.contactId = item.contactId;
          this.$refs["formUpper"].headFormData.warehouseId = item.warehouseId;
          this.$refs["formUpper"].headFormData.unit2 = item.unit2;

          if (!_item.taxRate) {
            _item.taxRate = 0;
          }
          this.resourceType = item.resourceType;
          const _item2 = this.tableMergeParams(_item);
          this.tableData.content.push(_item2);
        });
        if (
          this.titleName === "采购" ||
          this.titleName === "外协" ||
          this.titleName === "销退"
        ) {
          const formUpperData = this.$refs["formUpper"].returnFormData();
          formUpperData.contactId = selectedList[0].contactId;
          this.$refs["formUpper"].copyFromData(formUpperData);
        }
      }
      this.$layer.close(this.layerId);
    },
    /**
     * 新增订单-自定义布局数据处理
     */
    async hanleLayoutData_add() {
      var formDataUpperConfig = "";
      var tableDataConfig = "";
      var formDataLowerConfig = "";
      switch (this.titleName) {
        case "领料还库":
          formDataUpperConfig = findConfig("778");
          tableDataConfig = findConfig("779");
          formDataLowerConfig = findConfig("780");
          break;
        case "成品":
          formDataUpperConfig = findConfig("785");
          tableDataConfig = findConfig("786");
          formDataLowerConfig = findConfig("787");
          break;
        case "销退":
          formDataUpperConfig = findConfig("792");
          tableDataConfig = findConfig("793");
          formDataLowerConfig = findConfig("794");
          break;
        case "调拨":
          formDataUpperConfig = findConfig("799");
          tableDataConfig = findConfig("800");
          formDataLowerConfig = findConfig("801");
          break;
        case "采购":
          formDataUpperConfig = findConfig("806");
          tableDataConfig = findConfig("807");
          formDataLowerConfig = findConfig("808");
          break;
        case "盘盈":
          formDataUpperConfig = findConfig("813");
          tableDataConfig = findConfig("814");
          formDataLowerConfig = findConfig("815");
          break;
        case "外协":
          formDataUpperConfig = findConfig("820");
          tableDataConfig = findConfig("821");
          formDataLowerConfig = findConfig("822");
          break;
        case "其他":
          formDataUpperConfig = findConfig("827");
          tableDataConfig = findConfig("828");
          formDataLowerConfig = findConfig("829");
          break;
        case "半成品":
          formDataUpperConfig = findConfig("895");
          tableDataConfig = findConfig("896");
          formDataLowerConfig = findConfig("897");
          break;
        case "复卷分切":
          formDataUpperConfig = findConfig("965");
          tableDataConfig = findConfig("966");
          formDataLowerConfig = findConfig("967");
          break;
        case "托管":
          formDataUpperConfig = findConfig("972");
          tableDataConfig = findConfig("973");
          formDataLowerConfig = findConfig("974");
          break;
        case "调整":
          formDataUpperConfig = findConfig("1160");
          tableDataConfig = findConfig("1161");
          formDataLowerConfig = findConfig("1162");
          break;
      }
      // 原始数据
      // const formDataUpperConfig = findConfig("107")
      // const tableDataConfig = findConfig("108")
      // const formDataLowerConfig = findConfig("109")
      // 构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig,
      ];
      const tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      // 添加空列填充，必须放在操作列上面
      tableDataConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      // 处理后数据(select数据+操作项添加)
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
        JSON.stringify(tableDataConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationLowerBak = JSON.parse(
        JSON.stringify(formDataLowerConfigCopy.layoutDetailsDtos)
      );
      tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos;
      console.log("this.add.configurationMiddle", this.add.configurationMiddle);
      this.add.configurationLower = formDataLowerConfigCopy.layoutDetailsDtos;
      this.initTableInputParams(this.add.configurationMiddle);

      await getSelectData(this.add.configurationUpper);
      await getSelectData(this.add.configurationMiddle);
      if (!this.id) {
        setTimeout(() => {
          const formUpperData = this.$refs["formUpper"].returnFormData();
          const formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
          formUpperDataCopy.inStorageDate = formatDatetime(new Date());
          this.$refs["formUpper"].copyFromData(formUpperDataCopy);
        }, 300);
      }
    },
    // 初始化表单数据防止跳焦
    initTableInputParams(configuration) {
      configuration.forEach((item) => {
        if (item["inputType"] != "operate" && item["inputType"] != "text") {
          this.tableInputField[item.fieldName] = "";
        }
      });
    },
    /**
     * handleChooseDialog
     */
    handleChooseDialog(val) {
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
        title: "新增订单",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    /**
     * 单据审核
     */
    async handleAudit(val) {
      this.stateLoading(val);

      const params = this.commonMergeParams();
      if (params == null) {
        this.stateLoading(val, false);
        return;
      }
      try {
        const res = await InStorageApi.inStorageReview(params);
        if (res.success) {
          if (!this.id) {
            this.stateLoading(val, false);
            this.id = res.data.content.id;
          }
          // 初始化数据
          this.initFormTableData();
          // 弹窗提示操作成功
          this.$message.success("审核成功！");
          this.stateLoading(val, false);
        } else {
          this.stateLoading(val, false);
        }
      } catch (error) {
        this.stateLoading(val, false);
      }
    },
    /**
     * 单据反审
     */
    handleUnreview(val) {
      this.stateLoading(val);

      const params = { id: this.id };
      InStorageApi.inStorageUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.stateLoading(val, false);

              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            // 初始化数据
            this.initFormTableData();
            // 弹窗提示操作成功
            this.$message.success("反审核成功！");
          } else {
            this.stateLoading(val, false);
          }
        })
        .catch(() => {
          this.stateLoading(val, false);
        });
    },
    handleTableRowChange(row, fieldName, index, tableData) {
      switch (fieldName) {
        case "price": // 判断不含税单价
          // 通过含税价计算不含税价
          this.computeAmountByPrice(row, fieldName, index, tableData);
          break;
        case "taxPrice": // 判断含税单价
          // 通过不含税价计算含税单价
          this.computeAmountByTaxPrice(row, fieldName, index, tableData);
          break;
        case "number": // 判断是数量
          // 根据条件判断调用那个方法或者return
          this.chooseMethod(row, fieldName, index, tableData);
          this.totalWeightCalc(row, fieldName, index, tableData);
          break;
        case "taxRate": // 判断是税率
          row.price = accDevide(
            row.taxPrice,
            accAdd(1, accDiv(row.taxRate, 100)),
            this.priceDecimal
          );
          row.amount = accDevide(
            row.taxAmount,
            accAdd(1, accDiv(row.taxRate, 100)),
            this.amountDecimal
          );
          break;
        case "locationId":
          const tmp = this.$refs["formUpper"].returnFormData();
          if (!tmp.warehouseId) {
            this.$message.warning("请先选择仓库");
            row[fieldName] = "";
            return;
          }
          break;
      }
      if (fieldName == "number" || fieldName == "boxOfNumber") {
        row.boxNumber =
          row.number != 0 &&
          row.boxOfNumber != 0 &&
          row.boxOfNumber &&
          row.number
            ? Math.ceil(row.number / row.boxOfNumber)
            : 0;
      }
      // 强行刷新表格行数据
      // this.$set(this.tableData.content, index, row);
    },
    chooseMethod(row, fieldName, index, tableData) {
      if (row.price == 0 || row.taxPrice == 0) {
        return;
      }
      if (row.price != 0) {
        this.computeAmountByPrice(row, fieldName, index, tableData);
        return;
      }
      if (row.taxPrice != 0) {
        this.computeAmountByTaxPrice(row, fieldName, index, tableData);
        return;
      }
    },
    // 重量计算
    totalWeightCalc(row, fieldName, index, tableData) {
      let _size = row.size.split("*");
      let size = 0;
      if (_size.length === 2) {
        size = excuteResult((Number(_size[0]) * Number(_size[1])) / 1000000);
      } else if (_size.length === 1) {
        size = Number(_size[0]) / 1000000;
      }
      row.totalWeight = excuteResult(
        ((Number(row.weight) * size * Number(row.number)) / 1000).toFixed(
          this.numberDecimal
        )
      );
    },
    // 通过含税单价计算含税总价、不含税单价、总价
    computeAmountByTaxPrice(row, fieldName, index, tableData) {
      // 含税金额
      row.taxAmount = accMul(row.taxPrice, row.number, this.amountDecimal);
      // 不含税单价
      row.price = accDiv(
        row.taxPrice,
        accAdd(1, accDiv(row.taxRate, 100))
      ).toFixed(this.priceDecimal);
      // 无税金额
      row.amount = accDiv(row.taxAmount, accAdd(1, accDiv(row.taxRate, 100)));
    },
    // 通过不含税单价 计算 无税金额、含税单价、总价
    computeAmountByPrice(row, fieldName, index, tableData) {
      // 无税金额
      row.amount = accMul(row.price, row.number, this.amountDecimal);
      // 含税单价
      row.taxPrice = accMul(
        row.price,
        accAdd(1, accDiv(row.taxRate, 100)),
        this.priceDecimal
      );
      // 含税金额
      row.taxAmount = accMul(
        row.amount,
        accAdd(1, accDiv(row.taxRate, 100)),
        this.amountDecimal
      );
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
    // 上部调出/调入仓库下拉框选择
    formSelectChange(val, item) {
      const params = { id: val };
      switch (item.fieldName) {
        case "warehouseId": // 判断是仓库
          // 调用方法查出所有库位
          InStorageApi.queryLocationListByWarehouseId(params)
            .then((res) => {
              if (res.success) {
                this.add.configurationMiddle.forEach((element) => {
                  if (element.fieldName == "locationId") {
                    element.dataSource = res.data.content;
                    element.dataSourceCopy = res.data.content;
                    this.tableData.content.forEach((item) => {
                      item.locationId = "";
                    });
                  }
                });
              }
            })
            .catch(() => {});
          break;
      }
    },
    /**
     * 打印数据
     */
    printParams() {
      this.printTemplate.main = [];
      this.printTemplate.details = [];
      this.printTemplate.volumeNumber = [];
      // ------------打印数据start
      const printDataObj = JSON.parse(JSON.stringify(this.originalPrintData));
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.inStorageDetailsDtoList)
      );
      if (
        printDataObj.inStorageDetailsDtoList &&
        printDataObj.inStorageDetailsDtoList.length
      ) {
        printDataObj.inStorageDetailsDtoList.forEach((item) => {
          if (item.volumeDtoList && item.volumeDtoList.length) {
            item.volumeDtoList.forEach((f) => {
              let obj = {};
              obj.volumeWeigh = f.weight;
              obj.volumeCode = f.code;
              obj.weight = item.weight;
              obj.size = f.size;
              obj.code = f.materialCode;
              obj.materialName = item.materialName;
              obj.qrCode = `${f.code}`;
              this.printTemplate.volumeNumber.push(obj);
            });
          } else {
            this.printTemplate.volumeNumber.push({
              volumeWeigh: "",
              volumeCode: "",
              weight: "",
              size: "",
              code: "",
              materialName: "",
              qrCode: "",
            });
          }
        });
      } else {
        this.printTemplate.volumeNumber.push({
          volumeWeigh: "",
          volumeCode: "",
          weight: "",
          size: "",
          code: "",
          materialName: "",
          qrCode: "",
        });
      }
      delete printDataObj.delList;
      delete printDataObj.inStorageDetailsDtoList;
      // 插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase;
      this.printTemplate.main.push(printDataObj);
      this.printTemplate.details.forEach((item) => {
        delete item.volumeDtoList;
        delete item.volumeDtoDelList;
      });
      // -----------------------------打印数据end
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
    layoutRefresh() {
      this.hanleLayoutData_add();
      // 拿下拉数据
      getSelectData(this.add.configurationUpper);
      // getSelectData(this.add.configurationLower)
      // 根据单据状态重新渲染
      this.initFormTableData();
    },
    async qrCode(val) {
      this.materialId = "";
      if (val.length == 11) {
        //获取物料
        const res = await InStorageApi.getMaterialDetails(val);
        if (res.success) {
          if (res.data.content.length > 0) {
            const item = res.data.content[0];
            let repetition = false;
            this.tableData.content.some((el) => {
              if (el.materialCode == item.code) {
                repetition = true;
                return true;
              }
            });
            if (repetition) {
              this.$message({
                message: "该物料已导入,请勿重复导入",
                type: "warning",
              });
              return;
            } else {
              const _item = {
                amount: 0,
                arrivalDate: "",
                // id: item.id,
                materialId: item.materialId,
                materialCode: item.code,
                materialName: item.name,
                warehouseId: item.warehouseId,
                locationId: item.locationId,
                number: 0,
                price: 0,
                pid: "",
                remark: "",
                saleOrderCode: "",
                saleOrderId: "",
                size: item.size,
                unit: item.unit,
                unit2: item.unit2,
                workCode: "",
                workId: "",
                batchNo: item.batchNo ? item.batchNo : "",
                batchNo2: item.batchNo2 ? item.batchNo2 : "",
                batchNo3: item.batchNo3 ? item.batchNo3 : "",
                qcLevelType: null,
              };
              this.$refs["formUpper"].headFormData.contactId = item.contactId;
              this.$refs["formUpper"].headFormData.warehouseId =
                item.warehouseId;
              this.$refs["formUpper"].headFormData.unit2 = item.unit2;
              const _item2 = this.tableMergeParams(_item);
              this.tableData.content.push(_item2);
            }
          } else {
            this.$message("未查询到该物料编码!");
          }
        }
      }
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
