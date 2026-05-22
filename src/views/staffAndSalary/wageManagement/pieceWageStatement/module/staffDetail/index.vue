<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :visible.sync="show"
    title="员工计件工资明细"
    @close="close"
    width="55%"
    top="10vh"
    class="dia"
  >
    <div class="head-container">
      <eHeader />
      <crudOperation :permission="permission" />
    </div>
    <!-- 表格列控制组件 -->
    <columnEditor :table-column="tableColumn" />
    <!--表格渲染-->
    <el-table
      ref="table"
      show-summary
      :summary-method="getSummaries"
      v-loading="crud.loading"
      border
      :data="crud.data"
      :row-class-name="rowClassName"
      height="48vh"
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
    </el-table>
    <!--分页组件-->
    <pagination :pageSize="[10,20,30,40,50,100,200,500,1000,5000,10000]"/>
    <div slot="footer" class="dialog-footer">
      <el-button @click="close">关 闭</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { getStaffDetailTableColumn } from "@/api/staffAndSalary/pieceWageStatement.js";
import columnEditor from "@/components/ColumnEditor";
import crudOperation from "@crud/CRUD.operation";
import eHeader from "./module/header";
import CRUD, { presenter } from "@crud/crud";
import pagination from "@crud/Pagination";
import moment from 'moment';
import log from 'loglevel';
export default {
  components: {
    eHeader,
    pagination,
    columnEditor,
    crudOperation,
  },
  mixins: [presenter()],
  cruds() {
    const staffId = this.propsData.staffId
    const signDate = this.propsData.date.length > 0 ? this.propsData.date : [moment().startOf('month').format('YYYY-MM-DD HH:mm:ss'),moment().format("YYYY-MM-DD HH:mm:ss")]
    return CRUD({
      title: "员工计件工资明细",
      url: "/mes/salary/getWageById",
      sort: ["id,desc"],
      query:{
        signDate,
        staffId,
        timeState:'signDate',
        isOne: true
      }
    });
  },
  props: {
    staffDetailShow: {
      type: Boolean,
      require: true,
    },
    staffId:{
      type: String,
      default:''
    },
    date:{
      type: Array,
      default:function(){
        return []
      }
    }
  },
  data() {
    return {
      tableColumn: [],
      permission: {
        add: ["admin", "pieceWageStatement:lsit"],
      }
    };
  },
  computed: {
    show: {
      get() {
        return this.staffDetailShow;
      },
      set(val) {
        this.$emit("update:staffDetailShow", val);
      },
    },
  },
  created() {
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true,
    };
    this.getTableColumn();
  },
  updated() {
    this.$nextTick(() => {
        this.$refs.table.doLayout()
    })
  },
  methods: {
    //刷新之前
    [CRUD.HOOK.beforeRefresh](crud, form) {
      if(crud.query.isOne){
        crud.query.isOne = false
        crud.page.size = 500
      }
    },
    /* 刷新之后  操作了crud.data的数据 */
    [CRUD.HOOK.afterRefresh](crud, form) {
      crud.data.forEach(item=>{
        if(item.id == '小计'){
          item[this.tableColumn[0].field] = '小计'
        }
      })
    },
    async getTableColumn() {
      const res = await getStaffDetailTableColumn();
      if (res.success) {
        this.tableColumn = res.data.content;
      }
    },
    close(){
      this.crud.resetQuery()
      this.show = false
    },
    getSummaries(param) {
      const arr = [
        "timeSalary",
        "finish",
        "wages"
      ];
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = "合计";
          return;
        }
        const tableData = data.filter((item) => item.id == '小计');
        const values = tableData.map((item) => Number(item[column.property]));
        if (arr.includes(column.property)) {
          sums[index] = values.reduce((prev, curr) => {
            const value = Number(curr);
            if (!isNaN(value)) {
              return prev + curr;
            } else {
              return prev;
            }
          }, 0);
        } else {
          sums[index] = "";
        }
      });
      return sums;
    },
    rowClassName(data){
      if(data.row.id == '小计'){
        return 'totalRow'
      }
    }
  },
};
</script>

<style lang="scss">
  .el-table {
    .totalRow{
      background-color: #f5f7fa;
    }
  }
</style>
<style lang="scss" scoped>

.dia ::v-deep .el-dialog__body {
  padding-top: 0 !important;
}

.dia ::v-deep .el-dialog__footer {
  padding-top: 0 !important;
}
</style>
