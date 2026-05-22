<template>
  <div class="app-container" v-loading="receiptLoading">
    <div class="add">
      <div class="buttons">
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
        <template-print
          v-if="(state == 'REVIEWED' || 'SAVED') && id"
          :print-template="printTemplate"
          :module-name="'QC'"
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
        @inputChange="inputChange"
        class="qcContent_form"
      />
      <!-- 下部 -->
      <AdvancedForm
        ref="formMiddle"
        :configuration="add.configurationMiddle"
        :table-data="tableData"
        :hide-page="true"
        :table-height="550"
        :min-height="450"
        @tableBtnClick="tableBtnClick"
        @row_change="handleTableRowChange"
        @selection_table_change="formMiddleSelectChange"
        @cell_click="tableCellClick"
        @tableVisibleChange="handleVisibleChange"
        @row_focus="rowFocus"
      />
      <!-- <el-divider /> -->
      <!-- <div style="height: 50px" /> -->
    </div>
  </div>
</template>

<script>
import * as qualityApi from "@/api/qc/quality/index.js";
import AdvancedForm from "@/components/AdvancedForm";
import ImportReceipt from "./importReceipt";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import { qcclock } from "@/api/qc/quality/index.js";
import {
  findConfig,
  numberToUpper,
  getSelectData,
  formatDatetime,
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
import { mapGetters } from "vuex";
export default {
  name: "QualityReceipt",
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
      state: "EDIT",
      titleName: "",
      multiple: true,
      currentIndex: null,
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
            status: ["SAVED"]
          },
          {
            col: "primary",
            type: "save",
            text: "保存",
            status: ["EDIT"],
            btnLoading: false,
          },
          {
            col: "warning",
            type: "audit",
            btnLoading: false,
            text: "审核",
            status: ["SAVED"],
          },
          {
            col: "warning",
            type: "unreview",
            text: "反审核",
            btnLoading: false,
            status: ["REVIEWED"],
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
          },
          {
            col: "warning",
            type: "finish",
            text: "完成",
            btnLoading: false,
            status: ["REVIEWED"],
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
      delList: [],
      tableInputField: {},
      resourceType: "其他",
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
      receiptLoading: false
    };
  },
  computed: {
    // 使用对象展开运算符将getters混入computed对象中
    ...mapGetters(["user"]),
  },
  watch:{
    state(val){
      if(val == 'EDIT'){
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `${this.titleName}质检编辑` })
        );
      }else{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `${this.titleName}质检查看` })
        );
      }
    }
  },
  created() {
    setTimeout(()=>{
      this.id = this.$route.query.id 
      this.titleName = this.$route.query.titleName
      
      if(this.id){
        this.receiptLoading = true
        this.$store.dispatch('tagsView/updateVisitedView', Object.assign({},this.$route, {title:`${this.titleName}质检查看`}))
      }else{
        this.$store.dispatch('tagsView/updateVisitedView', Object.assign({},this.$route, {title:`${this.titleName}质检编辑`}))
      }
      this.hanleLayoutData_add();
    },0)

    // 物料选择
    bus.$on("reception", this.reception);
    // 单据选择
    bus.$on("selectReceiptData", this.selectReceipt);
    bus.$on("refresh", this.layoutRefresh);
    bus.$on("selectWorkData", this.selectWorkData);
    this.add.buttonList = _warehousePermission(this.add.buttonList);
  },
  destroyed() {
    // 关闭bus时间监听，防止事件多次注册，回调异常
    bus.$off("reception");
    bus.$off("selectReceiptData");
    bus.$off("refresh");
    bus.$off("selectWorkData");
  },
  mounted() {
    this.queryDataNum();
  },
  methods: {
    rowFocus(row, fieldName, index, table) {
      if (fieldName === "volumeNumber") {
        // return
        this.$layer.iframe({
          content: {
            content: OutRollPaperAdd, // 传递的组件对象
            parent: this, // 当前的vue对象
            data: { postData: row }, // props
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
      console.log(row, fieldName, index, table);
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
    },
    queryDataNum() {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const params = {
        current: 1,
        size: 100,
        type: this.titleName,
      };
      qualityApi.queryTask(params).then((res) => {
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
      const _row = this.tableData.content.filter((item) => item.id == row.id);
      this.$set(_row[0], "volumeDtoDelList", volumeDtoDelList || []);
      this.$set(_row[0], "volumeDtoList", volumeDtoList);
      this.$set(_row[0], "volumeNumber", volumeDtoList.length);
    },
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        qualityApi
          .queryTableOne(this.id)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);

              // 数据表格回显
              this.tableData.content = res.data.content.qualityDetailsDtoList;
              this.delList = [];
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
        if (
          item["inputType"] != "select" &&
          item["inputType"] != "multi-select" &&
          item["inputType"] != "operate"
        ) {
          item["inputType"] = "text";
        }
      });
    },
    /**
     *按钮列表click事件
     */
    stateLoading(type, state = true) {
      this.receiptLoading = state
    },
    handleClickSave(val) {
      this.stateLoading(val);
      const params = this.commonMergeParams();
      if (params === null) {
        this.stateLoading(val, false);
        return;
      }
      qualityApi
        .save(params)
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
        .catch((e) => {
          console.log(e);
          this.stateLoading(val, false);
        });
    },
    /**
     *按钮click事件
     */
    handleBtnClick(val) {
      switch (val) {
        case "importReceipt":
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
        case "finish":
          this.handleFinish(val);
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
      // 表格数据校验
      if (this.tableData.content.length == 0) {
        this.showMessage("警告", "未导入单据", "warning");
      }
      if (validUpper && this.tableData.content.length > 0) {
        return true;
      }
      this.$message.warning("请输入必填项");
      return false;
    },
    commonMergeParams() {
      if (this.commonValid()) {
        const formUpperData = this.$refs["formUpper"].returnFormData();
        const params = Object.assign({}, formUpperData, this.extendParams);
        params["qualityDetailsDtoList"] = this.tableData.content;
        params["type"] = this.titleName;
        params["id"] = this.id;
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
     * 打开导入单据窗口
     */
    showImportReceipt() {
      const formUpperData = this.$refs["formUpper"].returnFormData();
      // 拿对应的dialog数据
      this.layerId = this.$layer.iframe({
        content: {
          content: ImportReceipt,
          parent: this,
          data: {
            type: this.titleName,
            layerId: this.layerId,
          },
        },
        title: "导入单据",
        area: ["1100px", "650px"],
        shade: false,
        shadeClose: false,
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    selectReceipt(selectReceiptData) {
      // 处理数据
      this.selectReception(selectReceiptData);
    },
    // 单据导入选择确定
    selectReception(selectedList) {
      const item = this.tableMergeParams(selectedList[0]);
      if (this.titleName == "来料") {
        if (!item.standardId) {
          item.standard = null;
          item.standardId = null;
        }
        this.tableData.content = [
          {
            projectId: null,
            standardId: null,
            methodId: null,
            number: null,
            passNumber: null,
            passRate: null,
            remark: null,
          },
        ];

        this.$layer.close(this.layerId);
        const headerForm = this.$refs["formUpper"].headFormData;
        headerForm.workCode = item.workCode;
        headerForm.contactName = item.contactName || null;
        headerForm.contactId = item.contactId || null;
        headerForm.contactType = item.contactType || null;
        headerForm.resourceCode = item.resourceCode || null;
        headerForm.resourceNumber = item.resourceNumber || null;
        headerForm.size = item.size || null;
        headerForm.materialName = item.materialName || null;
        headerForm.resourceDate = item.resourceDate || null;
        headerForm.qualityStyle = item.qualityStyle || null;
        headerForm.workId = item.workId || null;
        headerForm.resourceId = item.resourceId;
        headerForm.resourceDetailsId = item.resourceDetailsId;

        this.$set(headerForm, "taskId", item.id);
        this.$set(headerForm, "materialId", item.materialId);
      } else {
        this.tableData.content = [
          {
            projectId: null,
            standardId: null,
            methodId: null,
            number: null,
            passNumber: null,
            passRate: null,
            remark: null,
          },
        ];
        const headerForm = this.$refs["formUpper"].headFormData;
        headerForm.contactName = item.contactName || null;
        headerForm.contactId = item.contactId || null;
        headerForm.contactType = item.contactType || null;
        headerForm.workCode = item.workCode;
        headerForm.workId = item.workId;
        headerForm.partName = item.partName;
        headerForm.partId = item.partId;
        headerForm.materialName = item.materialName;
        headerForm.processName = item.processName;
        headerForm.processId = item.processId;
        headerForm.resourceNumber = item.resourceNumber;
        headerForm.resourceDate = item.resourceDate;
        headerForm.qualityStyle = item.qualityStyle || null;
        headerForm.materialName = item.materialName || null;
        headerForm.materialName = item.materialName || null;
        headerForm.resourceId = item.resourceId;
        headerForm.resourceDetailsId = item.resourceDetailsId;
        this.$set(headerForm, "taskId", selectedList[0].id);
        this.$set(headerForm, "materialId", item.materialId);
        this.$set(headerForm, "materialName", item.materialName);
      }
    },
    /**
     * 新增订单-自定义布局数据处理
     */
    async hanleLayoutData_add() {
      var formDataUpperConfig = "";
      var tableDataConfig = "";
      switch (this.titleName) {
        case "来料":
          formDataUpperConfig = findConfig("1094");
          tableDataConfig = findConfig("1100");
          break;
        case "制程":
          formDataUpperConfig = findConfig("1095");
          tableDataConfig = findConfig("1100");
          break;
      }
      // 构造编辑列数组
      this.configurationArr = [formDataUpperConfig, tableDataConfig];
      const tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      
      tableDataConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      const formDataUpperConfigCopy = JSON.parse(
        JSON.stringify(formDataUpperConfig)
      );
      // 备份布局配置
      this.add.configurationUpperBak = JSON.parse(
        JSON.stringify(formDataUpperConfigCopy.layoutDetailsDtos)
      );
      this.add.configurationMiddleBak = JSON.parse(
        JSON.stringify(tableDataConfigCopy.layoutDetailsDtos)
      );
      tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos;
      this.initTableInputParams(this.add.configurationMiddle);
      await getSelectData(this.add.configurationUpper);
      await getSelectData(this.add.configurationMiddle);
      if (!this.id) {
        setTimeout(() => {
          const formUpperData = this.$refs["formUpper"].returnFormData();
          const formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
          const peopleLayout =  this.add.configurationUpper.find(item=>item.fieldName == 'peopleId')
          if(peopleLayout){
            if(peopleLayout.dataSourceCopy){
              //判断当前登录用户在下拉数据里 再复赋值
              if(peopleLayout.dataSourceCopy.find(el=>el.key == this.user.id)){
                formUpperDataCopy.peopleId = [this.user.id];
              }
            }
          }
          this.$refs["formUpper"].copyFromData(formUpperDataCopy);
        }, 300);
      }else{
        // 初始化数据
        this.initFormTableData();
      }
      
    },
    // 初始化表单数据防止跳焦
    initTableInputParams(configuration) {
      configuration.forEach((item) => {
        if (item["inputType"] != "operate" && item["inputType"] != "text") {
          this.tableInputField[item.fieldName] = null;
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
      qualityApi
        .review(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            // 初始化数据
            this.initFormTableData();
            // 弹窗提示操作成功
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
      qualityApi
        .unReview(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);

            // 初始化数据
            this.initFormTableData();
            // 弹窗提示操作成功
            this.$message.success("反审核成功！");
          }else{
            this.stateLoading(val, false);
          }
        })
        .catch(() => {
          this.stateLoading(val, false);
        });
    },
    // 完成
    handleFinish(val) {
      this.stateLoading(val);
      const params = { id: this.id };
      qualityApi
        .finish(params)
        .then((res) => {
          if (res.success) {
            if (!this.id) {
              this.id = res.data.content.id;
            }
            this.stateLoading(val, false);
            // 初始化数据
            this.initFormTableData();
            // 弹窗提示操作成功
            this.$message.success("完成成功！");
          }else{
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
      if (fieldName == "number" || fieldName == "passNumber") {
        if (Number(row.passNumber) > Number(row.number)) {
          this.$set(row, "passNumber", row.number);
        }
        const num = (Number(row.passNumber) / Number(row.number)) * 100;
        if (num == 100) {
          this.$set(row, "passRate", num || null);
        } else {
          this.$set(row, "passRate", num.toFixed(this.numberDecimal) || null);
        }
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
      this.tableData.content = this.tableData.content.filter((item, i) => {
        return i !== index;
      });
    },
    // 上部调出/调入仓库下拉框选择
    formSelectChange(val, item) {
      console.log(val, "//");
      if (item.fieldName == "qcPlanId") {
        if (val) {
          this.qcclocks(val);
        }
      }
    },
    async qcclocks(a) {
      const res = await qcclock(a);
      if (res.success) {
        this.tableData.content = [];
        res.data.content.slaves.forEach((item) => {
          this.$set(item, "methodId", item.methodIds);
          this.$set(item, "projectId", item.projectIds);
          this.$set(item, "standardId", item.standardIds);
          const item2 = this.tableMergeParams(item);
          this.tableData.content.push(item2);
        });
      }
    },
    formMiddleSelectChange(val, item) {},
    /**
     * 打印数据
     */
    printParams() {
      this.printTemplate.main = [];
      this.printTemplate.details = [];
      // ------------打印数据start
      const printDataObj = JSON.parse(JSON.stringify(this.originalPrintData));
      this.printTemplate.details = JSON.parse(
        JSON.stringify(printDataObj.qualityDetailsDtoList)
      );
      // 插入人民币大写
      printDataObj.amountUppercase = this.totalAmountUppercase;
      console.log(printDataObj, "printDataObj");
      this.printTemplate.main.push(printDataObj);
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
      if (fieldName === "workCode") {
      }
    },
    selectWorkData(selectData, index) {
      this.tableData.content[index].workCode = selectData.code;
      this.tableData.content[index].workId = selectData.id;
      console.log(this.tableData.content[index]);
    },
    inputChange(val, item) {
      if (item.fieldName == "sentNumber") {
        this.$nextTick(() => {
          const num = localStorage.getItem("numberDecimal");
          const headerForm = this.$refs["formUpper"].headFormData;
          console.log(val, "修改完毕");
          if (num > -1) {
            val = val.replace("。", ".");
            val = val.replace(/[^\d.]/g, ""); // 先把非数字的都替换掉(空)，除了数字和.
            val = val.replace(/^\./g, ""); // 必须保证第一个为数字而不是.
            val = val.replace(/\.{3,}/g, ""); // 保证只有出现一个.而没有多个.
            val = val
              .replace(".", "$#$") // 保证.只出现一次，而不能出现两次以上
              .replace(/\./g, "")
              .replace("$#$", ".");
            if (parseFloat(val).toString() == "NaN") {
              headerForm.sentNumber = "";
              return false; // 非数字
            } else {
              if (val.indexOf(".") > -1) {
                if (val.substr(val.indexOf(".") + 1).length > Number(num)) {
                  val = val.substr(0, val.indexOf(".") + 1 + Number(num));
                }
              }
            }

            headerForm.sentNumber = val;
          }
        });
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.qcContent_form{
  ::v-deep.el-form{
    .el-row .el-form-item .el-form-item__content .el-select{
      .el-input{
        .el-input__inner{
          height: 32px !important;
        }
      }
    }
  }
}
.vl-notify-content {
  position: relative;
}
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
