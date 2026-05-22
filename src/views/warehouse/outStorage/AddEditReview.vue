<template>
  <div class="app-container" v-loading="receiptLoading">
    <div class="add">
      <div class="buttons">
        <template v-if="importReceiptButton.includes(this.titleName)">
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
              this.titleName == '销售' && (state == 'REVIEWED' || 'SAVED' || 'APPROVED') && id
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
        </template>
        <template v-else>
          <template v-for="(item, index) in add.buttonList2">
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
        </template>
        <template-print
          v-if="(state == 'REVIEWED' || 'SAVED') && id"
          :module-name="'OUT_STORAGE'"
          :print-template="printTemplate"
        />
        <el-input
          size="mini"
          ref="materialId"
          v-model="materialId"
          placeholder="输入物料编码"
          style="width: 120px; margin-top: 5px; margin-left: 10px"
          @change="qrCode"
          :disabled="state !== 'SAVED' && state !== '' && state !== null"
        />
      </div>
      <!-- <div class="documents-title">
        ({{titleName}})出库单
        <span v-if="state == 'DELETED'" class="documents-title-deleted">已作废</span>
      </div>-->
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

      <el-tabs v-model="activeName">
        <el-tab-pane :label="this.titleName" name="0"></el-tab-pane>
        <el-tab-pane label="扫码出库" name="1"></el-tab-pane>
      </el-tabs>

      <AdvancedForm
        ref="formMiddle"
        :configuration="
          activeName == '0' ? add.configurationMiddle : add.configurationScan
        "
        :table-data="activeName == '0' ? tableData : volumeDtoListAll"
        :hide-page="true"
        :table-height="550"
        :min-height="400"
        @tableBtnClick="tableBtnClick"
        @row_change="handleTableRowChange"
        @cell_click="tableCellClick"
        @tableVisibleChange="handleVisibleChange"
      />
      <el-divider />
      <div style="font-size: 14px">
        <el-row>
          <el-col :span="8">
            <div class="grid-content" v-if="activeName == '0'">
              大写金额：{{ totalAmountUppercase }}
            </div>
          </el-col>
          <el-col :span="8">
            <div
              class="grid-content"
              style="text-align: right"
              v-if="activeName == '0'"
            >
              金额合计：￥{{ totalAmount }}元
            </div>
            <div
              class="grid-content"
              style="text-align: right"
              v-if="activeName == '1'"
            >
              重量合计：{{ totalWeight }}
            </div>
          </el-col>
          <el-col :span="8">
            <div
              class="grid-content"
              style="text-align: right"
              v-if="activeName == '0'"
            >
              合计数量：{{ totalNumber }}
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
import * as OutStorageApi from "@/api/warehouse/outStorage";
import AdvancedForm from "@/components/AdvancedForm";
import ImportReceipt from "../components/importReceipt";
import WorkQuery from "../components/workQuery";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { _warehousePermission } from "@/utils/permission";
import Material from "@/components/material";
import bus from "@/utils/bus";
import { accMul, accAdd, accDiv } from "@/utils/math.js";
import TemplatePrint from "@/components/TemplatePrint";
import ColumnConfig from "@/components/ColumnConfig";
import Stamp from "@/components/Stamp";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { batchNo } from "@/api/sale/order.js";
import OutRollPaperAdd from "@/components/RollPaperAdd/OutRollPaperAdd";
import { excuteResult } from "@/utils/common-function";
import DialogSelect from "@/components/DialogSelect";
import Loaction from "@/components/Loaction";
import { formatDatetime } from "@/utils/configuration.js";

