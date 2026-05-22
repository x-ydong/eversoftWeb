<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="dynamicForm">
      <!-- 顶部搜索栏 -->
      <AdvancedForm
        ref="searchForm"
        form-name="'searchForm'"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        fun-type="search"
        @doSearch="doSearch"
        @doReset="doReset"
        @layout_refresh="hanleLayoutData"
      />

      <div class="buttons">
        <el-button
          v-for="(item, index) in buttonList"
          :key="index"
          style="margin: 2px 10px 2px 0px"
          :type="item.col"
          size="mini"
          v-loading="item.btnLoading"
          :icon="item.type == 'add' ? 'el-icon-plus' : 'el-icon-check'"
          @click="handleClick(item.type)"
          >{{ item.text }}</el-button
        >
      </div>
    </div>
    <!--表格渲染-->
    <AdvancedTable
      :configuration="tableConfiguration"
      :table-data="tableData"
      :pager.sync="pager"
      fun-type="search"
      :status-show-btn="true"
      @queryTableData="getTableData"
      @tableBtnClick="tableBtnClick"
      @switchChange="switchChange"
    />
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import crudApi from "@/api/base/messageInform";
import AddEditReview from "./module/AddEditReview";
import { defaultWindowSize, handleDisabled } from "@/utils/index.js";
import AdvancedTable from "@/components/AdvancedTable";
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
export default {
  name: "platemaking",
  components: {
    AdvancedForm,
    AdvancedTable,
    AddEditReview,
  },
  data() {
    return {
      pager: { current: 1, size: 10 },
      configuration: [],
      tableConfiguration: [],
      configurationArr: [],
      tableData: {},
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "messageInform:add",
          btnLoading: false,
        },
      ],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 150,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看/编辑",
            status: ["SAVED", "REVIEWED", "DELETED", "SUBMITTED"],
            btnPermissionSingle: "messageInform:edit",
          },
        ],
      },
      permission: {
        add: ["admin", "messageInform:add"],
        edit: ["admin", "messageInform:edit"],
        enable: ["admin", "messageInform:enable"],
      },
    };
  },
  mounted() {
    this.buttonList = buttonDataPermission(
      this.buttonList,
      "btnPermissionSingle"
    );
    this.hanleLayoutData();
  },
  methods: {
    handleClick() {
      this.add();
    },
    tableBtnClick(row, handleType) {
      if (handleType === "review") {
        this.edit(row);
      }
    },
    switchChange(val, index) {
      let flag = "";
      const data = this.tableData.content[index];
      val ? (flag = "启用") : (flag = "禁用");
      this.$confirm(
        '此操作将 "' + flag + '" ' + data.documentName + "单据, 是否继续？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(() => {
          if (val) {
            crudApi.enabled(data.id).then((res) => {
              this.$message.success(flag + "成功!");
            });
          } else {
            crudApi.disabled(data.id).then((res) => {
              this.$message.success(flag + "成功!");
            });
          }
        })
        .catch(() => {
          data.enabled = !data.enabled;
        });
    },
    doSearch() {
      this.pager.current = 1;
      this.getTableData({ current: 1, size: 10 });
    },
    doReset() {
      this.$refs["searchForm"].validateFormData();
      this.getTableData({ current: 1, size: 10 });
    },
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig("1620");
      const mockData2 = findConfig("1621");
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      data2.layoutDetailsDtos.push({visible: true});
      data2.layoutDetailsDtos.push(this.tableOperate);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      this.getTableData();
      getSelectData(data1.layoutDetailsDtos);
      this.$nextTick(() => {
        this.tableConfiguration.forEach(item => {
          if (item.fieldName == 'enabled' && item.readonly == true) {
            item.readonly = true;
          } else if (item.fieldName == 'enabled' && this.handleDisabled(this.$store, this.permission.enable)) {
            item.readonly = false;
          } else if (item.fieldName == 'enabled' && !this.handleDisabled(this.$store, this.permission.enable)) {
            item.readonly = true;
          }
        })
      })
    },
    async getTableData(pager) {
      const returnFormData = this.$refs["searchForm"].returnFormData();
      const params = Object.assign({}, returnFormData, pager);
      const res = await crudApi.getList(params);
      if (res.success) {
        this.tableData = res.data;
      }
    },
    handleDisabled,
    add() {
      this.showForm({ oprate: "add" }, "新增通知配置");
    },
    edit(data) {
      this.showForm({ id: data.id }, "查看通知配置");
    },
    showForm(data, title) {
      this.$layer.iframe({
        content: {
          content: AddEditReview,
          parent: this,
          data,
        },
        area: defaultWindowSize(),
        title,
        shade: true,
        shadeClose: false,
        maxmin: true, // 开启最大化最小化
        resize: true, // 允许拉伸
        cancel: () => {
          // 取消，右上角x关闭按钮回调
          this.getTableData();
        },
      });
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}

::v-deep .el-table__header {
  .cell {
    min-width: 40px;
    word-break: keep-all;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
</style>
