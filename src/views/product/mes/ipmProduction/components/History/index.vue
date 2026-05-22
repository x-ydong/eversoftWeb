<template>
  <div class="app-container">
    <div class="dynamicForm">
      <div class="search">
        <AdvancedForm
          ref="searchForm"
          :configuration="configuration"
          :configuration-arr="configurationArr"
          fun-type="search"
          @doSearch="doSearch"
          @doReset="doReset"
        >
          <el-button
            slot="btnsRight"
            type="primary"
            icon="el-icon-upload2"
            size="mini"
            style="margin-bottom: 18px"
            :loading="exportLoading"
            @click="exportTable"
            >导出</el-button
          >
        </AdvancedForm>
      </div>
      <div class="table">
        <el-table
          v-loading="loading"
          size="mini"
          :data="tableData.content"
          style="width: 100%"
          height="460px"
          @selection-change="selectionChange"
        >
          <el-table-column type="selection" align="center" width="55">
          </el-table-column>
          <template v-for="(item, index) in tableConfiguration">
            <el-table-column
              v-if="item.visible"
              :key="index"
              :prop="item.fieldName"
              :label="item.label"
              :width="
                index === tableConfiguration.length - 1 ? null : item.width
              "
              align="left"
            ></el-table-column>
          </template>
          <el-table-column
            label="操作"
            width="250px"
            align="center"
            fixed="right"
          >
            <template slot-scope="scope">
              <el-button type="text" size="mini" @click="handOver(scope.row)">交接</el-button>
              <el-button type="text" size="mini" @click="back(scope.row)">驳回</el-button>
              <el-button type="text" size="mini" @click="edit(scope.row)">编辑</el-button>
              <el-button
                type="text"
                v-if="
                  workGroup == 'PRINT' ||
                  workGroup == 'POSTPRINT' ||
                  workGroup == 'FORMING'
                "
                size="mini"
                @click="printQrcode(scope.row)"
                >打印条码</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pagination">
        <el-pagination
          :current-page="pager.current"
          :page-sizes="[10, 20, 50, 200, 500]"
          :page-size="pager.size"
          layout="total, sizes, prev, pager, next"
          :total="tableData.totalElements"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    <!-- 编辑报工数量 -->
    <workRecordForm
      :show-record-form.sync="showRecordForm"
      :record-form-obj="activeRow"
      @refresh="doSearch"
    />
    <!-- 交接 -->
    <handOverForm
      :show-hand-over-form.sync="showHandOverForm"
      :hand-over-form-obj="activeRow"
      @refresh="doSearch"
    />
    <!-- 驳回 -->
    <recordBackForm
      :show-back-form.sync="showBackForm"
      :back-form-obj="activeRow"
      type="print"
      @refresh="doSearch"
    />
  </div>
</template>

