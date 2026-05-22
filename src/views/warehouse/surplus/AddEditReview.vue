<template>
  <div
    class="app-container"
    v-loading="receiptLoading"
    >
    <div class="add">
      <Stamp v-if="state == 'DELETED'"></Stamp>
      <!-- 头部 -->
      <AdvancedForm
        :configuration="configurationArrCopy.upConfig"
        :deliveryButtonShow="false"
        ref="formUpper"
      />

      <!-- 明细 surplusOutDtoList-->
      <AdvancedForm
        :configuration="configurationArrCopy.centerConfig1"
        :deliveryButtonShow="false"
        :hide-page="true"
        ref="center1"
        :form-name="'center1'"
        :minHeight="200"
        :table-data="surplusOutDtoList"
        @cell_click="cellClick"
        @tableBtnClick="tableBtnClick1"
        @row_change="rowChange"
      />
      <div>
        <template v-for="(item, index) in buttonList1">
          <el-button
            style="margin-top: 5px"
            :key="index"
            :type="item.col"
            size="mini"
            v-if="item.status.includes(state)"
            @click="handleBtnClick1(item.type)"
            >{{ item.text }}</el-button
          >
        </template>
      </div>

      <!-- 明细 surplusInDtoList-->
      <AdvancedForm
        :minHeight="200"
        :configuration="configurationArrCopy.centerConfig2"
        :deliveryButtonShow="false"
        :hide-page="true"
        ref="center2"
        :form-name="'center2'"
        :table-data="surplusInDtoList"
        @cell_click="cellClick"
        @tableBtnClick="tableBtnClick2"
        @row_change="rowChange"
      />
      <div>
        <template v-for="(item, index) in buttonList2">
          <el-button
            style="margin-top: 5px"
            :key="index"
            :type="item.col"
            size="mini"
            v-if="item.status.includes(state)"
            @click="handleBtnClick2(item.type)"
            >{{ item.text }}</el-button
          >
        </template>
      </div>

      <!-- 尾部 -->
      <AdvancedForm
        :configuration="configurationArrCopy.downConfig"
        :deliveryButtonShow="false"
        ref="formDown"
        :form-name="'formDown'"
      />
      <div class="buttons">
        <template v-for="(item, index) in buttonList">
          <el-button
            style="margin-top: 5px"
            :key="index"
            :loading="item.btnLoading"
            :type="item.col"
            size="mini"
            v-if="item.status.includes(state)"
            @click="buttonsClick(item.type)"
            >{{ item.text }}</el-button
          >
        </template>
      </div>

    </div>
  </div>
</template>

