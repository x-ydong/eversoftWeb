<template>
  <div class="record_form">
    <el-dialog
      id="record_dialog"
      :visible.sync="recordDialogVisible"
      append-to-body
      :close-on-click-modal="false"
      width="1280px"
      top="10vh"
    >
      <!-- 标题 -->
      <div class="record_title">
        <span :class="checked == 1 ? 'active' : ''" @click="checked = 1"
          >报业报工记录</span
        >
        /
        <span :class="checked == 2 ? 'active' : ''" @click="checked = 2"
          >其他工作量报工记录</span
        >
      </div>
      <bl-select
        v-model="queryParams.customerId"
        :options="customers"
        :props="{ label: 'name', value: 'id' }"
        clearable
        filterable
        size="mini"
        placeholder="客户名称"
        style="width: 150px"
        @visible-change="queryCustomer"
        @change="getTableData"
      />
      <el-select
        v-model="queryParams.machId"
        clearable
        filterable
        size="mini"
        placeholder="设备名称"
        style="width: 150px"
        @visible-change="getPrintMachine"
        @change="getTableData"
      >
        <el-option
          v-for="item in machineList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
      <el-select
        v-model="queryParams.workTypeId"
        clearable
        filterable
        size="mini"
        placeholder="工单类型"
        style="width: 120px"
        @visible-change="getSheetType"
        @change="getTableData"
      >
        <el-option
          v-for="item in sheetTypes"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
      <date-range-picker
        v-model="queryParams.gmtCreate"
        clearable
        size="mini"
        class="date-item"
        style="width: 230px"
        @change="getTableData"
      />
      <el-select
        v-model="queryParams.peopleId"
        clearable
        filterable
        size="mini"
        placeholder="报工人"
        style="width: 120px"
        @visible-change="queryOpter"
        @change="getTableData"
      >
        <el-option
          v-for="item in opters"
          :key="item.id"
          :label="item.username"
          :value="item.id"
        />
      </el-select>
      <el-input
        v-model="queryParams.blurry"
        size="mini"
        clearable
        placeholder="请输入搜索内容"
        style="width: 150px"
        class="filter-item"
        @keyup.enter.native="getTableData"
      />
      <el-button size="mini" icon="el-icon-search" @click="getTableData"
        >搜索</el-button
      >
      <el-button size="mini" icon="el-icon-refresh-left" @click="reset"
        >重置</el-button
      >
      <el-button
        size="mini"
        icon="el-icon-download"
        :loading="downLoad"
        @click="outPort"
        >导出</el-button
      >
      <columnEditor :table-column="tableColumn" style="top: 19px; left: 65px" />
      <el-table
        v-loading="tableLoading"
        :data="tableData"
        border
        :class="tableData.length > 9 ? 'tabBeyond tableBody' : 'tableBody'"
        style="margin-top: 15px"
        max-height="460px"
        @selection-change="tableSelected"
      >
        <el-table-column type="selection" width="55" />
        <template v-for="(item, index) in tableColumn">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            :width="item.width"
            align="center"
            :fixed="item.field === 'enabled' ? 'right' : false"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="scope">
              <span
                v-if="
                  scope.column.property === 'deputyPeopleNames' ||
                  scope.column.property === 'frontC' ||
                  scope.column.property === 'backC'
                "
              >
                <span v-for="it in scope.row[scope.column.property]" :key="it">
                  {{ it }}</span
                >
              </span>
              <span v-else>{{ scope.row[scope.column.property] }}</span>
            </template>
          </el-table-column>
        </template>
        <el-table-column fixed="right" label="操作" align="center" width="130" v-if="checked == 1">
          <template slot-scope="scope">
            <el-button
              v-permission="['admin', 'printhistory:handover']"
              type="text"
              size="small"
              @click="handOver(scope.row)"
              >交接</el-button
            >
            <el-button
              icon="el-icon-document-remove"
              v-permission="['admin', 'printhistory:reject']"
              type="text"
              size="small"
              @click="back(scope.row)"
              >驳回</el-button
            >
            <el-button
              icon="el-icon-edit"
              v-permission="['admin', 'printhistory:update']"
              type="text"
              size="small"
              @click="edit(scope.row)"
              >编辑</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        :current-page.sync="queryParams.current"
        :page-size.sync="queryParams.size"
        layout="prev, pager, next, jumper,sizes"
        :page-sizes="[10, 15, 20, 30]"
        :total="total"
        @current-change="pageChange"
        @size-change="handleSizeChange"
      />
      <!-- 编辑报工数量 -->
      <workRecordForm
        :show-record-form.sync="showRecordForm"
        :record-form-obj="recordFormObj"
        @refresh="getTableData()"
      />
      <!-- 交接 -->
      <handOverForm
        :show-hand-over-form.sync="showHandOverForm"
        :hand-over-form-obj="handOverFormObj"
        @refresh="getTableData"
      />
      <!-- 驳回 -->
      <recordBackForm
        :show-back-form.sync="showBackForm"
        :back-form-obj="backFormObj"
        type="print"
        @refresh="getTableData"
      />
    </el-dialog>
  </div>
