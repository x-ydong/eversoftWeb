<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader :permission="permission" />
      <crudOperation :permission="permission" />
    </div>
    <!-- 表格列控制组件 -->
    <columnEditor :table-column="tableColumn" />
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      :data="crud.data"
      stripe
      style="width: 100%"
    >
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          align="center"
          :show-overflow-tooltip="item.field !== 'enabled'"
        />
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑   -->
      <el-table-column
        v-permission="['admin', 'pieceWageStatement:list']"
        label="操作"
        width="150px"
        align="center"
        fixed="right"
        class="tabl-n"
      >
        <template slot-scope="scope">
          <el-button
            style="margin-left: 0"
            type="primary"
            size="mini"
            icon="el-icon-view"
            @click="edid(scope.row)"
          >
            查看
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <template v-if="staffDetailShow">
      <staffDetail :staffDetailShow.sync="staffDetailShow" :staffId="staffId" :date="date" ref="staffDetail"/>
    </template>
  </div>
</template>

<script>
import columnEditor from "@/components/ColumnEditor";
import eHeader from "./module/header";
import CRUD, { presenter } from "@crud/crud";
import crudOperation from "@crud/CRUD.operation";
import pagination from "@crud/Pagination";
import staffDetail from "./module/staffDetail";
import {
  getTableColumn
} from "@/api/staffAndSalary/pieceWageStatement.js";
import moment from "moment"
export default {
  name: "PieceWageStatement",
  components: {
    columnEditor,
    eHeader,
    crudOperation,
    pagination,
    staffDetail,
  },
  cruds() {
    const date = [moment().startOf('month').format('YYYY-MM-DD HH:mm:ss'),moment().format("YYYY-MM-DD HH:mm:ss")]
    return CRUD({
      title: "计件工资统计",
      url: "/mes/salary/queryPieceworkWage",
      sort: ["id,desc"],
      query:{
        startDate:date[0],
        endDate:date[1],
        date
      }
    });
  },
  mixins: [presenter()],
  data() {
    return {
      // 列表头信息
      tableColumn: [],
      permission: {
        add: ["admin", "pieceWageStatement:list"],
        edit: ["admin", "pieceWageStatement:list"],
        del: ["admin", "pieceWageStatement:list"],
      },
      staffDetailShow: false,
      staffId: null,
      date: null
    };
  },
  watch:{
    staffDetailShow(val){
      
    }
  },
  created() {
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: true,
      upload: false,
      reset: true,
    };
    this.getTableColumn();
  },
  methods: {
    // 获取表格列配置数据
    async getTableColumn() {
      const res = await getTableColumn();
      if (res.success) {
        this.tableColumn = res.data.content;
      }
    },
    // 查看编辑
    async edid(row) {
      this.staffId = row.staffId
      this.date = this.crud.query.date || []
      this.staffDetailShow = true
    }
  },
};
</script>

<style lang="scss" scoped>
.addInvoicesForm ::v-deep .el-dialog__body {
  padding-bottom: 0;
}
</style>
