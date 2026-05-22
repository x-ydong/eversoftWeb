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
          :moduleName="'CHECK_VOUCHER'"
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
        ref="formMiddler"
        :configuration="add.configurationMiddle"
        :tableData="tableData"
        @tableBtnClick="tableBtnClick"
        @row_change="handleTableRowChange"
        @queryTableData="getTableData"
        :hide-page="true"
        :showIndex="true"
        :tableHeight="800"
        :minHeight="550"
        @cell_click="tableCellClick"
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
      <!-- <el-divider></el-divider> -->
      <!-- <div style="height: 60px"></div> -->
    </div>
  </div>
</template>

<script>
import {
  inStorageBatchNo,
  inStorageBatchNo2,
  inStorageBatchNo3,
} from "@/api/warehouse/outStorage";
import * as CheckVoucherApi from "@/api/warehouse/checkVoucher";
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
import { accSub, accMul, accAdd } from "@/utils/math.js";
import ImportReceipt from "../components/importReceipt";
import TemplatePrint from "@/components/TemplatePrint";
import ColumnConfig from "@/components/ColumnConfig";
import Stamp from "@/components/Stamp";
import DialogSelect from "@/components/DialogSelect";
import { iframeLocation } from "@/utils/index.js";
import XLSX from "xlsx";
import FileSaver from "file-saver";