</template>

<script>
import { downloadFile, handleDisabled } from "@/utils/index";
import workOption from "@/api/production/workSheet";
import { download, initData } from "@/api/data";
import columnEditor from "@/components/ColumnEditor";
import mesMethods from "@/api/production/mes-print";
import DateRangePicker from "@/components/DateRangePicker";
import workRecordForm from "@/views/product/mes/components/workRecordForm";
import handOverForm from "@/views/product/mes/components/handoverForm";
import recordBackForm from "@/views/product/mes/components/recordBackForm";

const defaultQuery = {
  current: 1,
  size: 10,
  workGroup: "PRINT",
};
export default {
  name: "RecordForm",
  components: {
    columnEditor,
    DateRangePicker,
    workRecordForm,
    handOverForm,
    recordBackForm,
  },
  props: {
    machineId: {
      required: true,
    },
  },
  data() {
    return {
      sheetTypes: [],
      machineList: null,
      queryParams: {
        current: 1,
        size: 10,
        workGroup: "PRINT",
        isPress: true,
      },
      tableColumn: [],
      customers: [],
      tableData: [],
      recordDialogVisible: false,
      opters: [],
      total: null,
      downLoad: false,
      // 表格勾选
      selected: [],
      showRecordForm: false,
      recordFormObj: {},
      showHandOverForm: false,
      handOverFormObj: {},
      showBackForm: false,
      backFormObj: {},
      tableLoading: false,
      checked: 1,
    };
  },
  watch: {
    checked(val) {
      if (val == 1) {
        this.getTableColumn();
      } else {
        this.getOtherTableColumn();
      }
      this.reset();
    },
  },
  mounted() {
    this.setDefaultTime();
  },
  methods: {
    setDefaultTime() {
      // 获取新的时间(2019.4.12）
      const date = new Date();
      // 获取当前时间的年份转为字符串
      const year = date.getFullYear().toString(); // '2019'
      // 获取月份，由于月份从0开始，此处要加1，判断是否小于10，如果是在字符串前面拼接'0'
      const month =
        date.getMonth() + 1 < 10
          ? "0" + (date.getMonth() + 1).toString()
          : (date.getMonth() + 1).toString(); // '04'
      // 获取天，判断是否小于10，如果是在字符串前面拼接'0'
      const da =
        date.getDate() < 10
          ? "0" + date.getDate().toString()
          : date.getDate().toString(); // '12'
      // 字符串拼接，开始时间，结束时间
      const end = year + "-" + month + "-" + da + " " + "23:59:59";
      const beg = year + "-" + month + "-01" + " " + "00:00:00";
      this.$set(this.queryParams, "gmtCreate", [beg, end]);
      this.$forceUpdate();
    },
    openDialog() {
      this.recordDialogVisible = true;
      this.getTableColumn();
      this.getTableData();
    },
    // 导出
    outPort() {
      this.downLoad = true;
      const url = "/mes/work-record/download";
      download(url, this.queryParams)
        .then((result) => {
          console.log(result, "print");

          downloadFile(result, "印刷报工数据", "xlsx");
          this.downLoad = false;
        })
        .catch(() => {
          this.downLoad = false;
        });
    },

    queryOpter(e) {
      if (e) {
        mesMethods.queryOptioner(this.machineId).then((res) => {
          if (res.success) {
            this.opters = res.data.content;
          }
        });
      }
    },

    reset() {
      this.queryParams = { ...defaultQuery };
      this.getTableData();
    },

    getSheetType(e) {
      if (e) {
        workOption.getWorkType().then((res) => {
          if (res.success) {
            this.sheetTypes = res.data.content;
          }
        });
      }
    },

    queryCustomer(e) {
      if (e) {
        const params = {
          current: 0,
          size: 9999,
          sort: ["id,desc"],
        };
        const cusUrl = "/base/customer";
        initData(cusUrl, params).then((res) => {
          if (res.success) {
            this.customers = res.data.content;
          }
        });
      }
    },

    // 获取印刷设备
    getPrintMachine() {
      mesMethods.queryPrintMachine().then((res) => {
        if (res.success) {
          this.machineList = res.data.content;
        }
      });
    },

    // 获取表格数据
    async getTableData() {
      this.tableLoading = true;
      let url = '/mes/work-record'
      if (this.checked == 1) {
        url = '/mes/work-record'
      } else {
        url = '/mes/work-load/queryRecord'
      }
      const res = await initData(url, this.queryParams);
      if (res.success) {
        this.tableData = res.data.content;
        this.total = res.data.totalElements;
        this.tableLoading = false;
      } else {
        this.tableLoading = false;
      }
    },

    refreshColumn() {},

    // 获取表格列配置数据
    getTableColumn() {
      mesMethods.baoYeColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },
    // 获取表格列配置数据
    getOtherTableColumn() {
      mesMethods.getOtherTableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },
    pageChange(val) {
      this.queryParams.current = val;
      this.getTableData();
    },

    handleSizeChange(val) {
      this.queryParams.size = val;
      this.getTableData();
    },
    tableSelected(val) {
      this.selected = val;
    },
    // 驳回
    async back(row) {
      this.backFormObj = row;
      this.showBackForm = true;
    },
    handleDisabled,
    edit(row) {
      this.recordFormObj = row;
      this.showRecordForm = true;
    },
    handOver(row) {
      this.handOverFormObj = row;
      this.showHandOverForm = true;
    },
  },
};
</script>
<style scoped>
.record_title {
  position: absolute;
  top: 20px;
  font-size: 18px;
  font-weight: bold;
  color: #666;
  padding-left: 2px;
}
/deep/.tabBeyond .el-table__fixed-right {
  right: 15px !important;
}
/deep/.tableBody .el-table__fixed-right {
  height: calc(100% - 15px) !important;
}
/deep/ .el-table__header-wrapper > table {
  margin-right: 15px !important;
}
/deep/.tableBody .el-table__fixed-right-patch {
  width: 15px !important;
}
/deep/.tableBody .el-table__body-wrapper::-webkit-scrollbar {
  width: 15px;
  height: 15px;
}
/deep/.tableBody
  .el-table__fixed-right
  .el-table__fixed-body-wrapper
  .el-table__body {
  margin-bottom: 9px !important;
}
</style>

<style lang="scss">
#record_dialog {
  .el-button + .el-button {
    margin-left: 0px !important;
  }
}
.record_title span {
  cursor: pointer;
}
.active {
  color: #66b1ff;
}
</style>
