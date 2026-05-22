<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        @tableBtnClick="tableBtnClick"
        @doSearch="doSearch"
        @doReset="doReset"
        :configuration="configuration"
        :configurationArr="configurationArr"
        funType="search"
        ref="formUpper"
      />
      <div class="buttons">
        <el-button
          size="mini"
          type="primary"
          icon="el-icon-plus"
          v-permission="['admin', 'qctask:add']"
          @click="toAdd"
        >
          新增
        </el-button>
      </div>
      <!-- <AdvancedForm
        @tableBtnClick="tableBtnClick"
        :configuration="tableConfiguration"
        :tableData="tableData"
        :pager="pager"
        @queryTableData="getTableData"
        :statusShowBtn="false"
        funType="search"
      ></AdvancedForm> -->
      <el-table
        ref="table"
        row-key="id"
        border
        stripe
        size="mini"
        :data="tableData.content"
        style="width: 100%; margin-top: 15px"
        :expand-row-keys="expandedRows"
        @expand-change="exChange"
      >
        <el-table-column type="expand">
          <template slot-scope="props">
            <div v-if="props" class="p_5">
              <el-table
                highlight-current-row
                :header-cell-style="{ 'text-align': 'center' }"
                :data="expandRowInfo.slaves"
                :cell-class-name="cellClass"
                style="width: 100%"
              >
                <el-table-column
                  align="center"
                  label="序号"
                  type="index"
                  width="50"
                />

                <template v-for="(item, index) in columnData">
                  <el-table-column
                    v-if="item.display"
                    :key="index"
                    :prop="item.field"
                    :label="item.title"
                    :width="item.width"
                    align="center"
                    :fixed="item.field === 'enabled' ? 'right' : false"
                    :show-overflow-tooltip="false"
                  />
                </template>
              </el-table>
            </div>
          </template>
        </el-table-column>
        <template v-for="(item, index) in tableConfiguration">
          <el-table-column
            v-if="item.visible"
            :key="index"
            :label="item.label"
            :prop="item.fieldName"
            :show-overflow-tooltip="true"
            :width="item.width"
            :sortable="item.sortable"
            align="center"
          >
            <template slot-scope="scope">
              <el-switch
                v-if="item.fieldName === 'enabled'"
                v-model="scope.row.enabled"
                active-color="#409EFF"
                inactive-color="#F56C6C"
                @change="changeEnabled(scope.row, scope.row.enabled)"
              />
              <span v-else>{{ scope.row[scope.column.property] }}</span>
            </template>
          </el-table-column>
        </template>
        <el-table-column />
        <!--   编辑与删除   -->
        <el-table-column
          v-permission="['admin', 'plan:edit', 'plan:del']"
          label="操作"
          width="200px"
          align="center"
          fixed="right"
        >
          <!-- 编辑图标按钮 -->
          <template slot-scope="scope">
            <el-button
              v-permission="['admin', 'plan:edit']"
              style="margin: 2px"
              size="mini"
              type="primary"
              icon="el-icon-view"
              @click="toEdit(scope.row)"
            >
              查看
            </el-button>
            <el-button
              v-permission="['admin', 'plan:del']"
              style="margin: 2px"
              size="mini"
              icon="el-icon-delete"
              type="danger"
              @click="delPlan(scope.row)"
            >
              作废
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-pagination
      style="text-align: center;"
      :current-page="pager.current"
      :page-sizes="pageSizes"
      :page-size="pager.size"
      layout="total, sizes, prev, pager, next"
      :total="tableData.totalElements"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import crudApi from "@/api/qc/qcPlan";
