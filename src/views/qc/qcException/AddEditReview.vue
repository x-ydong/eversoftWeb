<template>
  <div class="app-container"  v-loading="receiptLoading">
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
        <TemplatePrint
          v-if="(state == 'REVIEWED' || 'SAVED') && id"
          :print-template="printTemplate"
          :module-name="'QC_EXCEPTION'"
        />
      </div>
      <div class="loca">
        <!-- 上部 -->
        <AdvancedForm
          ref="formUpper"
          :form-name="'formUpper'"
          :configuration="add.configurationUpper"
          :delivery-button-data="add.buttonData"
          :delivery-button-show="add.buttonShow"
          @chooseDialog="handleChooseDialog"
          @selectChange="formSelectChange"
        />
        <!-- 中部表格 -->
        <AdvancedForm
          ref="formMiddle"
          :configuration="add.configurationMiddle"
          :table-data="tableData"
          :hide-page="true"
          :table-height="250"
          :min-height="250"
          @tableBtnClick="tableBtnClick"
          @row_change="handleTableRowChange"
          @selection_table_change="formMiddleSelectChange"
          @cell_click="tableCellClick"
          @tableVisibleChange="handleVisibleChange"
          @row_focus="rowFocus"
        />
        <el-divider />
        <!-- tabs -->
        <div v-if="(activeName == '0' || activeName == '1') && state == 'EDIT'" class="btns">
          <el-button
            icon="el-icon-plus"
            @click="addTable"
          />
        </div>
        <div v-if="activeName == '2' && state == 'EDIT'" class="btns">
          <el-tooltip
            class="item"
            effect="dark"
            content="上传"
            placement="top"
          >
            <el-button
              type="primary"
              size="mini"
              class="tab_btn btn_copy"
              :disabled="state !== 'SAVED' && id"
              style="font-size: 16px"
              @click="tailFormFlag = true"
              ><i class="el-icon-upload"
            /></el-button>
          </el-tooltip>
        </div>
        <el-tabs v-model="activeName" type="border-card">
          <el-tab-pane label="异常分析" name="0">
            <AdvancedForm
              ref="fenxiTable"
              :configuration="add.fenxiTableConfig"
              :table-data="abnormalAnalyseDtoList"
              :hide-page="true"
              :table-height="550"
              :min-height="400"
              @tableBtnClick="fenxiTableClick"
              @row_change="handleTableRowChange"
              @selection_table_change="formMiddleSelectChange"
              @cell_click="tableCellClick"
              @tableVisibleChange="handleVisibleChange"
              @row_focus="rowFocus"
            />
          </el-tab-pane>
          <el-tab-pane label="异常处理" name="1">
            <AdvancedForm
              ref="chuliTable"
              :configuration="add.chuliTableConfig"
              :table-data="abnormalHandlingDtoList"
              :hide-page="true"
              :table-height="550"
              :min-height="400"
              @tableBtnClick="chulitableBtnClick"
              @row_change="handleTableRowChange"
              @selection_table_change="formMiddleSelectChange"
              @cell_click="tableCellClick"
              @tableVisibleChange="handleVisibleChange"
              @row_focus="rowFocus"
            />
          </el-tab-pane>
          <el-tab-pane label="预防措施" name="2">
            <AdvancedForm
              ref="yufangForm"
              :form-name="'yufangForm'"
              :configuration="add.yufangFormConfig"
              :delivery-button-data="add.buttonData"
              :delivery-button-show="add.buttonShow"
              @chooseDialog="handleChooseDialog"
              @selectChange="formSelectChange"
            />
          </el-tab-pane>
          <el-tab-pane label="异常执行追踪" name="3">
            <AdvancedForm
              ref="zhuizongForm"
              :form-name="'zhuizongForm'"
              :configuration="add.zhuizongFormConfig"
              :delivery-button-data="add.buttonData"
              :delivery-button-show="add.buttonShow"
              @chooseDialog="handleChooseDialog"
              @selectChange="formSelectChange"
            />
          </el-tab-pane>
        </el-tabs>
      </div>
      <uploadFrom
        :id="id"
        :tail-form-flag.sync="tailFormFlag"
        :receipts="formDataCopy"
      />
    </div>
  </div>
</template>