export default {
  name: "OutStorageReceipt",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Material,
    ImportReceipt,
    TemplatePrint,
    Stamp,
    OutRollPaperAdd,
  },
  data() {
    return {
      id: "",
      titleName: "",
      activeName: "0",
      state: "EDIT",
      multiple: true,
      currentIndex: null,
      // 扫码
      tableOperateScan: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 140,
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
            handleType: "copy",
            text: "复制",
          },
        ],
      },
      tableOperate2: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 270,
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
          {
            type: "text",
            icon: "el-icon-edit-outline",
            handleType: "copy",
            text: "复制",
          },
        ],
      },
      emptyColumn: {
        visible: true,
      },
      importReceiptButton: [
        "生产领料",
        "销售",
        "采退",
        "外协领料",
        "半成品",
        "托管领料",
      ],
      notImportReceiptButton: ["调拨", "盘亏", "辅料", "其他"],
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
            btnLoading: false,
            status: ["SAVED"],
          },
          {
            col: "primary",
            type: "save",
            text: "保存",
            status: ["EDIT"],
            btnLoading: false,
            btnPermission: [
              "outStorage:otherEdit",
              "outStorage:outEdit",
              "outStorage:prodEdit",
              "outStorage:saleEdit",
              "outStorage:transVoucheEdit",
              "outStorage:backOutEdit",
              "outStorage:deficitEdit",
              "outStorage:sfgEdit",
              "outStorage:accEdit",
              "outStorage:trayEdit",
            ],
          },
          {
            col: "warning",
            type: "audit",
            btnLoading: false,

            text: "审核",
            status: ["SAVED"],
            btnPermission: [
              "outStorage:otherReview",
              "outStorage:outReview",
              "outStorage:prodReview",
              "outStorage:saleReview",
              "outStorage:transVoucheReview",
              "outStorage:backOutReview",
              "outStorage:deficitReview",
              "outStorage:sfgReview",
              "outStorage:accReview",
              "outStorage:trayReview",
            ],
          },
          {
            col: "warning",
            type: "unreview",
            text: "反审核",
            btnLoading: false,
            status: ["FINISHED", "REVIEWED"],
            btnPermission: [
              "outStorage:otherUnreview",
              "outStorage:outUnreview",
              "outStorage:prodUnreview",
              "outStorage:saleUnreview",
              "outStorage:transVoucheUnreview",
              "outStorage:backOutUnreview",
              "outStorage:deficitUnreview",
              "outStorage:sfgUnreview",
              "outStorage:accUnreview",
              "outStorage:trayUnreview",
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
            col: "primary",
            type: "importMaterial",
            text: "导入物料",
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
            btnPermission: [
              "outStorage:otherEdit",
              "outStorage:outEdit",
              "outStorage:prodEdit",
              "outStorage:saleEdit",
              "outStorage:transVoucheEdit",
              "outStorage:backOutEdit",
              "outStorage:deficitEdit",
              "outStorage:sfgEdit",
              "outStorage:accEdit",
              "outStorage:trayEdit",
            ],
          },
          {
            col: "warning",
            type: "audit",
            btnLoading: false,
            text: "审核",
            status: ["SAVED"],
            btnPermission: [
              "outStorage:otherReview",
              "outStorage:outReview",
              "outStorage:prodReview",
              "outStorage:saleReview",
              "outStorage:transVoucheReview",
              "outStorage:backOutReview",
              "outStorage:deficitReview",
              "outStorage:sfgReview",
              "outStorage:accReview",
              "outStorage:trayReview",
            ],
          },
          {
            col: "warning",
            type: "unreview",
            text: "反审核",
            btnLoading: false,
            status: ["FINISHED", "REVIEWED"],
            btnPermission: [
              "outStorage:otherUnreview",
              "outStorage:outUnreview",
              "outStorage:prodUnreview",
              "outStorage:saleUnreview",
              "outStorage:transVoucheUnreview",
              "outStorage:backOutUnreview",
              "outStorage:deficitUnreview",
              "outStorage:sfgUnreview",
              "outStorage:accUnreview",
              "outStorage:trayUnreview",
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
        configurationScan: [],
        configurationLower: [],
        buttonShow: false,
      },
      tableData: {
        content: [],
      },
      volumeDtoListAll: {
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
      },
      cellClickIndex: "",
      configurationArr: [],
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
      materialId: "",
      receiptLoading: false,
      // 上下查数据列
      showUpPopover: false,
      // 上查数据列表
      upOrderList: [
        {
          value: '销售单',
          label: '销售单',
          children: []
        }
      ],
    };
  },
  watch: {
    state(val) {
      if (val == "EDIT") {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, {
            title: `${this.titleName}出库单编辑`,
          })
        );
      } else {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, {
            title: `${this.titleName}出库单查看`,
          })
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
    totalNumber() {
      let totalNumber = 0;
      this.tableData.content.forEach((item, index, arr) => {
        totalNumber = accAdd(totalNumber, item.number);
      });
      return totalNumber;
    },
    totalAmountUppercase() {
      return numberToUpper(this.totalAmount);
    },
  },
  created() {
    setTimeout(() => {
      const { id = "", titleName = "" } = this.$route.query;
      this.$store.dispatch(
        "tagsView/updateVisitedView",
        Object.assign({}, this.$route, { title: `${titleName}出库单` })
      );
      this.id = id;
      this.titleName = titleName;
      // 初始化数据
      this.initFormTableData();
    }, 0);
    // 物料选择
    bus.$on("reception", this.reception);
    // 单据选择
    bus.$on("selectReceiptData", this.selectReceipt);
    bus.$on("refresh", this.layoutRefresh);
    bus.$on("selectWorkData", this.selectWorkData);
    bus.$on("loactionDialog", this.loactionDialog);
    bus.$on("dialogBusEmit", this.dialogBusEmit);
    switch (this.titleName) {
      case "其他":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^outStorage:other*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^outStorage:other*/
        );
        break;
      case "生产领料":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^outStorage:prod*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^outStorage:prod*/
        );
        break;
      case "销售":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^outStorage:sale*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^outStorage:sale*/
        );
        break;
      case "调拨":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^outStorage:transVouche*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^outStorage:transVouche*/
        );
        break;
      case "采退":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^outStorage:backOut*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^outStorage:backOut*/
        );
        break;
      case "盘亏":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^outStorage:deficit*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^outStorage:deficit*/
        );
        break;
      case "外协领料":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^outStorage:out*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^outStorage:out*/
        );
        break;
      case "半成品":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^outStorage:sfg*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^outStorage:sfg*/
        );
        break;
      case "辅料":
        this.add.buttonList = _warehousePermission(
          this.add.buttonList,
          /^outStorage:acc*/
        );
        this.add.buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^outStorage:acc*/
        );
        break;
      case "托管领料":
        const buttonList = _warehousePermission(
          this.add.buttonList,
          /^outStorage:tray*/
        );
        this.add.buttonList = this.trayNewSet(buttonList, "text");
        const buttonList2 = _warehousePermission(
          this.add.buttonList2,
          /^outStorage:tray*/
        );
        this.add.buttonList2 = this.trayNewSet(buttonList2, "text");
        break;
    }
  },
  destroyed() {
    // 关闭bus时间监听，防止事件多次注册，回调异常
    bus.$off("reception");
    bus.$off("selectReceiptData");
    bus.$off("refresh");
    bus.$off("selectWorkData");
    bus.$off("loactionDialog");
    bus.$off("dialogBusEmit");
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
    this.hanleLayoutData_add();
    this.queryDataNum();

    OutStorageApi.querypeople({ deptId: this.$store.getters.user.deptId })
      .then((res) => {
        if (res.success) {
          this.add.configurationUpper.forEach((element) => {
            if (element.fieldName == "pickingPeopleId") {
              element.dataSource = res.data.content;
              element.dataSourceCopy = res.data.content;
            }
          });
        }
      })
      .catch(() => {});
    this.$nextTick(() => {
      this.$refs["formUpper"].copyFromData({
        pickingPeopleId: this.$store.getters.user.id,
        deptId: this.$store.getters.user.deptId,
      });
    });

    if (this.id) {
      OutStorageApi.outStorageGetById({ id: this.id }).then((res) => {
        OutStorageApi.querypeople({ deptId: res.data.content.deptId })
          .then((res) => {
            if (res.success) {
              this.add.configurationUpper.forEach((element) => {
                if (element.fieldName == "pickingPeopleId") {
                  element.dataSource = res.data.content;
                  element.dataSourceCopy = res.data.content;
                }
              });
            }
          })
          .catch(() => {});
      });
    }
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
      const res = await OutStorageApi.getDownUpData(query);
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
          (item) => item.name == "SaleReceipt"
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
                    this.$router.push({ name: "SaleReceipt", query: { id: items[1] } });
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
                this.$router.push({ name: "SaleReceipt", query: { id: items[1] } });
              });
          }
        } else {
          this.$router.push({ name: "SaleReceipt", query: { id: items[1] } });
        }
      }
      // 取消选中
      this.$refs.upCascaderRef.clearCheckedNodes();
    },
    // 接收批次号
    dialogBusEmit(row) {
      if (row.busEmitName === "batchNo") {
        this.tableData.content[this.cellClickIndex].batchNo = row.label;
      }
      if (row.busEmitName === "batchNo2") {
        this.tableData.content[this.cellClickIndex].batchNo2 = row.label;
      }
      if (row.busEmitName === "batchNo3") {
        this.tableData.content[this.cellClickIndex].batchNo3 = row.label;
      }
    },

    // 接收选择的库位
    loactionDialog(row) {
      console.log(row, 23);
      this.tableData.content[this.cellClickIndex].locationName = row.label;
      this.tableData.content[this.cellClickIndex].locationId = row.key;
    },
    // 新增托领料管出库 去重
    trayNewSet(btnPermission, key) {
      const map = new Map();
      for (const item of btnPermission) {
        if (!map.has(item[key])) {
          map.set(item[key], item);
        }
      }
      return [...map.values()];
    },
    /**
     * 表格下拉选择
     */
    handleVisibleChange(val, index, rowIndex) {
      if (
        val === true &&
        this.add.configurationMiddle[index].fieldName === "batchNo"
      ) {
        this.tableData.content[rowIndex].loading = true;
        batchNo({ materialId: this.tableData.content[rowIndex].materialId })
          .then((res) => {
            if (res.success) {
              this.add.configurationMiddle[index].dataSource = res.data.content;
              this.tableData.content[rowIndex].loading = false;
            }
          })
          .catch(() => {});
      }

      // 扫码
      if (
        val === true &&
        this.add.configurationScan[index].fieldName === "batchNo"
      ) {
        this.tableData.content[rowIndex].loading = true;
        batchNo({ materialId: this.tableData.content[rowIndex].materialId })
          .then((res) => {
            if (res.success) {
              this.add.configurationScan[index].dataSource = res.data.content;
              this.tableData.content[rowIndex].loading = false;
            }
          })
          .catch(() => {});
      }
    },
    queryDataNum() {
      let contactType = "";
      switch (this.titleName) {
        case "销售":
          contactType = "客户";
          break;
        case "采退":
          contactType = "供应商";
          break;
        case "外协":
          contactType = "外协";
          break;
        case "托管领料":
          contactType = "客户";
          break;
      }
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const params = {
        current: 1,
        size: 100,
        outStorageStyle: this.titleName,
        contactType: contactType || null,
        contactId: formUpperData.contactId || null,
      };
      OutStorageApi.outStorageReception(params).then((res) => {
        if (res.success) {
          const text = `导入单据(${
            res.data.totalElements ? res.data.totalElements : 0
          })`;
          this.add.buttonList[0].text = text;
        }
      });
    },
    // 接收卷数
    receiveRoll({ row, volumeDtoDelList, volumeDtoList }) {
      this.$set(
        this.tableData.content[this.cellClickIndex],
        "volumeDtoDelList",
        volumeDtoDelList
      );

      this.$set(
        this.tableData.content[this.cellClickIndex],
        "volumeDtoList",
        volumeDtoList
      );
      this.tableData.content[this.cellClickIndex].volumeNumber =
        volumeDtoList.length;
      this.tableData.content[this.cellClickIndex].locationId =
        volumeDtoList[0].locationId;
      this.tableData.content[this.cellClickIndex].locationName =
        volumeDtoList[0].locationName;
      //明细数量为卷号明细重量合计
      let number = 0;
      this.tableData.content[this.cellClickIndex].volumeDtoList.map(
        (volItem) => {
          number += Number(volItem.weight);
        }
      );
      this.tableData.content[this.cellClickIndex].number = number;
      this.volumeDtoListAll.content = [];
      let volumeDtoListAll = [];
      this.tableData.content.forEach((item) => {
        volumeDtoListAll = [...volumeDtoListAll, ...item.volumeDtoList];
      });
      this.volumeDtoListAll.content = volumeDtoListAll;
    },
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        const params = { id: this.id };
        OutStorageApi.outStorageGetById(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);

              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              fromData.outStorageDetailsDtoList.forEach((item) => {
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
                    ? item.number.toFixed(this.numberDecimal)
                    : excuteResult(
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
                item.volumeNumber = item.volumeDtoList.length;
                this.tableData.content.push(item);
              });
              this.volumeDtoListAll.content = [];
              let volumeDtoListAll = [];
              fromData.outStorageDetailsDtoList.forEach((item) => {
                volumeDtoListAll = [...volumeDtoListAll, ...item.volumeDtoList];
              });
              this.volumeDtoListAll.content = volumeDtoListAll;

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
        this.add.configurationMiddleBak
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
            if (item["inputType"] != item2["inputType"]) {
              item["inputType"] = item2["inputType"];
            }
          }
        });
      });
    },
    // 设置类型为不可编辑(查看弹窗中)
    initComponentEdit() {
      // 更新上部配置
      this.updateComponentEditStatus(this.add.configurationUpper);
      // 更新中部配置
      this.updateComponentEditStatus(this.add.configurationMiddle);
      // 更新下部配置
      this.updateComponentEditStatus(this.add.configurationLower);
    },
    updateComponentEditStatus(configuration) {
      configuration.forEach((item) => {
        item["readonly"] = true;
        if (item["inputType"] != "select" && item["inputType"] != "operate") {
          item["inputType"] = "text";
        }
      });
    },
    /**
     *按钮列表click事件
     */
    stateLoading(type, state = true) {
      this.receiptLoading = state;
    },
    handleClickSave(val) {
      // 表单内容校验
      const msg = this.$refs["formMiddle"].validateFormDataFile();
      if (msg) {
        this.$message.warning(msg);
        return;
      }

      this.stateLoading(val);
      this.receiptLoading = true;
      const params = this.commonMergeParams();
      if (params === null) {
        this.stateLoading(val, false);
        return;
      }
      const outStorageStyle = this.titleName;
      params.outStorageStyle = outStorageStyle;
      params.deptId = params.deptId
        ? params.deptId
        : this.$store.getters.user.deptId;
      OutStorageApi.outStorageSaveOrUpdate(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
              // bus.$emit('refresh')
            }
            // 初始化数据
            this.initFormTableData();
            // 弹窗提示操作成功
            this.$message.success("保存成功！");
            this.stateLoading(val, false);
          } else {
            this.stateLoading(val, false);
          }
        })
        .catch((e) => {
          this.stateLoading(val, false);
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
          bus.$emit("refresh");
          break;
        case "importReceipt":
          // alert("importReceipt")
          // 打开导入单据窗口
          this.showImportReceipt();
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
          bus.$emit("refresh");
          break;
        case "unreview":
          this.handleUnreview(val);
          bus.$emit("refresh");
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
     * 提交公共校验
     */
    commonValid() {
      const validUpper = this.$refs["formUpper"].validateFormData();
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
          if (!item.number) {
            this.showMessage("警告", "未填写数量", "warning");
            detailValid = false;
            return;
          }
        });
      }
      if (
        validUpper &&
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
        params["outStorageDetailsDtoList"] =
          this.titleName == "生产领料"
            ? this.tableData.content.map((item) => {
                return Object.assign({}, item, {
                  taxPrice:
                    item.taxPrice === "" || item.taxPrice == null
                      ? 0
                      : Number(item.taxPrice),
                  taxAmount:
                    item.taxAmount === "" || item.taxAmount == null
                      ? 0
                      : Number(item.taxAmount),
                });
              })
            : this.tableData.content;
        if (
          this.titleName == "生产领料" ||
          this.titleName == "成品" ||
          this.titleName == "辅料"
        ) {
          params["resourceType"] = "工单";
        } else if (this.titleName == "盘亏") {
          params["resourceType"] = "盘点单";
        } else if (this.titleName == "销售") {
          params["resourceType"] = "销售单";
        } else if (this.titleName == "外协领料") {
          params["resourceType"] = "外协单";
        } else {
          params["resourceType"] = this.resourceType; // 填写来源单据类型resourceType和出库类别outStorageStyle
        }
        params["outStorageStyle"] = this.titleName;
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
    /**
     * 打开物料窗口
     */
    showImportMaterial() {
      this.multiple = true;
      // 拿对应的dialog数据
      this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: {
            multiple: this.multiple,
            isInventory: this.titleName === "其他" ? 1 : 0,
          },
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
     * 打开变更物料选择窗口
     */
    showChangeMaterial() {
      this.multiple = false;
      // 拿对应的dialog数据
      this.$layer.iframe({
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
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    /**
     * 打开导入单据窗口
     */
    showImportReceipt() {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      // if (!formUpperData.contactId && (this.titleName === "销售" || this.titleName === "外协" || this.titleName === "采退")) {
      //    this.$message.warning("请先选择相关单位!")
      //    return
      // }
      // 构建传参
      let contactType = "";
      switch (this.titleName) {
        case "销售":
          contactType = "客户";
          break;
        case "采退":
          contactType = "供应商";
          break;
        case "外协":
          contactType = "外协";
          break;
      }
      // 拿对应的dialog数据
      const storageType = "out";
      this.$layer.iframe({
        content: {
          content: ImportReceipt,
          parent: this,
          data: {
            storageStyle: this.titleName,
            storageType: storageType,
            contactId: formUpperData.contactId || null,
            contactType: contactType || null,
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
        if (this.multiple) {
          // 导入物料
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
              totalWeight:
                item.unit == "公斤" || item.unit == "KG" || item.unit == "kg"
                  ? (0).toFixed(this.amountDecimal)
                  : excuteResult(
                      (
                        (Number(item.weight) * size * Number(item.number)) /
                        1000
                      ).toFixed(this.numberDecimal)
                    ),
              amount: (0).toFixed(this.amountDecimal),
              arriveDate: item.arriveDate,
              materialId: item.materialId,
              materialName: item.name,
              materialCode: item.code,
              warehouseId: item.warehouseId,
              locationId: item.locationId,
              number: (0).toFixed(this.numberDecimal),
              price: item.finalPrice
                ? item.finalPrice.toFixed(this.priceDecimal)
                : 0,
              remark: item.remark,
              saleOrderCode: item.saleOrderCode,
              saleOrderId: item.saleOrderId,
              size: item.size,
              unit: item.unit,
              unit2: item.unit2,
              workCode: item.workCode,
              qcLevelType: item.qcLevelType ? item.qcLevelType : null,
              workId: item.workId,
              taxPrice: (0).toFixed(this.priceDecimal),
              taxAmount: (0).toFixed(this.amountDecimal),
              batchNo: item.batchNo ? item.batchNo : "",
              batchNo2: item.batchNo2 ? item.batchNo2 : "",
              batchNo3: item.batchNo3 ? item.batchNo3 : "",
              deliveryNumber: item.deliveryNumber ? item.deliveryNumber : 0,
              number2:
                item.unit === "张" && item.unit2 === "令"
                  ? excuteResult(
                      (item.number / 500).toFixed(this.numberDecimal)
                    )
                  : "",
            };
            this.$refs["formUpper"].headFormData.contactId = item.contactId;
            this.$refs["formUpper"].headFormData.warehouseId = item.warehouseId;
            this.$refs["formUpper"].headFormData.unit2 = item.unit2;
            const _item2 = this.tableMergeParams(_item);
            this.tableData.content.push(_item2);
          });
        } else {
          if (this.titleName == "生产领料") {
            // 变更物料
            this.tableData.content[this.currentIndex].materialId =
              selectedList[0].materialId;
            this.tableData.content[this.currentIndex].materialName =
              selectedList[0].name;
            this.tableData.content[this.currentIndex].size =
              selectedList[0].size;
            this.tableData.content[this.currentIndex].unit =
              selectedList[0].unit;
          }
        }
      }
    },
    toFixed(num, s) {
      var times = Math.pow(10, s);
      var des = num * times + 0.5;
      des = parseInt(des, 10) / times;
      return des + "";
    },
    // 单据导入选择确定
    selectReception(selectedList) {
      console.log("selectedList", selectedList);
      if (selectedList.length > 0) {
        this.tableData.content.forEach((item_2, index, arr) => {
          selectedList.forEach((item, index, arr) => {
            if (this.titleName == "生产领料") {
              // 施工单号和物料id都相同 则为重复数据
              if (
                item.materialId == item_2.materialId &&
                item.workCode == item_2.workCode
              ) {
                selectedList.splice(index, 1);
              }
            } else {
              if (item.materialId == item_2.materialId) {
                selectedList.splice(index, 1);
              }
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
            totalWeight:
              item.unit == "公斤" || item.unit == "KG" || item.unit == "kg"
                ? item.giveawayNumber +
                  (this.titleName === "销售" || this.titleName === "外协领料"
                    ? item.number
                    : item.remainingNumber)
                : excuteResult(
                    (
                      (Number(item.weight) * size * Number(item.number)) /
                      1000
                    ).toFixed(this.numberDecimal)
                  ),
            warehouseId: item.warehouseId,
            locationId: item.locationId,
            brand: item.brand,
            materialCode: item.materialCode,
            unit2: item.unit2,
            materialId: item.materialId,
            resourceDetailsId: item.resourceDetailsId,
            materialName: item.materialName,
            number:
              item.giveawayNumber +
              (this.titleName === "销售" || this.titleName === "外协领料"
                ? item.number
                : item.remainingNumber), //item.giveawayNumber, 赠货数 + 销售数
            price: item.price ? item.price.toFixed(this.priceDecimal) : "",
            taxPrice:
              this.titleName == "生产领料"
                ? Number(item.taxPrice || 0).toFixed(this.priceDecimal)
                : item.taxPrice
                ? item.taxPrice.toFixed(this.priceDecimal)
                : "",
            taxRate: item.taxRate || 0,
            remark: item.remark,
            saleOrderCode: item.saleOrderCode,
            saleOrderId: item.saleOrderId,
            resourceType: item.resourceType,
            workId: item.workId,
            ourFactoryCode: item.ourFactoryCode,
            size: item.size,
            unit: item.unit,
            workCode: item.workCode,
            taxAmount: item.taxPrice * item.remainingNumber,
            amount: this.toFixed(
              item.price * item.remainingNumber,
              this.amountDecimal
            ),
            resourceId: item.resourceId,
            resourceCode: item.resourceCode,
            pcsNumber: item.pcsNumber,
            batchNo: item.batchNo,
            batchNo2: item.batchNo2,
            batchNo3: item.batchNo3,
            prodName: item.prodName,
            productionTime: item.productionTime,
            materialSpec: item.materialSpec,
            materialNumber: item.materialNumber,
            qcLevelType: item.qcLevelType ? item.qcLevelType : null,
            expirationTime: item.expirationTime ? item.expirationTime : null,
            giftNumber: item.giveawayNumber,
            deliveryNumber:
              this.titleName === "销售" ? item.number : item.remainingNumber,
            arrivalDate: item.arrivalDate ? item.arrivalDate : null,
            deliveryRemark: item.deliveryRemark,
            boxNumber: item.boxNumber
              ? Math.floor(
                  excuteResult(Number(item.number) / Number(item.pcsNumber))
                ) +
                "件" +
                excuteResult(Number(item.number) % Number(item.pcsNumber)) +
                "只"
              : item.boxNumber,
          };
          this.$refs["formUpper"].headFormData.contactId = item.contactId;
          if (item.warehouseId) {
            this.$refs["formUpper"].headFormData.warehouseId = item.warehouseId;
          }
          this.$refs["formUpper"].headFormData.unit2 = item.unit2;
          this.$refs["formUpper"].headFormData.currencyTypeId =
            item.currencyTypeId;
          if (!_item.taxRate) {
            _item.taxRate = 0;
          }
          // 不管有多少 只取最后一个resourceType，作为此单的，如果不选择单据，就默认 “其他”类型
          this.resourceType = item.resourceType;
          const _item2 = this.tableMergeParams(_item);
          this.tableData.content.push(_item2);
        });
        //
        if (
          this.titleName === "销售" ||
          this.titleName === "外协" ||
          this.titleName === "采退"
        ) {
          const formUpperData = this.$refs["formUpper"].returnFormData();
          formUpperData.contactId = selectedList[0].contactId;
          this.$refs["formUpper"].copyFromData(formUpperData);
        }
      }
    },
    /**
     * 新增订单-自定义布局数据处理
     */
    async hanleLayoutData_add() {
      // 原始数据
      var formDataUpperConfig = findConfig("950");
      var tableDataConfig = findConfig("951");
      var formDataLowerConfig = findConfig("952");
      var formDataScanConfig = findConfig("977");
      switch (this.titleName) {
        case "辅料":
          formDataUpperConfig = findConfig("950");
          tableDataConfig = findConfig("951");
          formDataLowerConfig = findConfig("952");
          break;
        case "生产领料":
          formDataUpperConfig = findConfig("835");
          tableDataConfig = findConfig("836");
          formDataLowerConfig = findConfig("837");
          break;
        case "销售":
          formDataUpperConfig = findConfig("842");
          tableDataConfig = findConfig("843");
          formDataLowerConfig = findConfig("844");
          break;
        case "调拨":
          formDataUpperConfig = findConfig("850");
          tableDataConfig = findConfig("851");
          formDataLowerConfig = findConfig("852");
          break;
        case "采退":
          formDataUpperConfig = findConfig("857");
          tableDataConfig = findConfig("858");
          formDataLowerConfig = findConfig("859");
          break;
        case "盘亏":
          formDataUpperConfig = findConfig("864");
          tableDataConfig = findConfig("865");
          formDataLowerConfig = findConfig("866");
          break;
        case "外协领料":
          formDataUpperConfig = findConfig("871");
          tableDataConfig = findConfig("872");
          formDataLowerConfig = findConfig("873");
          break;
        case "其他":
          formDataUpperConfig = findConfig("878");
          tableDataConfig = findConfig("879");
          formDataLowerConfig = findConfig("880");
          break;
        case "半成品":
          formDataUpperConfig = findConfig("890");
          tableDataConfig = findConfig("891");
          formDataLowerConfig = findConfig("892");
          break;
        case "托管领料":
          formDataUpperConfig = findConfig("978");
          tableDataConfig = findConfig("979");
          formDataLowerConfig = findConfig("980");
          break;
      }
      // 构造编辑列数组
      this.configurationArr = [
        formDataScanConfig,
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig,
      ];
      const tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      tableDataConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      // 处理后数据(select数据+操作项添加)
      const formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      const formDataLowerConfigCopy = JSON.parse(
        JSON.stringify(formDataLowerConfig)
      );
      const formDataScanConfigCopy = JSON.parse(
        JSON.stringify(formDataScanConfig)
      );
      formDataScanConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      // 备份布局配置
      this.add.configurationUpperBak = JSON.parse(
        JSON.stringify(formDataUpperConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationScanBak = JSON.parse(
        JSON.stringify(formDataScanConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationMiddleBak = JSON.parse(
        JSON.stringify(tableDataConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationLowerBak = JSON.parse(
        JSON.stringify(formDataLowerConfigCopy.layoutDetailsDtos)
      );
      if (this.titleName == "生产领料") {
        tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate2);
      } else {
        tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      }
      formDataScanConfigCopy.layoutDetailsDtos.push(this.tableOperateScan);
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos;
      this.add.configurationLower = formDataLowerConfigCopy.layoutDetailsDtos;
      this.add.configurationScan = formDataScanConfigCopy.layoutDetailsDtos;
      this.initTableInputParams(this.add.configurationMiddle);
      this.initTableInputParams(this.add.configurationScan);
      await getSelectData(this.add.configurationUpper);
      await getSelectData(this.add.configurationMiddle);
      if (!this.id) {
        setTimeout(() => {
          const formUpperData = this.$refs["formUpper"].returnFormData();
          const formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
          formUpperDataCopy.outStorageDate = formatDatetime(new Date());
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
        area: defaultWindowSize(),
        title: "新增订单",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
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
      OutStorageApi.outStorageReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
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
      OutStorageApi.outStorageUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            // 初始化数据
            this.initFormTableData();
            // 弹窗提示操作成功
            this.$message.success("反审核成功！");
            this.stateLoading(val, false);
          } else {
            this.stateLoading(val, false);
          }
        })
        .catch(() => {
          this.stateLoading(val, false);
        });
    },
    /**
     * 修改table单元格(金额=数量*单价)
     */
    handleTableRowChange(row, fieldName, index, tableData) {
      switch (fieldName) {
        case "price": // 判断不含税单价
          // 通过不含税价计算含税价
          this.computeAmountByPrice(row, fieldName, index, tableData);
          break;
        // case "taxPrice": // 判断含税单价
        //   // 通过含税价计算含税单价
        //   this.computeAmountByTaxPrice(row, fieldName, index, tableData)
        //   break
        case "number": // 判断是数量
          // 根据条件判断调用那个方法或者return
          this.totalWeightCalc(row, fieldName, index, tableData);
          this.computeAmountByPrice(row, fieldName, index, tableData);
          this.computeAmountByTaxPrice(row, fieldName, index, tableData);
          this.computeBoxNumber(row, fieldName, index, tableData);
          row.deliveryNumber = row.number - row.giftNumber;
          if (row.unit === "张" && row.unit2 === "令") {
            row.number2 = excuteResult(
              (row.number / 500).toFixed(this.numberDecimal)
            );
          }
          break;
        case "giftNumber":
          // this.computeAmountByPrice(row, fieldName, index, tableData);
          // this.computeAmountByTaxPrice(row, fieldName, index, tableData);
          this.computeNumber(row, fieldName, index, tableData);
          this.computeBoxNumber(row, fieldName, index, tableData);
          break;
        case "pcsNumber":
          this.computeBoxNumber(row, fieldName, index, tableData);
          break;
        case "deliveryNumber":
          this.computeAmountByPrice(row, fieldName, index, tableData);
          this.computeAmountByTaxPrice(row, fieldName, index, tableData);
          this.computeNumber(row, fieldName, index, tableData);
          break;
        case "taxRate": // 判断是税率
          this.computeAmountByPrice(row, fieldName, index, tableData);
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
    },
    computeNumber(row, fieldName, index, tableData) {
      row.number = Number(row.giftNumber) + Number(row.deliveryNumber);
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
      row.totalWeight =
        row.unit == "公斤" || row.unit == "KG" || row.unit == "kg"
          ? row.number
          : excuteResult(
              ((Number(row.weight) * size * Number(row.number)) / 1000).toFixed(
                this.numberDecimal
              )
            );
    },
    // 计算箱数
    computeBoxNumber(row, fieldName, index, tableData) {
      const boxNumber = Math.floor(
        excuteResult(Number(row.number) / Number(row.pcsNumber))
      );
      const giftNumber = excuteResult(
        Number(row.number) % Number(row.pcsNumber)
      );
      row.boxNumber = boxNumber + "件" + "+" + giftNumber + "只";
    },
    // 通过含税单价计算含税总价、不含税单价、总价
    computeAmountByTaxPrice(row, fieldName, index, tableData) {
      // 含税总价
      row.taxAmount = excuteResult(
        accMul(row.taxPrice, row.deliveryNumber, this.amountDecimal)
      );
      // 不含税单价
      row.price = excuteResult(
        accDiv(
          row.taxPrice,
          accAdd(1, accDiv(row.taxRate, 100)),
          this.amountDecimal
        )
      );
      // 不含税总价
      row.amount = excuteResult(
        accDiv(
          row.taxAmount,
          accAdd(1, accDiv(row.taxRate, 100)),
          this.amountDecimal
        )
      );
    },
    // 通过不含税单价计算不含税总价、含税单价、总价
    computeAmountByPrice(row, fieldName, index, tableData) {
      row.amount = accMul(row.price, row.deliveryNumber, this.amountDecimal);
      // 含税单价
      row.taxPrice = excuteResult(
        accMul(
          row.price,
          accAdd(1, accDiv(row.taxRate, 100)),
          this.amountDecimal
        )
      );
      // 含税总价
      row.taxAmount = excuteResult(
        accMul(
          row.amount,
          accAdd(1, accDiv(row.taxRate, 100)),
          this.amountDecimal
        )
      );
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
      // 变更
      if (handleType == "change") {
        this.currentIndex = index;
        this.showChangeMaterial();
        return;
      }
      if (handleType == "copy") {
        this.copylist(row);
        return;
      }
    },
    // 复制生产领料中间部分的一条记录
    copylist(row) {
      let list = {};
      list = JSON.parse(JSON.stringify(row));
      delete list.batchNo;
      delete list.number;
      delete list.id;
      this.tableData.content.push(this.tableMergeParams(list));
    },
    // 表格删除
    handleDelete(row, index) {
      // this.tableData.content.forEach(item => {
      //   if (item.materialId == row.materialId) {
      //     if (row.id) {
      //       this.delList.push(row.id);
      //     }
      //   }
      // });
      // this.tableData.content.splice(index, 1);
      if (this.activeName == "0") {
        this.tableData.content = this.tableData.content.filter(
          (el, elIndex) => {
            return index !== elIndex;
          }
        );
        let volumeDtoListAll = [];
        this.tableData.content.forEach((item) => {
          volumeDtoListAll = [...volumeDtoListAll, ...item.volumeDtoList];
        });
        this.volumeDtoListAll.content = volumeDtoListAll;
        if (row.id) {
          this.delList.push(row.id);
        }
      } else {
        const outRow = this.tableData.content.find((item) => {
          return item.materialId == row.materialId;
        });
        outRow.volumeDtoList = outRow.volumeDtoList.filter((item) => {
          if (item.code == row.code && row.id) {
            outRow.volumeDtoDelList.push(item.id);
          }
          return item.code !== row.code;
        });
        outRow.volumeNumber = outRow.volumeDtoList.length;
        this.$nextTick(() => {
          let number = 0;
          outRow.volumeDtoList.map((volItem) => {
            number += Number(volItem.weight);
          });
          outRow.number = number;
        });

        this.volumeDtoListAll.content = this.volumeDtoListAll.content.filter(
          (el, elIndex) => {
            return index !== elIndex;
          }
        );
      }
    },
    // 上部调出/调入仓库下拉框选择
    formSelectChange(val, item) {
      console.log(val, item, 22222);
      switch (item.fieldName) {
        case "warehouseId": // 判断是仓库
          const params = { id: val };
          // 调用方法查出所有库位
          OutStorageApi.queryLocationListByWarehouseId(params)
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
        case "deptId": // 判断是部门
          const paramss = { deptId: val };
          // 调用方法查出所有领料人
          OutStorageApi.querypeople(paramss)
            .then((res) => {
              if (res.success) {
                this.add.configurationUpper.forEach((element) => {
                  if (element.fieldName == "pickingPeopleId") {
                    element.dataSource = res.data.content;
                    element.dataSourceCopy = res.data.content;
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
      // ------------打印数据start
      const printDataObj = JSON.parse(JSON.stringify(this.originalPrintData));
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.outStorageDetailsDtoList)
      );
      delete printDataObj.outStorageDetailsDtoList;
      // 插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase;
      this.printTemplate.main.push(printDataObj);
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
    tableCellClick(row, fieldName, index) {
      this.cellClickIndex = index;
      if (fieldName === "workCode") {
        this.$layer.iframe({
          content: {
            content: WorkQuery,
            parent: this,
            data: {
              index: index,
            },
          },
          area: defaultWindowSize(),
          title: "工单查询",
          shade: true,
          shadeClose: false,
          offset: iframeLocation(),
          maxmin: true, // 开启最大化最小化
          minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
          resize: true, // 允许拉伸
          cancel: () => {},
        });
      }
      if (fieldName === "locationName") {
        const warehouseId =
          this.$refs["formUpper"].returnFormData().warehouseId || "";
        const materialId = this.tableData.content[index].materialId;
        this.$layer.iframe({
          content: {
            content: Loaction,
            parent: this,
            data: {
              warehouseId,
              materialId,
              warehouseOutOrIn: "out",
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
        const materialId = this.tableData.content[index].materialId;
        // return
        this.$layer.iframe({
          content: {
            content: OutRollPaperAdd, // 传递的组件对象
            parent: this, // 当前的vue对象
            data: {
              warehouseId,
              materialId,
              warehouseOutOrIn: "out",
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

      if (fieldName === "batchNo") {
        const materialId = this.tableData.content[index].materialId;
        OutStorageApi.inStorageBatchNo(materialId).then((res) => {
          this.$layer.iframe({
            content: {
              content: DialogSelect, // 传递的组件对象
              parent: this, // 当前的vue对象
              data: {
                inportTableData: res.data.content.map((item) => {
                  return {
                    value: item.value,
                    label: item.value,
                    key: item.value,
                  };
                }),
                elTableColumnLabel: "批次号",
                busEmitName: "batchNo",
              }, // props
            },
            shadeClose: false, // 点击遮罩是否关闭
            maxmin: true, // 开启最大化最小化
            shade: true,
            area: ["500px", "400px"],
            offset: iframeLocation(500, 400),
            title: "批次号",
            end: () => {
              // this.fetchData(); // 关闭弹窗的回调
            },
          });
        });
      }

      if (fieldName === "batchNo2") {
        const materialId = this.tableData.content[index].materialId;
        OutStorageApi.inStorageBatchNo2(materialId).then((res) => {
          this.$layer.iframe({
            content: {
              content: DialogSelect, // 传递的组件对象
              parent: this, // 当前的vue对象
              data: {
                inportTableData: res.data.content.map((item) => {
                  return {
                    value: item.value,
                    label: item.value,
                    key: item.value,
                  };
                }),
                elTableColumnLabel: "批次号",
                busEmitName: "batchNo2",
              }, // props
            },
            shadeClose: false, // 点击遮罩是否关闭
            maxmin: true, // 开启最大化最小化
            shade: true,
            area: ["500px", "400px"],
            offset: iframeLocation(500, 400),
            title: "批次号",
            end: () => {
              // this.fetchData(); // 关闭弹窗的回调
            },
          });
        });
      }

      if (fieldName === "batchNo3") {
        const materialId = this.tableData.content[index].materialId;
        OutStorageApi.inStorageBatchNo3(materialId).then((res) => {
          this.$layer.iframe({
            content: {
              content: DialogSelect, // 传递的组件对象
              parent: this, // 当前的vue对象
              data: {
                inportTableData: res.data.content.map((item) => {
                  return {
                    value: item.value,
                    label: item.value,
                    key: item.value,
                  };
                }),
                elTableColumnLabel: "批次号",
                busEmitName: "batchNo3",
              }, // props
            },
            shadeClose: false, // 点击遮罩是否关闭
            maxmin: true, // 开启最大化最小化
            shade: true,
            area: ["500px", "400px"],
            offset: iframeLocation(500, 400),
            title: "批次号",
            end: () => {
              // this.fetchData(); // 关闭弹窗的回调
            },
          });
        });
      }
    },
    selectWorkData(selectData, index) {
      // console.log(selectData, index)
      this.tableData.content[index].workCode = selectData.code;
      this.tableData.content[index].workId = selectData.id;
      console.log(this.tableData.content[index]);
    },
    async qrCode(val) {
      this.materialId = "";
      const res = await OutStorageApi.getScanDetails(val);
      if (res.success) {
        if (res.data.content && res.data.content.code) {
          const item = res.data.content;
          item.number = item.code;
          const row = this.tableData.content.find((el) => {
            return el.materialId == item.materialId;
          });
          if (row !== undefined) {
            const repetition = row.volumeDtoList.find((volItem) => {
              return (
                volItem.materialId == item.materialId &&
                volItem.code == item.code
              );
            });
            if (repetition !== undefined) {
              this.$message({
                message: "该物料已导入,请勿重复导入",
                type: "warning",
              });
              return;
            } else {
              row.volumeDtoList.push(item);
              this.volumeDtoListAll.content.push(item);
              let number = 0;
              row.volumeDtoList.forEach((volItem) => {
                number += Number(volItem.weight);
              });
              row.number = number;
              row.volumeNumber = row.volumeDtoList.length;
            }
          } else {
            const _item = {
              amount: 0,
              arriveDate: item.arriveDate,
              code: null,
              materialId: item.materialId,
              materialName: item.materialName,
              materialCode: item.materialCode,
              weight: "",
              warehouseId: item.warehouseId,
              locationId: item.locationId,
              locationName: item.locationName,
              number: item.weight,
              price: item.finalPrice || 0,
              remark: item.remark,
              saleOrderCode: item.saleOrderCode,
              saleOrderId: item.saleOrderId,
              size: item.size,
              size2: item.size2,
              unit: item.unit,
              unit2: item.unit2,
              workCode: item.workCode,
              workId: item.workId,
              taxPrice: 0,
              taxAmount: 0,
              batchNo: item.batchNo ? item.batchNo : "",
              batchNo2: item.batchNo2 ? item.batchNo2 : "",
              batchNo3: item.batchNo3 ? item.batchNo3 : "",
              volumeDtoList: [],
              volumeDtoDelList: [],
              volumeNumber: 0,
            };
            this.$refs["formUpper"].headFormData.contactId = item.contactId;
            this.$refs["formUpper"].headFormData.warehouseId = item.warehouseId;
            _item.volumeDtoList.push(item);
            _item.volumeNumber = _item.volumeDtoList.length;
            const _item2 = this.tableMergeParams(_item);
            this.tableData.content.push(_item2);
            this.volumeDtoListAll.content.push(item);
          }
        } else {
          this.$message("未查询到该物料编码!");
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

::v-deep .el-tabs {
  margin: 0 !important;
}
</style>