import { deletePlan, enabled } from "@/api/qc/quality/index";
import AddEditReview from "./module/AddEditReview";
import bus from "@/utils/bus";
import crudLine from "@/api/plan/line";
export default {
  name: "QcPlan",
  components: {
    AdvancedForm,
    AddEditReview,
  },
  data() {
    return {
      formData: {},
      configuration: [],
      tableConfiguration: [],
      tableData: {},
      pager: {
        current: 1,
        size: 10,
      },
      configurationArr: [],
      // 已展开的行
      expandedRows: [],
      // 存储查询的展开行数据
      expandRowInfo: {},
      columnData: [
        {
          id: "1579344547776638977",
          gmtCreate: "2022-10-10 13:34:18",
          gmtModified: "2022-10-10 13:34:18",
          userId: "1",
          tableName: "质检方案编辑页",
          title: "质检项目",
          field: "projectNames",
          width: "120",
          sort: 0,
          display: true,
        },
        {
          id: "1579344547776638978",
          gmtCreate: "2022-10-10 13:34:18",
          gmtModified: "2022-10-10 13:34:18",
          userId: "1",
          tableName: "质检方案编辑页",
          title: "检验标准",
          field: "standardNames",
          width: "120",
          sort: 1,
          display: true,
        },
        {
          id: "1579344547780833282",
          gmtCreate: "2022-10-10 13:34:18",
          gmtModified: "2022-10-10 13:34:18",
          userId: "1",
          tableName: "质检方案编辑页",
          title: "检验方式",
          field: "methodNames",
          width: "140",
          sort: 2,
          display: true,
        },
        {
          id: "1579344547780833283",
          gmtCreate: "2022-10-10 13:34:18",
          gmtModified: "2022-10-10 13:34:18",
          userId: "1",
          tableName: "质检方案编辑页",
          title: "质检备注",
          field: "remark",
          width: "140",
          sort: 3,
          display: true,
        },
        {
          id: "1579344547780833284",
          gmtCreate: "2022-10-10 13:34:18",
          gmtModified: "2022-10-10 13:34:18",
          userId: "1",
          tableName: "质检方案编辑页",
          title: "质检结果",
          field: "result",
          width: "120",
          sort: 4,
          display: true,
        },
      ],
    };
  },
  created() {
    bus.$on("refresh", this.hanleLayoutData);
    bus.$on("refreshTableData", this.getTableData);
  },
  destroyed() {
    bus.$off("refresh");
    bus.$off("refreshTableData");
  },
  mounted() {
    this.hanleLayoutData();
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = formData;
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      switch (handleType) {
        case "edit":
          this.toEdit(row);
          break;
        case "invalid":
          break;
      }
    },
    handleSizeChange(val) {
      this.pager.size = val;
      this.getTableData();
    },
    handleCurrentChange(val) {
      this.pager.current = val;
      this.getTableData();
    },
    /**
     * 获取table数据
     */
    getTableData(pager = this.pager) {
      const params = Object.assign({}, pager, this.formData);
      crudApi.getTableData(params).then((res) => {
        if (res.success) {
          this.tableData = res.data;
        }
      });
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      //原始数据
      let mockData = findConfig("1840");
      let mockData2 = findConfig("1841");
      // 处理后数据(select数据+操作项添加)
      let data1 = JSON.parse(JSON.stringify(mockData));
      let data2 = JSON.parse(JSON.stringify(mockData2));
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      this.getTableData(this.pager);
      getSelectData(this.configuration);
    },
    toAdd() {
      this.addEditReview({ id: null });
    },
    toEdit(row) {
      this.addEditReview({ id: row.id });
    },
    // 改变状态
    changeEnabled(data, val) {
      let flag = "";
      val ? (flag = "启用") : (flag = "禁用");
      this.$confirm(
        '此操作将 "' + flag + '" ' + data.name + "方案, 是否继续？",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(() => {
          enabled(data.id)
            .then(() => {
              this.$message.success("操作成功!");
              this.getTableData();
            })
            .catch((err) => {
              data.enabled = !data.enabled;
            });
        })
        .catch(() => {
          data.enabled = !data.enabled;
        });
    },
    // 删除
    async delPlan(row) {
      const id = row.id;
      const msg = await this.$confirm(
        "此操作将永久删除该方案, 是否继续?",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      );
      if (msg) {
        const result = await deletePlan(id).catch(() =>
          this.$message.error("删除失败")
        );
        if (!result.success) {
          this.$message.error("删除失败");
          return;
        }
        this.$message({
          type: "success",
          message: "删除成功!",
        });
        this.getTableData();
      }
    },
    addEditReview(query) {
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == 'QcPlanReceipt'
      );
      if(route){
        this.$confirm("已打开的单据正在编辑中，是否放弃保存？", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          })
            .then(() => {
              this.$store
                .dispatch("tagsView/delView", route)
                .then(({ visitedViews }) => {
                  this.$router.push({ name: "QcPlanReceipt", query });
                });
            }) .catch(() => {
              //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
      }else{
        this.$router.push({ name: "QcPlanReceipt", query });
      }
    },
    // 展开行展开事件--接口查询
    exChange(row, expandedRows) {
      if (expandedRows.length > 1) {
        // 在只能展开一行的情况下判断当前行是否展开
        expandedRows.shift();
      }
      if (expandedRows.length) {
        // 表格只能展开一行
        this.expandedRows = [];
        if (row) {
          this.expandedRows.push(row.id);
        }
      } else {
        this.expandedRows = [];
      }
      if (expandedRows.length === 1) {
        // 展开一行就请求一遍
        this.queryDetail(row.id);
      }
    },
    // 表格单元格类名
    cellClass({ row, column, rowIndex, columnIndex }) {
      return "cellclass";
    },
    // 点击展开按钮展开下面的数据
    queryDetail(id) {
      crudLine.plan(id).then((res) => {
        if (res.success) {
          this.expandRowInfo = res.data.content;
        }
      });
    },
  },
};
</script scoped>
<style lang="scss" scoped>
.p_5 > .el-table {
  ::v-deep .el-table td.cellclass {
    text-align: center !important;
  }
  ::v-deep th {
    height: 23px !important;
    padding: 0 !important;
    background-color: #999da5;
    border-radius: 2px;
    border: solid 1px rgba(0, 0, 0, 0.15);
    font-size: 12px;
    font-weight: normal;
    color: #ffffff;
  }

  .el-button.delOld {
    padding: 0;
    border: none;
    width: 16px;
    height: 16px;
    background-color: rgba(255, 255, 255, 0.1);
    color: #676767;
    ::v-deep .el-icon-delete {
      font-size: 16px;
    }
  }
  ::v-deep .el-select {
    min-width: 130px;
    width: 100%;
  }
  ::v-deep td {
    padding: 0;
    .cell {
      padding: 0;
    }
  }
  ::v-deep table {
    background-color: #ececec;
  }
  ::v-deep .el-table__row:nth-of-type(odd) {
    background-color: rgba(250, 250, 250, 0.1);
  }
  ::v-deep .el-table__row:nth-of-type(even) {
    background-color: #ececec;
    border-radius: 5px;
    td:first-child {
      border-top-left-radius: 10px;
      border-bottom-left-radius: 10px;
    }
    td {
      background-color: #fff;
    }
  }
  ::v-deep .el-input-number {
    width: 100%;
    height: 28px !important;
    min-width: 110px !important;
    line-height: 28px !important;
    .el-input__inner {
      height: 28px !important;
      line-height: 28px !important;
    }
  }
  ::v-deep .el-input-number__decrease {
    height: 24px;
    top: 2px;
    line-height: 24px;
  }
  ::v-deep .el-input-number__increase {
    height: 24px;
    top: 2px;
    line-height: 24px;
  }
}
</style>