<script>
import AccessoryUpload from "@/components/AccessoryUpload";
import * as qcExceptionApi from "@/api/qc/qcException.js";
import AdvancedForm from "@/components/AdvancedForm";
import ImportReceipt from "./importReceipt";
import uploadFrom from "./components/uploadFrom";
import ChooseClientSupplier from "@/components/ChooseClientSupplier";
import { qcclock } from "@/api/qc/quality/index.js";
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
export default {
  name: "QcexceptionReceipt",
  components: {
    AdvancedForm,
    ChooseClientSupplier,
    Material,
    ImportReceipt,
    TemplatePrint,
    Stamp,
    OutRollPaperAdd,
    uploadFrom,
  },
  data() {
    return {
      id: '',
      state: "EDIT",
      titleName: '',
      multiple: true,
      currentIndex: null,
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
            icon: "el-icon-folder-opened",
            handleType: "file",
            text: "附件",
            status: ["SAVED"],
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
        configurationUpper: [],
        configurationMiddle: [],
        fenxiTableConfig: [],
        chuliTableConfig: [],
        yufangFormConfig: [],
        zhuizongFormConfig: [],
        fenxiTableConfigBak: [],
        chuliTableConfigBak: [],
        yufangFormConfigBak: [],
        zhuizongFormConfigBak: [],
        buttonShow: false,
      },
      tableData: {
        content: [],
      },
      // 异常处理
      abnormalHandlingDtoList: {
        content: [],
      },
      // 异常分析
      abnormalAnalyseDtoList: {
        content: [],
      },
      // 预防措施
      abnormalPreventDtoList: {
        content: [],
      },
      // 异常执行追踪
      abnormalTraceDtoList: {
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
      activeName: "0",
      tailFormFlag: false,
      formDataCopy: {},
      receiptLoading: false
    };
  },
  watch:{
    state(val){
      if(val == 'EDIT'){
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `${this.titleName}质量异常编辑` })
        );
      }else{
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: `${this.titleName}质量异常查看` })
        );
      }
    }
  },
  created() {
    setTimeout(()=>{
      this.id = this.$route.query.id 
      this.titleName = this.$route.query.titleName
      if(this.id){
        this.$store.dispatch('tagsView/updateVisitedView', Object.assign({},this.$route, {title:`${this.titleName}质量异常查看`}))
      }else{
        this.$store.dispatch('tagsView/updateVisitedView', Object.assign({},this.$route, {title:`${this.titleName}质量异常编辑`}))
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
        size: 10,
        type: this.titleName,
        result: "不合格",
        customerId: formUpperData.contactId || "",
      };
      if (this.titleName == "客诉") {
        delete params.type;
        delete params.result;
        qcExceptionApi.orderQuery(params).then((res) => {
          if (res.success) {
            const text = `导入单据(${
              res.data.totalElements ? res.data.totalElements : 0
            })`;
            this.add.buttonList[0].text = text;
          }
        });
      } else {
        qcExceptionApi.getImportList(params).then((res) => {
          if (res.success) {
            const text = `导入单据(${
              res.data.totalElements ? res.data.totalElements : 0
            })`;
            this.add.buttonList[0].text = text;
          }
        });
      }
    },
    // 查询初始化数据
    initFormTableData() {
      if (this.id) {
        qcExceptionApi
          .getDeatail(this.id)
          .then((res) => {
            if (res.success) {
              this.formDataCopy = res.data.content;
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.$refs["yufangForm"].copyFromData(
                fromData.abnormalPreventDtoList[0]
              );
              this.$refs["zhuizongForm"].copyFromData(
                fromData.abnormalTraceDtoList[0]
              );

              // 数据表格回显
              this.tableData.content = fromData.qualityAbnormalDetailsDtoList;
              this.abnormalHandlingDtoList.content =
                fromData.abnormalHandlingDtoList;
              this.abnormalAnalyseDtoList.content =
                fromData.abnormalAnalyseDtoList;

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
        this.add.fenxiTableConfig,
        this.add.fenxiTableConfigBak
      );
      this.resetUpdateComponentEditStatus(
        this.add.chuliTableConfig,
        this.add.chuliTableConfigBak
      );
      this.resetUpdateComponentEditStatus(
        this.add.yufangFormConfig,
        this.add.yufangFormConfigBak
      );
      this.resetUpdateComponentEditStatus(
        this.add.zhuizongFormConfig,
        this.add.zhuizongFormConfigBak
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
      this.updateComponentEditStatus(this.add.fenxiTableConfig);
      this.updateComponentEditStatus(this.add.chuliTableConfig);
      this.updateComponentEditStatus(this.add.yufangFormConfig);
      this.updateComponentEditStatus(this.add.zhuizongFormConfig);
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
      if (this.tableData.content.length > 0) {
        this.tableData.content.forEach((item) => {
          item.qualityDetailsId = item.id || null;
        });
      }
      this.stateLoading(val);
      const params = this.commonMergeParams();
      if (params === null) {
        this.stateLoading(val, false);
        return;
      }
      qcExceptionApi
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
        const yufangForm = this.$refs["yufangForm"].returnFormData();
        const zhuizongForm = this.$refs["zhuizongForm"].returnFormData();
        const params = Object.assign({}, formUpperData, this.extendParams);
        params["qualityAbnormalDetailsDtoList"] = this.tableData.content;
        params["abnormalHandlingDtoList"] =
          this.abnormalHandlingDtoList.content;
        params["abnormalAnalyseDtoList"] = this.abnormalAnalyseDtoList.content;
        params["abnormalPreventDtoList"] = [yufangForm];
        params["abnormalTraceDtoList"] = [zhuizongForm];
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
            customerId: formUpperData.contactId || null,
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
      console.log("selectedList", selectedList);
      this.tableData.content = [];
      if (this.titleName !== "客诉") {
        selectedList[0].qualityDetailsDtoList.forEach((el) => {
          const _item = {
            passRate: el.passRate,
            message: el.remark,
            passNumber: el.passNumber,
            number: el.number,
            standardId: el.standardId,
            projectId: el.projectId,
            methodId: el.methodId,
          };
          const item2 = this.tableMergeParams(_item);
          this.tableData.content.push(item2);
        });
        const headerForm = this.$refs["formUpper"].headFormData;
        headerForm.workCode = selectedList[0].workCode;
        headerForm.workId = selectedList[0].workId;
        headerForm.contactName = selectedList[0].contactName || null;
        headerForm.resourceCode = selectedList[0].workCode || null;
        headerForm.resourceNumber = selectedList[0].resourceNumber || null;
        headerForm.size = selectedList[0].size || null;
        headerForm.materialName = selectedList[0].materialName || null;
        headerForm.resourceDate = selectedList[0].resourceDate || null;
        headerForm.partId = selectedList[0].partId || null;
        headerForm.partName = selectedList[0].partName || null;
        headerForm.materialId = selectedList[0].materialId || null;
        headerForm.peopleId = selectedList[0].peopleId || null;
        headerForm.qualityDate = selectedList[0].reviewTime || null;
        headerForm.processName = selectedList[0].processName || null;
        headerForm.processId = selectedList[0].processId || null;
      } else {
        const _item = {
          require: "",
          message: selectedList[0].remark,
          batchNo: selectedList[0].batchNo,
          number: selectedList[0].number,
          complaintDate: "",
          remark: "",
        };
        const item2 = this.tableMergeParams(_item);
        this.tableData.content.push(item2);
        const headerForm = this.$refs["formUpper"].headFormData;
        headerForm.resourceCode = selectedList[0].code;
        headerForm.contactId = selectedList[0].contactId;
        headerForm.workCode = selectedList[0].workCode || null;
        headerForm.resourceCode = selectedList[0].resourceCode || null;
        headerForm.materialName = selectedList[0].materialName || null;
        this.$set(headerForm, "materialId", selectedList[0].materialId);
      }
    },
    /**
     * 新增订单-自定义布局数据处理
     */
    async hanleLayoutData_add() {
      //  1117 异常分析
      //  1118 异常处理
      //  1119 异常预防
      //  1120 异常追踪
      var fenxiTableConfig = findConfig("1117");
      var chuliTableConfig = findConfig("1118");
      var yufangFormConfig = findConfig("1119");
      var zhuizongFormConfig = findConfig("1120");
      var formDataUpperConfig = "";
      var tableDataConfig = "";
      switch (this.titleName) {
        case "来料":
          formDataUpperConfig = findConfig("1112");
          tableDataConfig = findConfig("1114");
          break;
        case "制程":
          formDataUpperConfig = findConfig("1113");
          tableDataConfig = findConfig("1114");
          break;
        case "客诉":
          formDataUpperConfig = findConfig("1115");
          tableDataConfig = findConfig("1116");
          break;
      }
      // 构造编辑列数组
      this.configurationArr = [
        formDataUpperConfig,
        tableDataConfig,
        fenxiTableConfig,
        chuliTableConfig,
        yufangFormConfig,
        zhuizongFormConfig,
      ];
      const tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      tableDataConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      // 处理后数据(select数据+操作项添加)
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
      /* tab四个布局 */
      const fenxiTableConfigCopy = JSON.parse(JSON.stringify(fenxiTableConfig));
      fenxiTableConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      const chuliTableConfigCopy = JSON.parse(JSON.stringify(chuliTableConfig));
      chuliTableConfig.layoutDetailsDtos.push(this.emptyColumn);
      const yufangFormConfigCopy = JSON.parse(JSON.stringify(yufangFormConfig));
      const zhuizongFormConfigCopy = JSON.parse(
        JSON.stringify(zhuizongFormConfig)
      );

      this.add.fenxiTableConfigBak = JSON.parse(
        JSON.stringify(fenxiTableConfigCopy.layoutDetailsDtos)
      );
      this.add.chuliTableConfigBak = JSON.parse(
        JSON.stringify(chuliTableConfigCopy.layoutDetailsDtos)
      );
      this.add.yufangFormConfigBak = JSON.parse(
        JSON.stringify(yufangFormConfigCopy.layoutDetailsDtos)
      );
      this.add.zhuizongFormConfigBak = JSON.parse(
        JSON.stringify(zhuizongFormConfigCopy.layoutDetailsDtos)
      );
      fenxiTableConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      chuliTableConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      this.add.fenxiTableConfig = fenxiTableConfigCopy.layoutDetailsDtos;
      this.add.chuliTableConfig = chuliTableConfigCopy.layoutDetailsDtos;
      this.add.yufangFormConfig = yufangFormConfigCopy.layoutDetailsDtos;
      this.add.zhuizongFormConfig = zhuizongFormConfigCopy.layoutDetailsDtos;
      this.initTableInputParams(this.add.fenxiTableConfig);
      this.initTableInputParams(this.add.chuliTableConfig);
      await getSelectData(this.add.fenxiTableConfig);
      await getSelectData(this.add.chuliTableConfig);
      await getSelectData(this.add.yufangFormConfig);
      await getSelectData(this.add.zhuizongFormConfig);
      /* 结束 */

      tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos;
      this.initTableInputParams(this.add.configurationMiddle);
      await getSelectData(this.add.configurationUpper);
      await getSelectData(this.add.configurationMiddle);
      if (!this.id) {
        setTimeout(() => {
          const formUpperData = this.$refs["formUpper"].returnFormData();
          formUpperData.type = this.titleName;
          const formUpperDataCopy = JSON.parse(JSON.stringify(formUpperData));
          this.$refs["formUpper"].copyFromData(formUpperDataCopy);
        }, 300);
      }else{
        this.initFormTableData()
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
        return;
      }
      qcExceptionApi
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
      qcExceptionApi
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
      qcExceptionApi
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
        this.$set(row, "passRate", num || null);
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
      if (handleType == "file") {
        if (row.id) {
          this.$layer.iframe({
            content: {
              content: AccessoryUpload,
              parent: this,
              data: {
                orderId: row.pid,
                resourceDetailsId: row.id,
                orderState: row.state,
                moduleType: "qcexception",
              },
            },
            area: defaultWindowSize(),
            title: "附件管理",
            shade: true,
            shadeClose: false,
            offset: iframeLocation(),
            maxmin: false,
            resize: true,
            end: () => {},
          });
        } else {
          this.$message.warning("请先保存");
        }
      }
    },
    // 异常分析操作列点击
    fenxiTableClick(row, handleType, index) {
      if (handleType == "delete") {
        const copy = [...this.abnormalAnalyseDtoList.content];
        copy.splice(index, 1);
        this.abnormalAnalyseDtoList.content = [...copy];
      }
    },
    // 异常处理操作列点击
    chulitableBtnClick(row, handleType, index) {
      if (handleType == "delete") {
        const copy = [...this.abnormalHandlingDtoList.content];
        copy.splice(index, 1);
        this.abnormalHandlingDtoList.content = [...copy];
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
      if (item.fieldName == "qcPlanId") {
        if (val) {
          this.qcclocks(val);
        }
      } else if (item.fieldName == "contactId") {
        this.queryDataNum();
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
      try {
        this.printTemplate.main = [];
        this.printTemplate.details = [];
        // ------------打印数据start
        const printDataObj = JSON.parse(JSON.stringify(this.originalPrintData));
        this.printTemplate.details = JSON.parse(
          JSON.stringify(printDataObj.qualityAbnormalDetailsDtoList)
        );
        // 插入人民币大写
        printDataObj.amountUppercase = this.totalAmountUppercase;
        this.printTemplate.main.push(printDataObj);
      } catch (error) {
        console.log(error);
      }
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
      getSelectData(this.add.configurationMiddle);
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
    addTable() {
      if (this.activeName == "0") {
        this.abnormalAnalyseDtoList.content.push({
          duty: "",
          people: "",
          reason: "",
          remark: "",
        });
      } else {
        this.abnormalHandlingDtoList.content.push({
          amount: "",
          loan: "",
          method: "",
          remark: "",
        });
      }
    },
  },
};
</script>
<style lang="scss" scoped>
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
.loca {
  position: relative;
  margin-top: 10px;
}
.btns {
  position: absolute;
  right: 10px;
  top: 389px;
  z-index: 10;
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

::v-deep .el-tabs__content {
  padding: 0;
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
