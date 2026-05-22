<template>
  <div class="app-container">
    <div class="add">
      <div class="buttons">
        <template>
          <template v-for="(item, index) in add.buttonList">
            <el-button
            v-if="item.show"
              :key="index"
              style="margin-top: 5px"
              :type="item.col"
              :loading="item.btnLoading"
              size="mini"
              @click="handleBtnClick(item.type)"
              >{{ item.text }}</el-button
            >
          </template>
        </template>
      </div>
      <!-- 上部 -->
      <AdvancedForm
        style="margin-top: 10px"
        ref="formUpper"
        :form-name="'formUpper'"
        :configuration="add.configurationUpper"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
        @selectChange="handleChange"
      />
      <div>
        <h4 style="margin-bottom: 5px">变量表</h4>
        <div class="process-parameter">
        <el-button
          v-for="(item, index) in processParameter"
          :class="{ 'visited-item': currentItem === item }"
          class="item"
          :key="index"
          type="info"
          plain
          @click="activeItem(item.name)"
          >{{ item.name }}</el-button
        >
      </div>
        <codemirror
          v-model="formulas"
          :value="formulas"
          :options="options"
          class="code"
          @blur="onCmFocus"
        />
      </div>
    </div>
  </div>
</template>

<script>
import * as crudCustomizationFormula from "@/api/formula/customizationFormula";
import AdvancedForm from "@/components/AdvancedForm";
import "codemirror/lib/codemirror.css";
import "codemirror/theme/night.css";
import { codemirror } from "vue-codemirror"; // 一款功能爆炸的语法高亮插件
require("codemirror/mode/javascript/javascript.js");
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { buttonDataPermission } from "@/utils/permission";
import bus from "@/utils/bus";
import TemplatePrint from "@/components/TemplatePrint";
import ColumnConfig from "@/components/ColumnConfig";
import Stamp from "@/components/Stamp";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
export default {
  name: "CustomizationFormula",
  components: {
    AdvancedForm,
    TemplatePrint,
    Stamp,
    codemirror
  },
  data() {
    return {
      // 缓存所编辑公式的行列
      currentRow: {},
      processParameter:[],
      currentColumn: {},
      formulasEditorVisable: false,
      formulas: "",
      options: {
        theme: "night", // 配置主题时要先引入对应的css  主题参考 https://blog.csdn.net/qq_41694291/article/details/106429772
        mode: { name: "javascript", json: true },
        lineNumbers: true,
      },
      // 当前点击的item
      currentItem: "",
      // 编辑时光标点击的位置
      cursorIdx: "",
      id: "",
      state: "EDIT",
      multiple: true,

      currentIndex: null,

      emptyColumn: {
        visible: true,
      },
      add: {
        buttonList: [
          {
            col: "",
            type: "edit",
            text: "编辑",
            btnLoading: false,
            show: false, // 默认不显示
          },
          {
            col: "primary",
            type: "save",
            text: "确认",
            btnLoading: false,
            show: true, // 始终显示
          },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            btnLoading: false,
            show: true, // 始终显示
          },
          {
            col: "warning",
            type: "edit_column",
            text: "编辑列",
            btnLoading: false,
            show: true, // 始终显示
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
    };
  },
  created() {
    this.id = this.$route.query.id;
    if (this.id) {
    // 编辑模式，显示编辑按钮
    this.add.buttonList.forEach((button) => {
      if (button.type === "edit") {
        button.show = true;
      }
    });
  } else {
    // 新增模式，隐藏编辑按钮
    this.add.buttonList.forEach((button) => {
      if (button.type === "edit") {
        button.show = false;
      }
    });
  }
    // 初始化数据
    this.initFormTableData();
    bus.$on("refresh", this.layoutRefresh);
    this.add.buttonList = buttonDataPermission(
      this.add.buttonList,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    bus.$off("refresh");
  },
  mounted() {
    this.hanleLayoutData_add();
    getSelectData(this.add.configurationUpper);
  },
  methods: {
    activeItem(item) {
      this.currentItem = item;

      this.formulas =
        this.cursorIdx === ""
          ? (this.formulas = this.formulas + item)
          : (this.formulas =
              this.formulas.slice(0, this.cursorIdx) +
              item +
              this.formulas.slice(this.cursorIdx));
      this.cursorIdx = "";
    },
    handleChange(val,item) {
      console.log(val, item,"handleChange");
      if(item.fieldName === 'dataSourceList'){
        this.getBySourceId(val)
      }
    },
    getBySourceId(val){
      crudCustomizationFormula
          .getBySourceId({dataSourceIds:val})
          .then((res) => {
            if (res.success) {
              console.log(res,'res')
              this.processParameter = res.data.content
            }
          })
          .catch(() => {});
    },
    onCmFocus(p) {
      if (p.getCursor().sticky) {
        this.cursorIdx = p.getCursor().ch;
      }
    },
    // 查询初始化数据
    initFormTableData() {
      console.log(this.id, "id");
      if (this.id) {
        crudCustomizationFormula
          .getById(this.id)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.formulas = res.data.content.content
              this.processParameter = res.data.content.dataSourceVariableList
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.initComponentEdit();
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
     保存
     */
    handleClickSave(val) {
      this.stateLoading(val);
      const params = this.commonMergeParams();
      if (params === null) {
        this.stateLoading(val, false);
        return;
      }
      crudCustomizationFormula
        .saveOrUpdate(params)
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
          }else{
            this.stateLoading(val, false);
            this.$message.error(res.message);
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
          }
          break;
        case "save":
          this.handleClickSave(val);
          break;
        case "automaticCompilation":
          this.handleClickSave(val);
          break;
        case "close":
          // 关闭操作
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
      const formUpperData = this.$refs["formUpper"].returnFormData();
      const params = Object.assign(
        {},
        formUpperData,
        this.extendParams,
      );
      params["content"] = this.formulas;
      params["dataSourceVariableList"] = this.processParameter;
      params["id"] = this.id;
      return params;
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      });
    },

    /**
     * 新增订单-自定义布局数据处理
     */
    hanleLayoutData_add() {
      // 原始数据
      const formDataUpperConfig = findConfig("1963");
      const tableDataConfig = findConfig("1954");
      const formDataLowerConfig = findConfig("1955");
      // 构造编辑列数组
      this.configurationArr = [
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

      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos;
      this.add.configurationLower = formDataLowerConfig.layoutDetailsDtos;
      this.initTableInputParams(this.add.configurationMiddle);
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
      console.log(getSelectData(this.add.configurationUpper),"333")
      // getSelectData(this.add.configurationLower)
      // 根据单据状态重新渲染
      this.initFormTableData();
    },
    stateLoading(type, state = true) {
      this.add.buttonList.some((v) => {
        if (v.type == type) {
          if (state == true) {
            v.btnLoading = state;
          } else {
            setTimeout(() => {
              v.btnLoading = state;
            }, 1000);
          }
        }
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
::v-deep .el-button--warning {
  border-color: transparent;
}
.process-parameter {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 5px 0;

  .item {
    width: 105px;
    margin: 0 5px 5px 0;
    background-color: #f9f9fb;
    padding: 6px 5px;
    border: 1px solid #cccc;
    border-radius: 5px;
    text-align: center;
    transition: all 0.3s ease; /* 添加过渡效果 */
    color: #333; /* 默认文字颜色 */

    &:hover {
      color: black; /* 鼠标悬停时文字颜色 */
      font-weight: 700;
    }

    &.visited-item {
      background-color: #e6f7ff; /* 选中时背景色 */
      color: black; /* 选中时文字颜色 */
      font-weight: 700;
      border-color: #91d5ff; /* 选中时边框颜色 */
    }
  }
}
</style>
