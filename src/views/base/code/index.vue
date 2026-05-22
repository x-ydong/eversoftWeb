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
      fun-type="search"
      :hidePage="true"
      :status-show-btn="true"
      @queryTableData="getTableData"
      @tableBtnClick="tableBtnClick"
    />
    <!--表单渲染-->
    <eForm />
  </div>
</template>

<script>
import { findConfig } from "@/utils/configuration.js";
import crudCode from "@/api/base/code";
import CRUD, { presenter } from '@crud/crud'
import eForm from "./module/form";
import AdvancedTable from "@/components/AdvancedTable";
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";

export default {
  name: "Code",
  cruds() {
    return CRUD({
      title: '编码',
      url: 'code',
      sort: ['id,desc'],
      crudMethod: { ...crudCode }
    })
  },
  mixins: [presenter()],
  components: {
    AdvancedTable,
    AdvancedForm,
    eForm,
  },
  data() {
    return {
      configuration: [],
      tableConfiguration: [],
      configurationArr: [],
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "code:add",
          btnLoading: false,
        },
      ],
      emptyColumn: {
        visible: true,
      },
      tableData: {},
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
            btnPermissionSingle: "code:edit",
          },
        ],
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
      this.crud.toAdd();
    },
    tableBtnClick(row, handleType) {
      if (handleType === "review") {
        this.crud.toEdit(row);
      }
    },
    doSearch() {
      this.getTableData();
    },
    doReset() {
      this.$refs["searchForm"].validateFormData();
      this.getTableData();
    },
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig("1640");
      const mockData2 = findConfig("1641");
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      data2.layoutDetailsDtos.push(this.emptyColumn);
      data2.layoutDetailsDtos.push(this.tableOperate);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      this.getTableData();
    },
    async getTableData() {
      const returnFormData = this.$refs["searchForm"].returnFormData();
      const res = await crudCode.getList(returnFormData);
      if (res.success) {
        res.data.content.forEach((item) => {
          if (item.businessTypesDesc && item.businessTypesDesc.length) {
            item.businessTypesDesc = item.businessTypesDesc.toString();
          } else {
            item.businessTypesDesc = "";
          }
          this.$set(item, "state", "SAVED");
        });
        this.tableData = res.data;
      }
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
