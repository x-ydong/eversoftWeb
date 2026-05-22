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
        <template-print
          v-if="state == 'REVIEWED' || (state == 'SAVED' && id)"
          :moduleName="'TRANS_VOUCHER'"
          :printTemplate="printTemplate"
        ></template-print>
      </div>
      <stamp v-if="state == 'DELETED'"></stamp>
      <!-- 上部 -->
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

      <AdvancedForm
        ref="formMiddle"
        :configuration="add.configurationMiddle"
        :tableData="tableData"
        @tableBtnClick="tableBtnClick"
        @row_change="handleTableRowChange"
        @cell_click="tableCellClick"
        :hidePage="true"
        :tableHeight="550"
        :minHeight="500"
      />
      <el-divider></el-divider>
      <!-- 下部 -->
      <AdvancedForm
        ref="formLower"
        :formName="'formLower'"
        :configuration="add.configurationLower"
        :deliveryButtonData="add.buttonData"
        :deliveryButtonShow="add.buttonShow"
      />
      <!-- <div style="height: 60px"></div> -->
    </div>
  </div>
</template>

<script>
import * as TransVoucherApi from "@/api/warehouse/transVoucher";
import AdvancedForm from "@/components/AdvancedForm";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import {
  findConfig,
  numberToUpper,
  getSelectData,
} from "@/utils/configuration.js";
import { buttonDataPermission } from "@/utils/permission";
import Material from "@/components/material";
import bus from "@/utils/bus";
import { accAdd } from "@/utils/math.js";
import ImportReceipt from "../components/importReceipt";
import TemplatePrint from "@/components/TemplatePrint";
import ColumnConfig from "@/components/ColumnConfig";
import Stamp from "@/components/Stamp";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import TransImportReceipt from "./TransImportReceipt";
import inLocationName from "./inLocationName";
import Loaction from "@/components/Loaction";
import DialogSelect from "@/components/DialogSelect";

