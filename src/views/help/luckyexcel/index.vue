<template>
  <div class="app-container">
    <el-row :gutter="20" style="display: flex">
      <el-col :xs="11" :sm="8" :md="7" :lg="4" :xl="4">
        <el-tree
          :data="treeData"
          :props="defaultProps"
          @node-click="nodeClick"
        ></el-tree>
      </el-col>

      <el-col v-if="!templateId" :xs="13" :sm="16" :md="17" :lg="18" :xl="18">
        <el-form :inline="true" v-model="formData" ref="ruleForm">
          <el-form-item prop="blue">
            <el-input
              v-model="formData.blur"
              placeholder="报表名称搜索"
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchFn">查询</el-button>
            <el-button type="warning" @click="resetForm('ruleForm')"
              >重置</el-button
            >
          </el-form-item>
        </el-form>

        <el-table :data="tableDataCopy" style="width: 100%">
          <el-table-column prop="reportId" label="模板ID" />
          <el-table-column prop="name" label="模板名称" />

          <el-table-column fixed="right" label="操作" width="100">
            <template slot-scope="scope">
              <el-button @click="handleClick(scope.row)" size="small"
                >编辑模板</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </el-col>

      <LuckySheet
        @close="templateId = null"
        :templateId="templateId"
        v-show="templateId"
      />
    </el-row>
  </div>
</template>

<script>
import LuckySheet from "./LuckySheet";
import { getReportList } from "@/api/common";
import { isAdmin } from "@/utils/permission";
export default {
  components: { LuckySheet },
  name: "luckyexcel",
  data() {
    return {
      treeData: [
        {
          children: [],
          label: "业务报表",
          type: "REPORT_SA",
        },
        {
          children: [],
          label: "生产报表",
          type: "REPORT_MES",
        },
        {
          children: [],
          label: "库存报表",
          type: "REPORT_ST",
        },
        {
          children: [],
          label: "账款报表",
          type: "REPORT_ARAP",
        },
        {
          children: [],
          label: "人事报表",
          type: "REPORT_HR",
        },
        {
          children: [],
          label: "其他报表",
          type: "REPORT_OTHER",
        },
      ],
      defaultProps: {
        children: "children",
        label: "label",
      },
      tableData: [],
      tableDataCopy: [],

      formData: {
        blur: "",
      },

      selectNode: null,

      templateId: "",
      allMenu: [],
      factory: localStorage.getItem("factory"),
      sa: [],
      mes: [],
      st: [],
      arap: [],
      other: [],
      hr: [],
    };
  },

  mounted() {
    this.fetchNavMenu();
    this.isPermissionKey();
  },
  methods: {
    resetForm(formName) {
      this.$refs[formName].resetFields();
      this.tableDataCopy = this.tableData;
    },
    searchFn() {
      this.tableDataCopy = this.tableData.filter((item) =>
        item.name.includes(this.formData.blur)
      );
    },
    nodeClick(e) {
      this.selectNode = e.type;
      switch (e.type) {
        case "REPORT_SA":
          this.tableData = [...this.sa];
          this.tableDataCopy = [...this.sa];
          break;
        case "REPORT_MES":
          this.tableData = [...this.mes];
          this.tableDataCopy = [...this.mes];

          break;
        case "REPORT_ST":
          this.tableData = [...this.st];
          this.tableDataCopy = [...this.st];
          break;
        case "REPORT_ARAP":
          this.tableData = [...this.arap];
          this.tableDataCopy = [...this.arap];
          break;
        case "REPORT_HR":
          this.tableData = [...this.hr];
          this.tableDataCopy = [...this.hr];
          break;
        case "REPORT_OTHER":
          this.tableData = [...this.other];
          this.tableDataCopy = [...this.other];
          break;
      }
    },
    handleClick(row) {
      this.templateId = row.reportId;
    },
    isPermissionKey() {
      try {
        this.permission = JSON.parse(sessionStorage.getItem("permission"));
      } catch (error) {
        console.log(JSON.parse(sessionStorage.getItem("permission")));
        this.permission = [];
      }
    },
    fetchNavMenu() {
      let params = {
        factory: this.factory,
      };
      getReportList(params)
        .then((res) => {
          if (res.success) {
            this.allMenu = res.data.content;

            this.sa = res.data.content.filter((item) => {
              if (isAdmin()) {
                return item.module === "REPORT_SA";
              }
              return (
                item.module === "REPORT_SA" &&
                this.permission.includes(item.reportId)
              );
            });

            this.mes = res.data.content.filter((item) => {
              if (isAdmin()) {
                return item.module === "REPORT_MES";
              }
              return (
                item.module === "REPORT_MES" &&
                this.permission.includes(item.reportId)
              );
            });
            this.st = res.data.content.filter((item) => {
              if (isAdmin()) {
                return item.module === "REPORT_ST";
              }
              return (
                item.module === "REPORT_ST" &&
                this.permission.includes(item.reportId)
              );
            });

            this.arap = res.data.content.filter((item) => {
              if (isAdmin()) {
                return item.module === "REPORT_ARAP";
              }
              return (
                item.module === "REPORT_ARAP" &&
                this.permission.includes(item.reportId)
              );
            });

            this.other = res.data.content.filter((item) => {
              if (isAdmin()) {
                return item.module === "REPORT_OTHER";
              }
              return (
                item.module === "REPORT_OTHER" &&
                this.permission.includes(item.reportId)
              );
            });

            this.hr = res.data.content.filter((item) => {
              if (isAdmin()) {
                return item.module === "REPORT_HR";
              }
              return (
                item.module === "REPORT_HR" &&
                this.permission.includes(item.reportId)
              );
            });

            if (
              isAdmin() ||
              this.permission.includes("report:otherLibraryOfAge")
            ) {
              this.other.push({ module: "REPORT_OTHER", name: "库龄报表" });
            }
          }
        })
        .catch(() => {});
    },
  },
};
</script>
