<template>
  <div class="app-container">
    <div class="add">
      <stamp v-if="state == 'DELETED'" />
      <AdvancedForm
        ref="formUpper"
        :form-name="'formUpper'"
        :configuration="add.configurationUpper"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
        @chooseDialog="handleChooseDialog"
        @selectChange="formSelectChange"
        @inputChange="inputChange"
      />
      <el-divider />
      <div style="text-align: right">
        <el-button type="info" size="mini" @click="addTable">添加</el-button>
      </div>
      <AdvancedForm
        ref="formMiddle"
        :configuration="add.configurationMiddle"
        :table-data="tableData"
        :hide-page="true"
        :table-height="550"
        :min-height="400"
        @tableBtnClick="tableBtnClick"
        @row_change="handleTableRowChange"
        @selection_change="selectionChange"
        @cell_click="tableCellClick"
        @tableVisibleChange="handleVisibleChange"
      />
      <div style="height: 50px" />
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
      </div>
    </div>
  </div>
</template>

<script>
import crudApi from "@/api/base/messageInform";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import bus from "@/utils/bus";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import ColumnConfig from "@/components/ColumnConfig";
import AdvancedForm from "@/components/AdvancedForm";
import ChoosePeople from "@/components/ChoosePeople";
import log from 'loglevel';
export default {
  name: "AddEditReview",
  components: {
    AdvancedForm,
    ChoosePeople,
  },
  props: {
    id: {
      type: String,
      default: "",
    },
    layerid: {
      type: String,
      default: "",
    },
    oprate: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      state: "SAVED",
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 180,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "el-icon-document-copy",
            handleType: "copy",
            text: "复制",
          },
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
            type: "save",
            text: "保存",
            status: ["SAVED"],
            btnLoading: false,
          },
          // {
          //   col: "warning",
          //   type: "audit",
          //   btnLoading: false,
          //   text: "审核",
          //   status: ["SAVED"],
          //   btnPermissionSingle: "platemaking:review",
          // },
          // {
          //   col: "warning",
          //   type: "unreview",
          //   text: "反审核",
          //   btnLoading: false,
          //   status: ["REVIEWED"],
          //   btnPermissionSingle: "platemaking:unReview",
          // },
          {
            col: "primary",
            type: "close",
            text: "关闭",
            status: ["SAVED", "REVIEWED", "FINISHED", "DELETED", "EXECUTE"],
          },
          {
            col: "warning",
            type: "edit_column",
            text: "编辑列",
            status: ["SAVED", "REVIEWED", "FINISHED", "DELETED", "EXECUTE"],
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
      form: {
        code: "",
      },
      tableInputField: {},
      configurationArr: []
    };
  },
  created() {
    bus.$on("refresh", this.layoutRefresh);
    bus.$on("peopleChange", this.peopleChange);
  },
  mounted() {
    this.hanleLayoutData_add();
    if (this.oprate == "add") {
    } else {
      this.initFormTableData();
    }
  },
  destroyed() {
    bus.$off("refresh");
  },
  methods: {
    /* 合并补全默认的表格表单对象key(防止只输入一个数字后自动跳焦) */
    tableMergeParams(item) {
      return Object.assign({}, this.tableInputField, item);
    },
    resetForm() {
      this.resetComponentEdit();
    },
    /* 重置组件编辑状态 */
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
    /* 设置类型为不可编辑(查看弹窗中) */
    initComponentEdit() {
      // 更新上部配置
      this.updateComponentEditStatus(this.add.configurationUpper);
      // 更新中部配置
      this.updateComponentEditStatus(this.add.configurationMiddle);
      // 更新下部配置
      // this.updateComponentEditStatus(this.add.configurationLower);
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
    /* 提交公共校验 */
    commonValid() {
      const validUpper = this.$refs["formUpper"].validateFormData();
      // 表格数据校验
      if (this.tableData.content.length == 0) {
        this.showMessage("警告", "未添加明细", "warning");
        return false;
      }
      if (validUpper && this.tableData.content.length > 0) {
        return true;
      }
      this.$message.warning("请输入必填项");
      return false;
    },
    /* 保存参数 */
    commonMergeParams() {
      if (this.commonValid()) {
        const formUpperData = this.$refs["formUpper"].returnFormData();
        const params = Object.assign({}, formUpperData, this.extendParams);
        params["noticeDetailDtoList"] = this.tableData.content;
        params["id"] = this.id;
        return params;
      }
      return null;
    },
    /* 消息提示 */
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      });
    },

    /**
     * 自定义布局数据处理
     */
    async hanleLayoutData_add() {
      var formDataUpperConfig = findConfig("1211");
      var tableDataConfig = findConfig("1212");

      // 构造编辑列数组
      this.configurationArr = [formDataUpperConfig, tableDataConfig];
      const tableDataConfigCopy = JSON.parse(JSON.stringify(tableDataConfig));
      tableDataConfigCopy.layoutDetailsDtos.push({visible: true});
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
      tableDataConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos;
      this.initTableInputParams(this.add.configurationMiddle);
      await getSelectData(this.add.configurationUpper);
      await getSelectData(this.add.configurationMiddle);
    },

    /* 表单dialog  */
    handleChooseDialog(val) {
    },
    /* 表单输入框改变 */
    inputChange(val, item) {},
    /* 表单下拉框改变 */
    formSelectChange(val, item) {
      console.log(val, "//");
    },
    /* 表格勾选改变 */
    selectionChange(val, item) {},
    /**
     * 表格下拉选择
     */
    handleVisibleChange(val, index, rowIndex) {},
    /* 表格dialog */
    tableCellClick(row, fieldName, index) {
      this.$layer.iframe({
        content: {
          content: ChoosePeople,
          parent: this,
          data: {
            multiple: true,
            methodName: "peopleChange",
            fieldName: index + '',
            activeData: row.user
          },
        },
        area: ["700px", "650px"],
        title: "选择员工",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(700, 650),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    peopleChange({data,fieldName}){
      let user = []
      let userName = []
      data.forEach(item=>{
        user.push(item.id)
        userName.push(item.name)
      })
      this.tableData.content[fieldName].user = user
      this.tableData.content[fieldName].userName = userName.join(',')
    },
    /* 初始化表单数据防止跳焦 */
    initTableInputParams(configuration) {
      configuration.forEach((item) => {
        if (item["inputType"] != "operate" && item["inputType"] != "text") {
          this.tableInputField[item.fieldName] = null;
        }
      });
    },
    /* 查询单据数据 */
    async initFormTableData() {
      if (this.id) {
        crudApi
          .queryOne(this.id)
          .then((res) => {
            if (res.success) {
              const fromData = res.data.content;
              this.state = fromData.state;
              this.$refs["formUpper"].copyFromData(fromData);
              this.form = res.data.content;
              // 数据表格回显
              this.tableData.content = res.data.content.noticeDetailDtoList;
              if (fromData.state != "SAVED") {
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
              } else {
                // 重置表单状态
                this.resetForm();
                // 释放操作按钮
                if (
                  this.add.configurationMiddleBak.length ==
                  this.add.configurationMiddle.length
                ) {
                  this.add.configurationMiddle.push(this.tableOperate);
                }
              }
            }
          })
          .catch(() => {});
      }
    },
    /* 修改table单元格 */
    handleTableRowChange(row, fieldName, index, tableData) {},
    /* tableBtnClick（点击table操作按钮）*/
    tableBtnClick(row, handleType, index) {
      // 删除
      if (handleType == "delete") {
        this.tableData.content = this.tableData.content.filter((item, i) => {
          return i !== index;
        });
        return;
      } else {
        const _item = { ...row, id: null };
        const _item2 = this.tableMergeParams(_item);
        this.tableData.content.push(_item2);
      }
    },
    addTable() {
      const _item = {
        gmtCreate: "",
        gmtModified: "",
        id: "",
        mateCondition: "",
        mateData: "",
        pid: "",
        remark: "",
        sendingNode: "",
        user: [],
        userName: ''
      };
      const _item2 = this.tableMergeParams(_item);
      this.tableData.content.push(_item2);
    },
    /* loading加载 */
    stateLoading(type, state = true) {
      this.add.buttonList.some((v) => {
        if (v.type == type) {
          v.btnLoading = state;
        }
      });
    },
    /* 单据按钮click事件 */
    handleBtnClick(val) {
      switch (val) {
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
          // 关闭操作
          this.$layer.close(this.layerid);
          bus.$emit("refreshTableData");
          break;
        case "edit_column":
          this.columnConfig();
          break;
      }
    },
    /* 保存 */
    handleClickSave(val) {
      let flag = false
      let grouping = {}
      this.tableData.content.some(item=>{
        if(item.userName == null || item.userName == ''){
          item.user = []
        }
        const groupKey = `${item.sendingNode}|${item.mateCondition}|${item.mateData}`; 
        if(grouping.hasOwnProperty(groupKey)){
          if(grouping[groupKey].find(el => item.user.includes(el)) != undefined){
            flag = true
            return true
          }else{
            grouping[groupKey] = [...grouping[groupKey],...item.user]
          }
        }else{
          grouping[groupKey] = [...item.user]
        }
      })
      if(flag){
        return this.$message.warning('相同节点条件发送人员重复!')
      }
      this.stateLoading(val);
      const params = this.commonMergeParams();
      if (params === null) {
        this.stateLoading(val, false);
        return;
      }
      crudApi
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

    /* 审核 */
    handleAudit(val) {
      this.stateLoading(val);

      const params = this.commonMergeParams();
      if (params == null) {
        return;
      }
      crudApi
        .review(this.id)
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
    /* 反审核 */
    handleUnreview(val) {
      this.stateLoading(val);
      crudApi
        .unReview(this.id)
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
    /* 编辑列/表单 */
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
    /* 编辑列后的更新 */
    layoutRefresh() {
      this.hanleLayoutData_add();
    },
  },
};
</script>
<style lang="scss" scoped>
.vl-notify-content {
  position: relative;
}
.buttons {
  border-top: 1px solid #ccc;
  width: 100%;
  display: flex;
  justify-content: flex-start;
  padding: 5px 20px 10px;
  background-color: #e2e0e1;
  border-radius: 3px;
  margin-top: 5px;
  position: absolute;
  bottom: 0;
  left: 0;
  z-index: 999;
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
<style lang="scss">
/* 消息提示 */
.el-message {
  .el-message--info {
    font-size: 20px !important;
  }
  .el-icon-success {
    font-size: 20px !important;
  }
  .el-icon-warning {
    font-size: 20px !important;
  }
}
</style>