<script>
import surplus from "@/api/warehouse/surplus";
import ImportReceipt from "@/views/warehouse/components/importReceipt";
import ColumnConfig from "@/components/ColumnConfig";
import Material from "@/components/material";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import AdvancedForm from "@/components/AdvancedForm";
import Stamp from "@/components/Stamp";
import bus from "@/utils/bus";
import {
  defaultWindowSize,
  iframeLocation,
  getNowTime,
} from "@/utils/index.js";
import Loaction from "@/components/Loaction";
import { accMul, accDevide } from "@/utils/math";
export default {
  name: "surplusForm",
  props: {
    layerid: {
      type: String,
      default: "",
    },
  },
  components: {
    AdvancedForm,
    Stamp,
  },
  data() {
    return {
      id: null,
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 120,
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
      buttonList1: [
        {
          col: "primary",
          type: "importReceipt",
          text: "导入单据",
          status: ["EDIT"],
        },
        {
          col: "",
          type: "importOrder",
          text: "导入物料",
          status: ["EDIT"],
        },
      ],
      buttonList2: [
        {
          col: "",
          type: "importOrder",
          text: "导入物料",
          status: ["EDIT"],
        },
      ],

      buttonList: [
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
        },
        {
          col: "",
          type: "audit",
          text: "审核",
          btnLoading: false,
          status: ["SAVED"],
        },
        {
          col: "",
          type: "unreview",
          text: "反审核",
          btnLoading: false,
          status: ["FINISHED", "REVIEWED"],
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
      state: "EDIT",
      configurationArr: [],
      configurationArrCopy: {
        upConfig: [],
        centerConfig1: [],
        centerConfig2: [],
        downConfig: [],

        upConfigBack: [],
        centerConfig1Back: [],
        centerConfig2Back: [],
        downConfigBack: [],
      },
      from: {},
      surplusInDtoList: {
        content: [],
      },
      surplusOutDtoList: {
        content: [],
      },
      activeMaterial: "", // UP 上半部分表格 DOWN 下帮部分表格
      cellClickIndex: 0,

      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
      receiptLoading: false
    };
  },
  mounted() {
    this.hanleLayoutData_add();

    // 物料选择
    bus.$on("reception", this.reception);
    bus.$on("refresh", this.layoutRefresh);
    bus.$on("selectReceiptData", this.selectReception);
    bus.$on("loactionDialog", this.loactionDialog);
    const { id } = this.$route.query;
    this.id = id;

    // 初始化数据
    this.initFormTableData();

    if (!this.id) {
      this.$store.dispatch('tagsView/updateVisitedView', Object.assign({},this.$route, {title: '新增节余料'}))
      this.$nextTick(() => {
        let returnFormData = this.$refs["formUpper"].returnFormData();
        this.$set(returnFormData, "billingDate", getNowTime("YYYY-MM-DD"));
        this.$refs["formUpper"].copyFromData(returnFormData);
        // this.initComponentEdit();
        // // 表格数据操作回显操作处理,禁止删除操作列
        // if (
        //   this.configurationArrCopy.centerConfig1Back.length <
        //   this.configurationArrCopy.centerConfig1.length
        // ) {
        //   this.configurationArrCopy.centerConfig1.splice(
        //     this.configurationArrCopy.centerConfig1.length - 1,
        //     1
        //   );
        // }
        // if (
        //   this.configurationArrCopy.centerConfig2Back.length <
        //   this.configurationArrCopy.centerConfig2.length
        // ) {
        //   this.configurationArrCopy.centerConfig2.splice(
        //     this.configurationArrCopy.centerConfig2.length - 1,
        //     1
        //   );
        // }
      });
    } else {
      this.$store.dispatch('tagsView/updateVisitedView', Object.assign({},this.$route, {title: '查看节余料'}))
    }
  },
  destroyed() {
    // 关闭bus时间监听，防止事件多次注册，回调异常
    bus.$off("reception");
    bus.$off("refresh");
    bus.$off("selectReceiptData");
    bus.$off("loactionDialog");
  },
  methods: {
    /**
     *按钮列表click事件
     */
    stateLoading(type, state = true) {
      this.receiptLoading = state
    },
    async initFormTableData() {
      if (this.id) {
        const res = await surplus.getDetail(this.id);
        if (res.success) {
          const fromData = res.data.content;
          this.state = fromData.state;
          this.from = fromData;
          this.surplusInDtoList.content = fromData.surplusInDtoList;
          this.surplusOutDtoList.content = fromData.surplusOutDtoList;
          this.$refs["formUpper"].copyFromData(fromData);
          this.$refs["formDown"].copyFromData(fromData);
          this.initComponentEdit();
          // 表格数据操作回显操作处理,禁止删除操作列
          if (
            this.configurationArrCopy.centerConfig1Back.length <
            this.configurationArrCopy.centerConfig1.length
          ) {
            this.configurationArrCopy.centerConfig1.splice(
              this.configurationArrCopy.centerConfig1.length - 1,
              1
            );
          }

          if (
            this.configurationArrCopy.centerConfig2Back.length <
            this.configurationArrCopy.centerConfig2.length
          ) {
            this.configurationArrCopy.centerConfig2.splice(
              this.configurationArrCopy.centerConfig2.length - 1,
              1
            );
          }
        }
      }
    },
    loactionDialog(val) {
      if (this.activeMaterial == "UP") {
        this.$set(
          this.surplusOutDtoList.content[this.cellClickIndex],
          "outStorageLocationName",
          val.label
        );

        this.$set(
          this.surplusOutDtoList.content[this.cellClickIndex],
          "outStorageLocation",
          val.key
        );
      }

      if (this.activeMaterial == "DOWN") {
        this.$set(
          this.surplusInDtoList.content[this.cellClickIndex],
          "inStorageLocationName",
          val.label
        );

        this.$set(
          this.surplusInDtoList.content[this.cellClickIndex],
          "inStorageLocation",
          val.key
        );
      }
    },

    tableBtnClick1(row, handleType) {
      // 删除
      if (handleType == "delete") {
        this.surplusOutDtoList.content.forEach((item, index, arr) => {
          if (item.materialId == row.materialId) {
            this.surplusOutDtoList.content.splice(index, 1);
          }
        });
        return;
      }
    },
    rowChange(row, fieldName, index, tableData) {
      if (fieldName === "materialNumber" || fieldName === "materialPrice") {
        row.materialAmount = accMul(
          row.materialNumber,
          row.materialPrice,
          this.amountDecimal
        );
      }
      if (fieldName === "materialAmount") {
        row.materialPrice = accDevide(
          row.materialAmount,
          row.materialNumber,
          this.priceDecimal
        );
      }
    },
    tableBtnClick2(row, handleType) {
      // 删除
      if (handleType == "delete") {
        this.surplusInDtoList.content.forEach((item, index, arr) => {
          if (item.materialId == row.materialId) {
            this.surplusInDtoList.content.splice(index, 1);
          }
        });
        return;
      }
    },

    cellClick(row, fieldName, index) {
      const res = this.$refs["formUpper"].returnFormData();
      this.cellClickIndex = index;
      if (fieldName === "outStorageLocation") {
        this.activeMaterial = "UP";
        const url = this.configurationArrCopy.centerConfig1.filter(
          (item) => item.fieldName === fieldName
        )[0];
        this.locationIframe(
          url.dataSource + "?id=" + res.outStorageId,
          "surplus"
        );
      }

      if (fieldName === "inStorageLocation") {
        this.activeMaterial = "DOWN";
        const url = this.configurationArrCopy.centerConfig2.filter(
          (item) => item.fieldName === fieldName
        )[0];
        this.locationIframe(
          url.dataSource + "?id=" + res.inStorageId,
          "surplus"
        );
      }
    },
    locationIframe(url, warehouseOutOrIn) {
      this.$layer.iframe({
        content: {
          content: Loaction,
          parent: this,
          data: {
            url,
            warehouseOutOrIn,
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
    },
    // 合并补全默认的表格表单对象key(防止只输入一个数字后自动跳焦)
    tableMergeParams(item) {
      return Object.assign({}, this.tableInputField, item);
    },
    selectReception(selectedList) {
      if (selectedList.length > 0) {
        this.surplusOutDtoList.content.forEach((item_2, index, arr) => {
          selectedList.forEach((item, index, arr) => {
            if (item.materialId == item_2.materialId) {
              selectedList.splice(index, 1);
            }
          });
        });
        selectedList.forEach((item) => {
          const _item = {
            materialId: item.materialId,
            materialCode: item.materialCode,
            materialName: item.materialName,
            materialSize: item.size,
            materialUnit: item.unit,
            workCode: item.workCode,
            materialNumber: item.remainingNumber,
            materialPrice: 0,
            materialAmount: 0,
          };
          const _item2 = this.tableMergeParams(_item);
          this.surplusOutDtoList.content.push(_item2);
        });
      }
      this.$layer.close(this.layerId);
    },
    buttonsClick(type) {
      switch (type) {
        case "edit":
          //编辑
          this.state = "EDIT";
          // 重置表单状态
          this.resetForm();
          // 释放操作按钮
          if (
              this.configurationArrCopy.centerConfig1Back.length ==
              this.configurationArrCopy.centerConfig1.length
            ) {
              this.configurationArrCopy.centerConfig1.push(this.tableOperate);
            }

            if (
              this.configurationArrCopy.centerConfig2Back.length ==
              this.configurationArrCopy.centerConfig2.length
            ) {
              this.configurationArrCopy.centerConfig2.push(this.tableOperate);
            }
          break;
        case "save":
          this.handleClickSave(type);
          break;
        case "audit":
          this.handleClickAudit(type);
          break;
        case "unreview":
          this.handleClickUnreview(type);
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
    async handleClickSave(val) {
      this.stateLoading(val);

      const params = this.commonMergeParams();
      if (params == null) {
        this.stateLoading(val, false);
        return;
      }
      params.surplusInDtoList = this.surplusInDtoList.content;
      params.surplusOutDtoList = this.surplusOutDtoList.content;

      const res = await surplus
        .save(params)
        .catch((err) => this.stateLoading(val, false));

      if (res.success) {
        if (!this.id) {
          this.id = res.data.content.id;
        }
        this.stateLoading(val, false);
        this.initFormTableData();
        this.$message.success("保存成功");
      } else {
        this.$message.warning("保存失败");
        this.stateLoading(val, false);
      }
    },
    async handleClickAudit(val) {
      this.stateLoading(val);
      const res = await surplus
        .review(this.from)
        .catch((err) => this.stateLoading(val, false));
      if (res.success) {
        this.stateLoading(val, false);
        this.id = res.data.content.id;
        this.initFormTableData();
        this.$message.success("审核成功！");
      } else {
        this.$message.warning("审核失败！");

        this.stateLoading(val, false);
      }
    },

    async handleClickUnreview(val) {
      this.stateLoading(val);
      const res = await surplus
        .unReview(this.from.id)
        .catch(() => this.stateLoading(val, false));

      if (res.success) {
        if (!this.id) {
          this.stateLoading(val, false);
          this.id = res.data.content.id;
          // 弹窗提示操作成功
          this.$message.success("反审核成功！");
        }
        this.initFormTableData();
      } else {
        this.$message.warning("反审核失败！");
      }
    },

    handleBtnClick1(type) {
      if (type === "importOrder") {
        this.activeMaterial = "UP";
        this.importMaterial();
      }

      if (type === "importReceipt") {
        // 打开导入单据窗口
        this.showImportReceipt();
      }
    },
    handleBtnClick2(type) {
      if (type === "importOrder") {
        this.activeMaterial = "DOWN";
        this.importMaterial();
      }
    },
    importMaterial() {
      this.layerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: {
            notExistsNames: "成品",
          },
        },
        area: ["1000px", "740px"],
        title: "导入物料",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1000, 740),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    }, // 设置类型为不可编辑(查看弹窗中)
    initComponentEdit() {
      this.updateComponentEditStatus(this.configurationArrCopy.upConfig);
      this.updateComponentEditStatus(this.configurationArrCopy.centerConfig1);
      this.updateComponentEditStatus(this.configurationArrCopy.centerConfig2);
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
    /**
     * 提交公共校验
     */
    commonValid() {
      const validUpper = this.$refs["formUpper"].validateFormData();
      if (
        validUpper &&
        this.surplusOutDtoList.content.length > 0 &&
        this.surplusInDtoList.content.length > 0
      ) {
        return true;
      }
      this.$message.warning("请输入必填项");
      return false;
    },

    commonMergeParams() {
      if (this.commonValid()) {
        const formUpperData = this.$refs["formUpper"].returnFormData();
        const params = Object.assign({}, this.from, formUpperData);
        return params;
      }
      return null;
    },
    /**
     * 打开导入单据窗口
     */
    showImportReceipt() {
      // 拿对应的dialog数据
      this.layerId = this.$layer.iframe({
        content: {
          content: ImportReceipt,
          parent: this,
          data: {
            storageStyle: "生产领料",
            storageType: "out",
            comeFrom: "surplus",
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
    // 接收物料
    reception(selectedList) {
      if (selectedList.length > 0) {
        if (this.activeMaterial == "DOWN") {
          // 导入物料
          this.surplusInDtoList.content.forEach((item_2, index, arr) => {
            selectedList.forEach((item, index, arr) => {
              if (item.id == item_2.materialId) {
                selectedList.splice(index, 1);
              }
            });
          });
          selectedList.forEach((item) => {
            let _item2 = {
              materialId: item.id,
              materialCode: item.code,
              materialName: item.name,
              materialSize: item.size,
              materialUnit: item.unit,
              materialNumber: 0,
              materialPrice: 0,
              materialAmount: 0,
            };
            this.surplusInDtoList.content.push(_item2);
          });
        }

        if (this.activeMaterial == "UP") {
          // 导入物料
          this.surplusOutDtoList.content.forEach((item_2, index, arr) => {
            selectedList.forEach((item, index, arr) => {
              if (item.id == item_2.materialId) {
                selectedList.splice(index, 1);
              }
            });
          });
          selectedList.forEach((item) => {
            let _item2 = {
              materialId: item.id,
              materialCode: item.code,
              materialName: item.name,
              materialSize: item.size,
              materialUnit: item.unit,
              materialNumber: 0,
              materialPrice: 0,
              materialAmount: 0,
            };
            this.surplusOutDtoList.content.push(_item2);
          });
        }
      }
    },
    hanleLayoutData_add() {
      const mockData1 = findConfig("1141");
      const mockData2 = findConfig("1142");
      const mockData3 = findConfig("1143");
      const mockData4 = findConfig("1144");

      // 编辑栏
      this.configurationArr = [mockData1, mockData2, mockData3, mockData4];

      let formDataUpConfigCopy = JSON.parse(JSON.stringify(mockData1));
      let formDataCenterConfigCopy1 = JSON.parse(JSON.stringify(mockData2));
      let formDataDownConfigCopy2 = JSON.parse(JSON.stringify(mockData3));
      let formDataDownConfigCopy = JSON.parse(JSON.stringify(mockData4));

      this.configurationArrCopy.upConfigBack = JSON.parse(
        JSON.stringify(formDataUpConfigCopy.layoutDetailsDtos)
      );

      this.configurationArrCopy.upConfig =
        formDataUpConfigCopy.layoutDetailsDtos;

      this.configurationArrCopy.centerConfig1Back = JSON.parse(
        JSON.stringify(formDataCenterConfigCopy1.layoutDetailsDtos)
      );

      this.configurationArrCopy.centerConfig2Back = JSON.parse(
        JSON.stringify(formDataDownConfigCopy2.layoutDetailsDtos)
      );

      formDataCenterConfigCopy1.layoutDetailsDtos.push(this.tableOperate);
      formDataDownConfigCopy2.layoutDetailsDtos.push(this.tableOperate);

      this.configurationArrCopy.centerConfig1 =
        formDataCenterConfigCopy1.layoutDetailsDtos;

      this.configurationArrCopy.centerConfig2 =
        formDataDownConfigCopy2.layoutDetailsDtos;

      this.configurationArrCopy.downConfig =
        formDataDownConfigCopy.layoutDetailsDtos;

      // 获取下拉数据
      getSelectData(this.configurationArrCopy.upConfig);
      // console.log(mockData1, mockData2, mockData3, mockData4);
    },

    resetForm() {
      this.resetComponentEdit();
    },
    // 重置组件编辑状态
    resetComponentEdit() {
      this.resetUpdateComponentEditStatus(
        this.configurationArrCopy.upConfig,
        this.configurationArrCopy.upConfigBack
      );
      this.resetUpdateComponentEditStatus(
        this.configurationArrCopy.centerConfig1,
        this.configurationArrCopy.centerConfig1Back
      );
      this.resetUpdateComponentEditStatus(
        this.configurationArrCopy.centerConfig2,
        this.configurationArrCopy.centerConfig2Back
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
    // 编辑栏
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
  },
};
</script>
<style lang="scss"  scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  /* // margin-bottom: 10px;
  // padding-bottom: 20px; */
  background-color: #e2e0e1;
  border-radius: 3px;
  /* // margin-top: 5px; */
  padding: 0 0 5px 12px;
  position: absolute;
  width: 100%;
  bottom: 0;
  left: 0;
}
</style>