<script>
import workRecordForm from "@/views/product/mes/components/workRecordForm";
import handOverForm from "@/views/product/mes/components/handoverForm";
import recordBackForm from "@/views/product/mes/components/recordBackForm";
import AdvancedForm from "@/components/AdvancedForm";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import * as HomeApi from "@/api/ipmProduction/home.js";
import { downloadFile } from "@/utils/index";
import { initData, download } from "@/api/data";
import mesMethods from "@/api/production/mes-print";
import bus from "@/utils/bus";
export default {
  components: {
    AdvancedForm,
    workRecordForm,
    handOverForm,
    recordBackForm,
  },
  props: {
    machId: {
      type: String,
      default: "",
    },
    workGroup: {
      type: String,
      default: "",
    },
    workGroupName: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      loading: false,
      exportLoading: false,
      pager: {
        current: 1,
        size: 10,
      },
      formData: {},
      tableData: {},
      configuration: [],
      tableConfiguration: [],
      configurationArr: [],
      selectionTable: [],
      activeRow:{},
      showRecordForm: false,
      showHandOverForm: false,
      showBackForm: false
    };
  },
  created() {
    this.getTableData();
    bus.$on("refresh", this.hanleLayoutData);
  },
  destroyed() {
    bus.$off("refresh");
  },
  mounted() {
    this.hanleLayoutData();
  },
  methods: {
    hanleLayoutData() {
      let mockData = "";
      let mockData2 = "";
      switch (this.workGroup) {
        case "PREPRESS":
          mockData = findConfig("1720");
          mockData2 = findConfig("1721");
          break;
        case "CUTTING":
          mockData = findConfig("1740");
          mockData2 = findConfig("1741");
          break;
        case "PRINT":
          mockData = findConfig("1760");
          mockData2 = findConfig("1761");
          break;
        case "POSTPRINT":
        case "FORMING":
          mockData = findConfig("1780");
          mockData2 = findConfig("1781");
          break;
      }

      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      // data2.layoutDetailsDtos.push(this.tableOperate);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      getSelectData(this.configuration);
    },
    handleSizeChange(val) {
      this.pager.size = val;
      this.getTableData();
    },
    handleCurrentChange(val) {
      this.pager.current = val;
      this.getTableData();
    },
    doSearch(valid, formData) {
      this.formData = formData;
      this.pager.current = 1;
      this.getTableData();
    },
    doReset() {
      this.pager.current = 1;
      this.getTableData();
    },
    async getTableData() {
      this.loading = true;
      const params = {
        ...this.pager,
        ...this.formData,
        workGroup: this.workGroup,
      };
      const res = await HomeApi.workRecord(params);
      if (res.success) {
        this.tableData = res.data;
        this.loading = false;
      } else {
        this.loading = false;
      }
    },
    selectionChange(data) {
      this.selectionTable = data;
    },
    // 导出
    exportTable() {
      this.exportLoading = true;
      const url = "/mes/work-record/download";
      this.formData = this.$refs["searchForm"].returnFormData();
      download(url, {
        workGroup: this.workGroup,
        ...this.pager,
        ...this.formData,
      })
        .then((result) => {
          downloadFile(result, this.workGroupName + "报工数据", "xlsx");
          this.exportLoading = false;
        })
        .catch(() => {
          this.exportLoading = false;
        });
    },
    // 打印条码
    async printQrcode(row) {
      if (row.planId) {
        const res = await mesMethods.queryQrcode(row.workGroup, row.planId);
        if (res.success) {
          const qrcode = res.data.content;
          if (!qrcode) {
            this.$message({
              message: "当前任务暂不支持打印",
              type: "warning",
            });
            return;
          }
          const arr = [];
          const obj = [];
          obj.push({
            qrcode: qrcode,
            customerName: row.customerName || "",
            paper: row.paper || "",
            prodName: row.prodName || "",
            prodSpec: row.prodSpec || "",
            title: row.partName || "",
            workCode: row.workCode || "",
            finish: row.finish || 0,
            orderCode: row.orderCode || "",
            moldingSize: row.moldingSize || "",
            processDesc: row.processDesc || "",
          });
          arr.push(obj);
          const params = {
            templateId: "4f3113101a3143f4a9a31c7f91bd7581",
            json: JSON.stringify(arr),
            format: "pdf",
            inline: true,
          };
          previewForm(params).then((res) => {
            if (res.code == 0 && res.data) {
              window.open(
                `${
                  process.env.NODE_ENV === "development"
                    ? process.env.VUE_APP_PRINT_REPORT_API
                    : window.PRINT_REPORT_API
                }/pdf/${res.data}`
              );
            } else {
              Notification.error({
                title: res.msg,
              });
            }
          });
        }
      }
    },
    //编辑
    edit(row){
      this.activeRow = row
      this.showRecordForm = true
    },
    // 驳回
    back(row) {
      this.activeRow = row
      this.showBackForm = true
    },
    // 交接
    handOver(row) {
      this.activeRow = row
      this.showHandOverForm = true
    },
  },
};
</script>

<style lang="scss" scoped>
.app-container {
  padding: 15px 20px;
  background-color: #f3f3f3;
  overflow: auto;
  .search {
    ::v-deep.el-form {
      padding: 15px 20px 0;
      .el-form-item {
        margin-bottom: 15px !important;
      }
    }
    ::v-deep.corp-btns {
      .el-button {
        margin-bottom: 15px !important;
      }
    }
  }
  .table {
    margin: 15px 0;
    ::v-deep .el-table__header th {
      background-color: #f5f7fa !important;
      height: 45px !important;
      font-weight: bold;
      .cell {
        font-size: 16px;
        color: #1d2129;
      }
    }
    ::v-deep .el-table__cell {
      .cell {
        font-size: 14px;
        color: #1d2129;
      }
    }
  }
  .pagination {
    height: 32px;
    display: flex;
    justify-content: center;
  }
}
</style>