export default {
  name: "CheckVoucherReceipt",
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
      lockWarehouseId: "", //盘点仓库
      lockMaterialTypeId: "", //物料类别
      id: null,
      titleName: "",
      nowTime: null,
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
      pager: {
        current: 1,
        size: 10,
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
            status: ["EDIT"],
            btnLoading: false,
            btnPermissionSingle: "checkVoucher:edit",
          },
          {
            col: "warning",
            type: "audit",
            text: "审核",
            btnLoading: false,

            status: ["SAVED"],
            btnPermissionSingle: "checkVoucher:review",
          },
          {
            col: "warning",
            type: "unreview",
            btnLoading: false,
            text: "反审核",
            status: ["FINISHED", "REVIEWED"],
            btnPermissionSingle: "checkVoucher:unreview",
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
          {
            col: "warning",
            type: "export",
            text: "导出",
            status: ["EDIT", "SAVED", "REVIEWED"],
          },
          {
            col: "warning",
            type: "unlock",
            text: "锁定",
            status: ["EDIT", "SAVED", "REVIEWED"],
          },
          {
            col: "warning",
            type: "synchronization",
            btnLoading: false,
            text: "自动同步",
            status: ["EDIT", "SAVED", "REVIEWED"],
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
      emptyColumn: {
        visible: true,
      },
      addRowTableData: {},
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
      cellClickIndex: null,
      receiptLoading: false,
    };
  },
  watch: {
    state(val) {
      if (val == "EDIT") {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "盘点单编辑" })
        );
      } else {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "盘点单查看" })
        );
      }
    },
  },
  created() {
    // this.id = this.parentId;
    const { id = "", titleName, nowTime } = this.$route.query;
    this.id = id;
    this.titleName = titleName;
    if (!this.id) {
      this.nowTime = nowTime;
      setTimeout(() => {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "盘点单编辑" })
        );
      }, 0);
    } else {
      // 初始化数据
      this.initFormTableData();
    }
    this.hanleLayoutData_add();
    bus.$on("dialogBusEmit", this.dialogBusEmit);
    //物料选择
    bus.$on("reception", this.reception);
    bus.$on("refresh", this.layoutRefresh);
    this.add.buttonList = buttonDataPermission(
      this.add.buttonList,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    // 关闭bus时间监听，防止事件多次注册，回调异常
    bus.$off("reception");
    bus.$off("refresh");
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
      if (row.busEmitName === "batchNo2") {
        this.tableData.content[this.cellClickIndex].batchNo2 = row.label;
      }
      if (row.busEmitName === "batchNo3") {
        this.tableData.content[this.cellClickIndex].batchNo3 = row.label;
      }
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      const params = this.commonMergeParams() || {};
      // if (params == null) {
      //   return;
      // }
      console.log(params, "执行");
      let inStorageStyle = this.titleName;
      params.inStorageStyle = inStorageStyle;
      CheckVoucherApi.checkVoucherSaveOrUpdate(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            if (this.id) {
              let params = Object.assign({}, { id: this.id }, pager);
              CheckVoucherApi.checkVoucherGetById(params)
                .then((res) => {
                  if (res.success) {
                    //造明细分页数据
                    this.tableData.content = [];
                    this.delList = [];
                    this.tableData.totalElements = res.data.totalElements;
                    res.data.content.checkVoucherDetailsList.forEach((item) => {
                      this.tableMergeParams(item);
                      this.tableData.content.push(item);
                    });
                  }
                })
                .catch(() => {});
            }
            //弹窗提示操作成功
            this.showMessage("提示", "保存成功！", "success");
          }
        })
        .catch(() => {});
    },
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        let params = Object.assign({}, { id: this.id }, this.pager);
        CheckVoucherApi.checkVoucherGetById(params)
          .then((res) => {
            if (res.success) {
              this.lockWarehouseId = res.data.content.warehouseId;
              this.lockMaterialTypeId = res.data.content.materialTypeId;
              if (res.data.content.isLock === false) {
                this.hanleLayoutData_add(false);
                getSelectData(this.add.configurationUpper);
                // 根据单据状态重新渲染
                this.add.buttonList[this._findTypeIndex("unlock")].text =
                  "锁定";
              } else {
                this.hanleLayoutData_add(true);
                getSelectData(this.add.configurationUpper);
                // 根据单据状态重新渲染
                this.add.buttonList[this._findTypeIndex("unlock")].text =
                  "解锁";
              }
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["formLower"].copyFromData(fromData);
              // 数据表格回显
              this.tableData.content = [];
              this.delList = [];
              this.tableData.totalElements = res.data.totalElements;
              fromData.checkVoucherDetailsList.forEach((item) => {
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
      CheckVoucherApi.checkVoucherSaveOrUpdate(params)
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
        case "importMaterial":
          // 打开导入物料窗口
          const formUpperData = this.$refs["formUpper"].returnFormData();
          if (!formUpperData.warehouseId) {
            this.showMessage("警告", "请先选择盘点仓库", "warning");
            break;
          }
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
        case "unlock":
          this.unlockview();
          break;
        case "synchronization":
          this.synchronizationview(val);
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
        case "export":
          if (!this.id) {
            this.$message.warning("请先保存数据");
            return false;
          }
          if (this.tableData.content.length === 0) {
            this.$message.warning("表格数据为空");
            return false;
          }
          this.exportXls("formMiddler", "盘点单");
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
          if (item.price == null) {
            this.showMessage("警告", "请填写完所有单价", "warning");
            detailValid = false;
            return;
          }
          if (!item.number) {
            this.showMessage("警告", "未填写数量", "warning");
            detailValid = false;
            return;
          }
          if (item.voucherNumber == null) {
            this.showMessage("警告", "未填写账面数量", "warning");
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
        params["checkVoucherDetailsList"] = this.tableData.content;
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
     * 打开物料窗口
     */
    showImportMaterial() {
      //拿对应的dialog数据
      const formUpperData = this.$refs["formUpper"].returnFormData();
      this.layerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: {
            warehouseId: formUpperData.warehouseId
              ? formUpperData.warehouseId
              : null,
          },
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
    async reception(selectedList) {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      let enableLocation = true;
      this.add.configurationUpper.forEach((item, index, arr) => {
        if (item.fieldName == "warehouseId") {
          item.dataSource.forEach((item_2) => {
            if (item_2.value == formUpperData.warehouseId) {
              enableLocation = item_2.enableLocation;
            }
          });
        }
      });
      if (selectedList.length > 0) {
        let params = {
          warehouseId: formUpperData.warehouseId,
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
        //如果仓库启用库位就不查了
        if (1 === 1) {
          console.log(selectedList, 222222222222);
          const result = await CheckVoucherApi.selectPrice({
            time: formUpperData.checkDate,
            materialId: selectedList.map((m) => m.id),
          });
          //enableLocation逻辑有问题，没有查询账面数量，所以这里把if改为始终为true
          //去批量查询选中所有物料的库存数量(默认选中仓库没有库位，使用物料ID+仓库ID查询，不传入库位ID查询)
          CheckVoucherApi.batchQueryStockNumber(params)
            .then((res) => {
              if (res.success) {
                if (res.data.content.length > 0) {
                  const materialsStockNumberList = res.data.content;
                  selectedList.forEach((item_1) => {
                    materialsStockNumberList.forEach((item_2) => {
                      if (item_1.materialId == item_2.materialId) {
                        item_1.voucherNumber = item_2.number;
                      }
                    });
                  });
                }
                try {
                  selectedList.forEach((item) => {
                    let taxFialFina = [];
                    if (result.content) {
                      taxFialFina = result.content.filter(
                        (f) => f.id == item.id
                      );
                    }
                    const _item = {
                      taxFinalPrice: taxFialFina.length
                        ? taxFialFina[0].taxFinalPrice
                        : "",
                      finalPrice: taxFialFina.length
                        ? taxFialFina[0].finalPrice
                        : "",
                      amount: 0,
                      materialId: item.materialId,
                      materialCode: item.code,
                      materialName: item.name,
                      number: 0,
                      voucherNumber: item.voucherNumber,
                      balanceNumber: 0,
                      price: 0,
                      totalAmount: 0,
                      balanceAmount: 0,
                      pid: "",
                      remark: "",
                      size: item.size,
                      unit: item.unit,
                      price: item.price,
                      voucherNumber: item.voucherNumber,
                    };
                    const _item2 = this.tableMergeParams(_item);
                    this.tableData.content.push(_item2);
                  });
                } catch (error) {
                  console.log(error);
                }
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
              voucherNumber: 0,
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
    hanleLayoutData_add(lock) {
      //原始数据
      const formDataUpperConfig = findConfig("112");
      const tableDataConfig = findConfig("113");
      const formDataLowerConfig = findConfig("119");
      formDataUpperConfig.layoutDetailsDtos.forEach((res) => {
        if (res.fieldName === "checkDate") {
          res.readonly = true;
        }
        if (res.fieldName === "warehouseId") {
          res.readonly = false;
          if (lock) {
            res.readonly = lock;
          }
        }
        if (res.fieldName === "materialTypeId") {
          res.readonly = false;
          if (lock) {
            res.readonly = lock;
          }
        }
      });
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
          formUpperDataCopy.checkDate = this.nowTime;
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
        title: "新增订单",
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
      CheckVoucherApi.checkVoucherReview(params)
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
            //解锁（改变islock的值）
            // const params = {
            //   warehouseId: this.lockWarehouseId,
            //   materialTypeId: this.lockMaterialTypeId,
            // };
            // this.initFormTableData();
            // if (params) {
            //   CheckVoucherApi.unlock(params)
            //     .then((res) => {
            //       if (res.success) {
            //         //弹窗提示操作成功
            //         this.showMessage("提示", "解锁成功", "success");
            //         this.hanleLayoutData_add(false);
            //         getSelectData(this.add.configurationUpper);
            //         // 根据单据状态重新渲染
            //         this.add.buttonList[this._findTypeIndex('unlock')].text = "锁定";
            //       }
            //     })
            //     .catch(() => {});
            // }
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
      CheckVoucherApi.checkVoucherUnreview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.stateLoading(val, false);

              this.id = res.data.content.id;
            }
            // 初始化数据
            this.stateLoading(val, false);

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
        case "number": // 判断是盘点数量
          this.chooseMethod(row, fieldName, index, tableData);
          break;
        case "voucherNumber": // 判断是账面数量
          this.chooseMethod(row, fieldName, index, tableData);
          break;
        case "price": // 判断是单价
          this.chooseMethod(row, fieldName, index, tableData);
          break;
        case "locationId": // 判断是出库库位
          this.setStockNumber(row, fieldName, index, tableData);
          break;
      }
    },
    //设置库存数量
    setStockNumber(row, fieldName, index, tableData) {
      //调取接口，根据仓库和库位和物料ID查询库存数量并且赋值
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const warehouseId = formUpperData.warehouseId;
      if (typeof warehouseId == "undefined" || !warehouseId) {
        this.showMessage("提示", "请您先选择仓库", "warning");
        row.locationId = undefined;
        return;
      }
      const params = {
        outWarehouseId: formUpperData.warehouseId,
        materialId: row.materialId,
        locationId: row.locationId,
      };
      if (row.materialId != "") {
        CheckVoucherApi.queryStockNumberByLocationId(params)
          .then((res) => {
            if (res.success) {
              // 设置库存
              row.voucherNumber = res.data.stockNumber;
            }
          })
          .catch(() => {});
      }
    },
    chooseMethod(row, fieldName, index, tableData) {
      // if (row.number == 0 && row.voucherNumber == 0) {
      //   return
      // }
      // if (row.number != 0 && row.voucherNumber != 0) {
      //   this.computeBalanceNumber(row, fieldName, index, tableData)
      //   return
      // }
      // if (row.price == 0 || row.balanceNumber == 0) {
      //   return
      // }
      // if (row.price != 0 && voucherNumber != 0) {
      //   this.computeBalanceAmount(row, fieldName, index, tableData)
      //   return
      // }
      this.computeBalanceNumber(row, fieldName, index, tableData);
    },
    // 通过账面数量和盘点数量计算盈亏数量
    computeBalanceNumber(row, fieldName, index, tableData) {
      row.balanceNumber = accSub(row.number, row.voucherNumber);
      this.computeBalanceAmount(row, fieldName, index, tableData);
    },
    // 通过盈亏数量和单价计算盈亏金额
    computeBalanceAmount(row, fieldName, index, tableData) {
      row.balanceNumber = accSub(row.number, row.voucherNumber);
      row.balanceAmount = accMul(
        row.price,
        row.balanceNumber,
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
    tableCellClick(row, fieldName, index) {
      this.cellClickIndex = index;
      const materialId = this.tableData.content[index].materialId;

      if (fieldName === "batchNo") {
        inStorageBatchNo(materialId).then((res) => {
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
        inStorageBatchNo2(materialId).then((res) => {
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
        inStorageBatchNo3(materialId).then((res) => {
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
    //自动同步
    synchronizationview(val) {
      this.stateLoading(val, true);
      const params = {
        warehouseId: this.lockWarehouseId,
        materialTypeId: this.lockMaterialTypeId,
      };
      CheckVoucherApi.synchronization(params).then((res) => {
        if (res.success) {
          this.id = res.data.content.id;
          //造明细分页数据
          this.tableData.content = [];
          res.data.content.checkVoucherDetailsList.forEach((item) => {
            this.tableData.content.push(item);
          });
          const fromData = res.data.content;
          this.$refs["formUpper"].copyFromData(fromData);
          this.$refs["formLower"].copyFromData(fromData);
          this.showMessage("提示", "操作成功", "success");
          this.stateLoading(val, false);
        } else {
          this.stateLoading(val, false);
        }
      });
    },
    //锁定和解锁
    unlockview() {
      if (
        this.lockWarehouseId ||
        (this.lockWarehouseId && this.lockMaterialTypeId)
      ) {
        const params = {
          warehouseId: this.lockWarehouseId,
          materialTypeId: this.lockMaterialTypeId,
        };
        console.log("this.add.buttonList锁定和解锁", this.add.buttonList);
        if (
          this.add.buttonList[this._findTypeIndex("unlock")].text === "锁定"
        ) {
          CheckVoucherApi.locking(params).then((res) => {
            if (res.success) {
              //弹窗提示操作成功
              this.showMessage("提示", "锁定成功", "success");
              this.hanleLayoutData_add(true);
              getSelectData(this.add.configurationUpper);
              // 根据单据状态重新渲染
              this.add.buttonList[this._findTypeIndex("unlock")].text = "解锁";
            }
          });
        } else {
          this.initFormTableData();
          if (params) {
            CheckVoucherApi.unlock(params)
              .then((res) => {
                if (res.success) {
                  //弹窗提示操作成功
                  this.showMessage("提示", "解锁成功", "success");
                  this.hanleLayoutData_add(false);
                  getSelectData(this.add.configurationUpper);
                  // 根据单据状态重新渲染
                  this.add.buttonList[this._findTypeIndex("unlock")].text =
                    "锁定";
                }
              })
              .catch(() => {});
          }
        }
      } else {
        this.showMessage("提示", "盘点仓库和物料类别都为必填项", "warning");
      }
    },
    //上部调出/调入仓库下拉框选择
    formSelectChange(val, item) {
      const params = { id: val };
      switch (item.fieldName) {
        case "warehouseId": // 判断是仓库
          this.queryLocationList(params);
          this.lockWarehouseId = val;
          break;
        case "materialTypeId": // 判断是仓库
          this.lockMaterialTypeId = val;
          break;
      }
      if (
        this.lockWarehouseId ||
        (this.lockWarehouseId && this.lockMaterialTypeId)
      ) {
        this.$confirm("是否锁定?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            for (
              let i = 0;
              i <
              this.$refs["formUpper"].$children[0].$children[0].$children
                .length;
              i++
            ) {
              if (
                this.$refs["formUpper"].$children[0].$children[0].$children[i]
                  .$children[0].$children[1].value == val
              ) {
                this.$refs["formUpper"].$children[0].$children[0].$children[
                  i
                ].$children[0].$children[1].blur();
              }
            }
            const params = {
              warehouseId: this.lockWarehouseId,
              materialTypeId: this.lockMaterialTypeId,
            };
            if (
              this.add.buttonList[this._findTypeIndex("unlock")].text === "锁定"
            ) {
              CheckVoucherApi.locking(params).then((res) => {
                if (res.success) {
                  //弹窗提示操作成功
                  this.showMessage("提示", "锁定成功", "success");
                  this.hanleLayoutData_add(true);
                  getSelectData(this.add.configurationUpper);
                  // 根据单据状态重新渲染
                  this.add.buttonList[this._findTypeIndex("unlock")].text =
                    "解锁";
                }
              });
            }
          })
          .catch(() => {
            for (
              let i = 0;
              i <
              this.$refs["formUpper"].$children[0].$children[0].$children
                .length;
              i++
            ) {
              if (
                this.$refs["formUpper"].$children[0].$children[0].$children[i]
                  .$children[0].$children[1].value == val
              ) {
                this.$refs["formUpper"].$children[0].$children[0].$children[
                  i
                ].$children[0].$children[1].blur();
              }
            }
          });
      }
    },
    //调用方法查出所有库位
    queryLocationList(params) {
      CheckVoucherApi.queryLocationListByWarehouseId(params)
        .then((res) => {
          if (res.success) {
            this.add.configurationMiddle.forEach((element) => {
              if (element.fieldName == "locationId") {
                element.dataSource = res.data.content;
                element.dataSourceCopy = res.data.content;
                //清除表单物料数据
                this.tableData.content.forEach((item) => {
                  this.delList.push(item.id);
                });
                this.tableData.content = [];
                // this.tableData.content.forEach((item) => {
                //   item.locationId = ""
                // })
              }
            });
          }
        })
        .catch(() => {});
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
        JSON.stringify(printDataObj.checkVoucherDetailsList)
      );
      delete printDataObj.checkVoucherDetailsList;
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
    /**
     *exportXls导出excel
     */
    exportXls(refName, excelName) {
      //excelName --设置导出的excel名称
      //report-table --对应的要导出的el-table的ref名称
      try {
        const $e = this.$refs[refName].$el;
        // 如果表格加了fixed属性，则导出的文件会生产两份一样的数据，所以可在这里判断一下
        let $table = $e.querySelector(".el-table__fixed");
        if (!$table) {
          $table = $e;
        }
        // 为了返回单元格原始字符串，设置{ raw: true }
        const wb = XLSX.utils.table_to_book($table, { raw: true });
        const wbout = XLSX.write(wb, {
          bookType: "xlsx",
          bookSST: true,
          type: "array",
        });
        FileSaver.saveAs(
          new Blob([wbout], { type: "application/octet-stream" }),
          excelName + ".xlsx"
        );
      } catch (e) {
        if (typeof console !== "undefined") console.error(e);
      }
    },
    // 查询权限按钮索引
    _findTypeIndex(type) {
      return this.add.buttonList.findIndex((item) => item.type === type);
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