export default {
  name: "TransVoucherReceipt",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Material,
    ImportReceipt,
    TemplatePrint,
    Stamp,
  },
  props: {},
  data() {
    return {
      state: "EDIT",
      id: null,
      titleName: "",
      nowTime: null,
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
            col: "",
            type: "edit",
            text: "编辑",
            btnLoading: false,
            status: ["SAVED"],
          },
          // {
          //   col: "primary",
          //   type: "importReceipt",
          //   text: "导入单据",
          //   status: ["SAVED"],
          // },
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
            btnPermissionSingle: "transVoucher:edit",
          },
          {
            col: "warning",
            type: "audit",
            text: "审核",
            btnLoading: false,

            status: ["SAVED"],
            btnPermissionSingle: "transVoucher:review",
          },
          {
            col: "warning",
            type: "unreview",
            text: "反审核",
            btnLoading: false,

            status: ["FINISHED", "REVIEWED"],
            btnPermissionSingle: "transVoucher:unreview",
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
      emptyColumn: {
        visible: true,
      },
      tableData: {
        content: [],
      },
      addRowTableData: {},
      delList: [],
      tableInputField: {},
      outLocationList: [],
      inLocationList: [],
      originalPrintData: {}, // 审核后打印数据
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
      },
      configurationArr: [],
      cellClickIndex: "",
      cellClickFieldName: "",
      receiptLoading: false,
    };
  },
  watch: {
    state(val) {
      if (val == "EDIT") {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "调拨单编辑" })
        );
      } else {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "调拨单查看" })
        );
      }
    },
  },
  created() {
    const { id, titleName, nowTime } = this.$route.query;
    this.id = id;
    this.titleName = titleName;
    if (!this.id) {
      this.nowTime = nowTime;
      this.$store.dispatch(
        "tagsView/updateVisitedView",
        Object.assign({}, this.$route, { title: "新增调拨单" })
      );
    } else {
      this.$store.dispatch(
        "tagsView/updateVisitedView",
        Object.assign({}, this.$route, { title: "编辑调拨单" })
      );
      // 初始化数据
      this.initFormTableData();
    }
    this.hanleLayoutData_add();
    //物料选择
    bus.$on("reception", this.reception);
    bus.$on("refresh", this.layoutRefresh);
    bus.$on("selectReceipt", this.selectReceipt);
    bus.$on("loactionDialog", this.loactionDialog);
    bus.$on("dialogBusEmit", this.dialogBusEmit);
    this.add.buttonList = buttonDataPermission(
      this.add.buttonList,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    // 关闭bus时间监听，防止事件多次注册，回调异常
    bus.$off("reception");
    bus.$off("refresh");
    bus.$off("loactionDialog");
    bus.$off("selectReceipt");
    bus.$off("dialogBusEmit");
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
  mounted() {
    getSelectData(this.add.configurationUpper);
    getSelectData(this.add.configurationMiddle);
  },
  methods: {
    // 接收批次号
    dialogBusEmit(row) {
      if (row.busEmitName === "batchNo") {
        this.tableData.content[this.cellClickIndex].batchNo = row.label;
      }
    },
    loactionDialog(row) {
      if (this.cellClickFieldName === "outLocationName") {
        this.tableData.content[Number(this.cellClickIndex)].outLocationId =
          row.key;
        this.tableData.content[Number(this.cellClickIndex)].outLocationName =
          row.label;
      }
      if (this.cellClickFieldName === "inLocationName") {
        this.tableData.content[Number(this.cellClickIndex)].inLocationId =
          row.key;
        this.tableData.content[Number(this.cellClickIndex)].inLocationName =
          row.label;
      }
    },

    tableCellClick(row, fieldName, index) {
      this.cellClickIndex = index;
      this.cellClickFieldName = fieldName;
      const materialId = this.tableData.content[index].materialId;
      const batchNo = this.tableData.content[index].batchNo;
      const formUpperData = this.$refs["formUpper"].returnFormData();

      if (fieldName === "batchNo") {
        TransVoucherApi.inStorageBatchNo({ materialId }).then((res) => {
          this.$layer.iframe({
            content: {
              content: DialogSelect, // 传递的组件对象
              parent: this, // 当前的vue对象
              data: {
                inportTableData: res.data.content,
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

      if (fieldName == "outLocationName") {
        this.$layer.iframe({
          content: {
            content: Loaction,
            parent: this,
            data: {
              warehouseOutOrIn: "out",
              materialId,
              batchNo,
              warehouseId: formUpperData.outWarehouseId,
            },
          },
          area: ["500px", "400px"],
          title: "调出库位",
          shade: true,
          shadeClose: false,
          offset: iframeLocation(500, 400),
          maxmin: true, // 开启最大化最小化
          minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
          resize: true, // 允许拉伸
          cancel: () => {},
        });
      }

      if (fieldName == "inLocationName") {
        this.$layer.iframe({
          content: {
            content: inLocationName,
            parent: this,
            data: {
              tableData: this.inLocationNames,
              inLocationNamesCopy: this.inLocationNamesCopy,
            },
          },
          area: ["500px", "400px"],
          title: "调入库位",
          shade: true,
          shadeClose: false,
          offset: iframeLocation(500, 400),
          maxmin: true, // 开启最大化最小化
          minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
          resize: true, // 允许拉伸
          cancel: () => {},
        });
      }
    },
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        let params = { id: this.id };
        TransVoucherApi.transVoucherGetById(params)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              fromData.transVoucherDetailsList.forEach((item) => {
                this.tableMergeParams(item);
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
            //还原只读类型
            if (item["readonly"] != item2["readonly"]) {
              item["readonly"] = item2["readonly"];
            }
            //还原数据显示类型
            if (item["inputType"] != item2["inputType"]) {
              item["inputType"] = item2["inputType"];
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
        if (item["inputType"] != "select" && item["inputType"] != "operate") {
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
      if (params == null) {
        this.stateLoading(val, false);

        return;
      }
      let inStorageStyle = this.titleName;
      params.inStorageStyle = inStorageStyle;
      TransVoucherApi.transVoucherSaveOrUpdate(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            // 初始化数据
            this.initFormTableData();
            //弹窗提示操作成功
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
        case "importReceipt":
          this.showImportReceipt();
          break;
        case "importMaterial":
          const formUpperData = this.$refs["formUpper"].returnFormData();
          if (!formUpperData.outWarehouseId) {
            this.showMessage("警告", "请先选调出点仓库", "warning");
            break;
          }
          // 打开导入物料窗口
          this.showImportMaterial();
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
          if (!item.number) {
            this.showMessage("警告", "未填写调拨数量", "warning");
            detailValid = false;
            return;
          }
          if (item.number > item.stockNumber || item.number < 0) {
            this.showMessage(
              "警告",
              "库存数量不足，数量应小于等于库存数量",
              "warning"
            );
            detailValid = false;
            return;
          }
          // if (!item.inLocationId) {
          //   this.showMessage("警告", "未选择调入库位", "warning")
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
        let params = Object.assign(
          {},
          formUpperData,
          formLowerData,
          this.extendParams
        );
        params["transVoucherDetailsList"] = this.tableData.content;
        params["inStorageStyle"] = this.titleName;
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
     * 打开导入单据
     */
    showImportReceipt() {
      this.layerId = this.$layer.iframe({
        content: {
          content: TransImportReceipt,
          parent: this,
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
    }, // 接收导入单据
    selectReceipt(selectedList) {
      console.log(selectedList, "selectedList");
      if (selectedList.length > 0) {
        this.tableData.content.forEach((item_2, index, arr) => {
          selectedList.forEach((item, index, arr) => {
            if (item.id == item_2.id) {
              selectedList.splice(index, 1);
            }
          });
        });
        selectedList.forEach((item) => {
          const _item = {
            materialName: item.materialName,
            materialSize: item.materialSize,
            materialCode: item.materialCode,
            materialId: item.materialId,
            unit: item.materialUnit,
            stockNumber: item.number,
            batchNo: item.batchNo,
            batchNo2: item.batchNo2,
            batchNo3: item.batchNo3,
            // outLocationId: item.locationId,
            // outLocationName: item.locationName,
            inLocationId: item.locationId,
            inLocationName: item.locationName,
            pid: "",
          };
          const _item2 = this.tableMergeParams(_item);
          this.tableData.content.push(_item2);
        });
      }
      this.$layer.close(this.layerId);
    },
    /**
     * 打开物料窗口
     */
    showImportMaterial() {
      //拿对应的dialog数据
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
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
      });
    },
    // 物料选择确定
    reception(selectedList) {
      console.log(selectedList, 123456);
      const formUpperData = this.$refs["formUpper"].returnFormData();
      let enableLocation = true;
      this.add.configurationUpper.forEach((item, index, arr) => {
        if (item.fieldName == "outWarehouseId") {
          item.dataSource.forEach((item_2) => {
            if (item_2.value == formUpperData.outWarehouseId) {
              enableLocation = item_2.enableLocation;
            }
          });
        }
      });

      if (selectedList.length > 0) {
        let params = {
          warehouseId: formUpperData.outWarehouseId,
          materialIdList: [],
        };
        selectedList.forEach((item) => {
          params.materialIdList.push(item.materialId);
        });

        this.tableData.content.forEach((item_2, index, arr) => {
          selectedList.forEach((item, index, arr) => {
            if (item.materialId == item_2.materialId) {
              selectedList.splice(index, 1);
            }
          });
        });
        //如果仓库启用库位就不查了!enableLocation
        if (true) {
          //去批量查询选中所有物料的库存数量(默认选中仓库没有库位，使用物料ID+仓库ID查询，不传入库位ID查询)
          TransVoucherApi.batchQueryStockNumber(params)
            .then((res) => {
              if (res.success) {
                if (res.data.content.length > 0) {
                  const materialsStockNumberList = res.data.content;
                  selectedList.forEach((item_1) => {
                    materialsStockNumberList.forEach((item_2) => {
                      if (item_1.materialId == item_2.materialId) {
                        item_1.stockNumber = item_2.number;
                      }
                    });
                  });
                }
                selectedList.forEach((item) => {
                  const _item = {
                    amount: 0,
                    materialId: item.materialId,
                    materialCode: item.code,
                    materialName: item.name,
                    number: 0,
                    stockNumber: item.allStock,
                    balanceNumber: 0,
                    price: 0,
                    totalAmount: 0,
                    balanceAmount: 0,
                    pid: "",
                    remark: "",
                    size: item.size,
                    unit: item.unit,
                  };
                  const _item2 = this.tableMergeParams(_item);
                  this.tableData.content.push(_item2);
                });
              }
            })
            .catch(() => {});
        } else {
          selectedList.forEach((item) => {
            const _item = {
              amount: 0,
              materialId: item.materialId,
              materialCode: item.code,
              materialName: item.name,
              number: 0,
              stockNumber: item.allStock,
              balanceNumber: 0,
              price: 0,
              totalAmount: 0,
              balanceAmount: 0,
              pid: "",
              remark: "",
              size: item.size,
              unit: item.unit,
            };
            const _item2 = this.tableMergeParams(_item);
            this.tableData.content.push(_item2);
          });
        }
      }
      this.$layer.close(this.layerId);
    },
    /**
     * 新增订单-自定义布局数据处理
     */
    hanleLayoutData_add() {
      //原始数据
      const formDataUpperConfig = findConfig("207");
      const tableDataConfig = findConfig("208");
      const formDataLowerConfig = findConfig("215");
      //构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig,
      ];
      let tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      //添加空列填充，必须放在操作列上面
      tableDataConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      //处理后数据(select数据+操作项添加)
      let formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      let formDataLowerConfigCopy = JSON.parse(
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
      this.add.configurationLower = formDataLowerConfig.layoutDetailsDtos;
      this.initTableInputParams(this.add.configurationMiddle);
      if (!this.id) {
        setTimeout(() => {
          const formUpperData = this.$refs["formUpper"].returnFormData();
          let formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
          formUpperDataCopy.transVoucherDate = this.nowTime;
          this.$refs["formUpper"].copyFromData(formUpperDataCopy);
        }, 300);
      }
    },
    //初始化表单数据防止跳焦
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
      console.log(val);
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
        title: "",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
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
      TransVoucherApi.transVoucherReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            // 初始化数据
            this.initFormTableData();
            //弹窗提示操作成功
            this.$message.success("审核成功！");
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
      TransVoucherApi.transVoucherUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.stateLoading(val, false);

              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            // 初始化数据
            this.initFormTableData();
            //弹窗提示操作成功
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
        case "outLocationId": // 判断是出库库位
          this.setStockNumber(row, fieldName, index, tableData);
          break;
      }
    },
    //上部调出/调入仓库下拉框选择
    formSelectChange(val, item) {
      const params = { id: val };
      switch (item.fieldName) {
        case "outWarehouseId": // 判断是出库库位
          this.queryOutLocationList(params);
          break;
        case "inWarehouseId": // 判断是入库库位
          //调用方法查出所有库位
          this.queryInLocationList(params);
          break;
      }
    },
    //调用方法查出所有出库库位
    queryOutLocationList(params) {
      TransVoucherApi.queryLocationListByWarehouseId(params)
        .then((res) => {
          if (res.success) {
            this.add.configurationMiddle.forEach((element) => {
              if (element.fieldName == "inLocationName") {
                element.dataSource = res.data.content;
                element.dataSourceCopy = res.data.content;
                //清除表单物料数据
                this.tableData.content.forEach((item) => {
                  this.delList.push(item.id);
                });
                this.tableData.content = [];
              }
            });
            console.log(
              this.add.configurationMiddle,
              "   this.add.configurationMiddle"
            );
          }
        })
        .catch(() => {});
    },
    //调用方法查出所有入库库位
    queryInLocationList(params) {
      TransVoucherApi.queryLocationListByWarehouseId(params)
        .then((res) => {
          if (res.success) {
            if (res.data.content.length > 0) {
              this.add.configurationMiddle.forEach((element) => {
                this.inLocationNames = res.data.content;
                this.inLocationNamesCopy = res.data.content;

                if (element.fieldName == "inLocationId") {
                  element.dataSource = res.data.content;
                  element.dataSourceCopy = res.data.content;
                  this.tableData.content.forEach((item) => {
                    item.locationId = "";
                  });
                }
              });
            }
            // //弹窗提示操作成功
            // this.showMessage("提示", "查询入库库位成功", "success")
          }
        })
        .catch(() => {});
    },
    //设置库存数量
    setStockNumber(row, fieldName, index, tableData) {
      //调取接口，根据仓库和库位和物料ID查询库存数量并且赋值
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const outWarehouseId = formUpperData.outWarehouseId;
      if (typeof outWarehouseId == "undefined") {
        this.showMessage("提示", "请您先选择调出仓库", "warning");
        row.outLocationId = undefined;
        return;
      }
      const params = {
        outWarehouseId: formUpperData.outWarehouseId,
        materialId: row.materialId,
        outLocationId: row.outLocationId,
      };
      if (row.materialId != "") {
        TransVoucherApi.queryStockNumberByLocationId(params)
          .then((res) => {
            if (res.success) {
              // 设置库存
              row.stockNumber = res.data.stockNumber;
            }
          })
          .catch(() => {});
      }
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
    /**
     * 打印数据
     */
    printParams() {
      this.printTemplate.main = [];
      this.printTemplate.details = [];
      //------------打印数据start
      let printDataObj = JSON.parse(JSON.stringify(this.originalPrintData));
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.transVoucherDetailsList)
      );
      delete printDataObj.transVoucherDetailsList;
      //插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase;
      this.printTemplate.main.push(printDataObj);
      //-----------------------------打印数据end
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
