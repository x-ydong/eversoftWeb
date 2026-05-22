<template>
  <div class="app-container">
    <div class="add">
      <div class="buttons">
        <template v-for="(item, index) in add.buttonList">
          <el-button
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
      <AdvancedForm
        style="margin-top: 10px"
        ref="formUpper"
        :form-name="'formUpper'"
        :configuration="add.configurationUpper"
        :delivery-button-data="add.buttonData"
        :delivery-button-show="add.buttonShow"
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
      />
    </div>
  </div>
</template>

<script>
import crudApi from "@/api/qc/qcPlan";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import bus from "@/utils/bus";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import ColumnConfig from "@/components/ColumnConfig";
import AdvancedForm from "@/components/AdvancedForm";
import ChoosePeople from "@/components/ChoosePeople";
export default {
  name: "QcPlanReceipt",
  components: {
    AdvancedForm,
    ChoosePeople,
  },
  data() {
    return {
      id: "",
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
            type: "save",
            text: "保存",
            status: ["SAVED"],
            btnLoading: false,
          },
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
      emptyColumn: {
        visible: true,
      },
      tableInputField: {},
      configurationArr: [],
    };
  },
  created() {
    bus.$on("refresh", this.layoutRefresh);
    bus.$on("peopleChange", this.peopleChange);
  },
  mounted() {
    const { id = "" } = this.$route.query;
    this.id = id;
    this.hanleLayoutData_add();
    if (this.id) {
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
    /* 提交公共校验 */
    commonValid() {
      const validUpper = this.$refs["formUpper"].validateFormData();
      // 表格数据校验
      if (this.tableData.content.length == 0) {
        this.$message.warning("未添加明细");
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
        params["slaves"] = this.tableData.content;
        params["id"] = this.id;
        return params;
      }
      return null;
    },
    /**
     * 自定义布局数据处理
     */
    async hanleLayoutData_add() {
      var formDataUpperConfig = findConfig("1231");
      var tableDataConfig = findConfig("1232");
      // 构造编辑列数组
      this.configurationArr = [formDataUpperConfig, tableDataConfig];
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
      tableDataConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      this.add.configurationUpper = formDataUpperConfigCopy.layoutDetailsDtos;
      this.add.configurationMiddle = tableDataConfigCopy.layoutDetailsDtos;
      this.initTableInputParams(this.add.configurationMiddle);
      await getSelectData(this.add.configurationUpper);
      await getSelectData(this.add.configurationMiddle);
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
              this.$refs["formUpper"].copyFromData(fromData);
              this.form = res.data.content;
              // 数据表格回显
              this.tableData.content = res.data.content.slaves;
            }
          })
          .catch(() => {});
      }
    },
    /* tableBtnClick（点击table操作按钮）*/
    tableBtnClick(row, handleType, index) {
      // 删除
      if (handleType == "delete") {
        this.tableData.content = this.tableData.content.filter((item, i) => {
          return i !== index;
        });
        return;
      }
    },
    addTable() {
      const _item = {
        methodIds: "",
        methodNames: "",
        projectIds: "",
        projectNames: "",
        remark: "",
        result: "",
        slaveId: "",
        standardIds: [],
        standardNames: [],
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
        case "close":
          this.close();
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
    /* 保存 */
    async handleClickSave(val) {
      this.stateLoading(val);
      const params = this.commonMergeParams();
      if (params === null) {
        this.stateLoading(val, false);
        return;
      }
      let res = "";
      if (params.id) {
        //修改
        res = await crudApi.updatePlan(params);
      } else {
        //新增
        res = await crudApi.savePlan(params);
      }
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