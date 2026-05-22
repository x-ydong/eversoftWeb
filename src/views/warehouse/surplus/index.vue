<!-- 节余料 -->
<template>
  <div class="app-container">
    <div class="head-container">
      <div>
        <date-range-picker v-model="query.gmtCreate" class="date-item" />
        <!-- 搜索 -->
        <el-input
          v-model="query.blurry"
          size="small"
          clearable
          placeholder="输入名称或者描述搜索"
          style="width: 200px"
          class="filter-item"
          @keyup.enter.native="query.blurry"
        />
        <el-select
          v-model="query.states"
          clearable
          multiple
          size="small"
          placeholder="单据状态"
          class="filter-item"
        >
          <el-option
            v-for="item in status"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <rrOperation />
      </div>

      <el-button size="mini" type="primary" icon="el-icon-plus" @click="add">
        新增
      </el-button>
      <crudOperation :permission="permission" />
    </div>

    <!-- 表格列组件 -->
    <columnEditor :table-column="tableColumn" />

    <el-table
      ref="table"
      v-loading="crud.loading"
      highlight-current-row
      style="width: 100%"
      :data="crud.data"
    >
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
        >
        </el-table-column>
      </template>
      <el-table-column />
      <!-- 操作列 -->
      <el-table-column label="操作" width="200px" align="center" fixed="right">
        <template slot-scope="scope">
          <el-button icon="el-icon-view" type="primary" size="small" @click="check(scope.row)">
            查看
          </el-button>
          <el-button icon="el-icon-delete" type="danger" size="small" @click="del(scope.row)">
            作废
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!--分页组件-->
    <pagination />
  </div>
</template>

<script>
import { queryWorkState } from "@/api/production/work";
import DateRangePicker from "@/components/DateRangePicker";
import columnEditor from "@/components/ColumnEditor";
import CRUD, { presenter, header, form, crud } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import crudOperation from "@crud/CRUD.operation";
import pagination from "@crud/Pagination";
import surplus from "@/api/warehouse/surplus";
import AddEditReview from "./AddEditReview";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { EnumToArray } from "@/utils/common-function";
export default {
  name: "surplus",
  components: {
    DateRangePicker,
    pagination,
    rrOperation,
    crudOperation,
    columnEditor,
  },
  cruds() {
    return CRUD({
      title: "节余料",
      url: "/erp/surplus/query",
      crudMethod: { ...surplus },
    });
  },
  mixins: [presenter(), header(), crud()],
  data() {
    return {
      status: [],
      permission: {
        add: ["admin", "surplus:add"],
        edit: ["admin", "surplus:edit"],
        del: ["admin", "surplus:del"],
      },
      layerId: null,
      date: "",
      // 表格列数据
      tableColumn: [],
    };
  },
  watch: {
    // 监听日期选择--改变查询参数中的值
    date(val) {
      this.crud.gmtCreate = val;
    },
  },
  created() {
    this.getTableColumn();
    this.queryStates();
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true,
    };
  },
  methods: {
    // 状态数据
    queryStates() {
      queryWorkState().then((res) => {
        if (res.success) {
          this.status = EnumToArray(res.data).filter(
            (item) =>
              item.value == "SAVED" ||
              item.value == "DELETED" ||
              item.value == "REVIEWED"
          );
        }
      });
    },
    [CRUD.HOOK.afterRefresh](crud) {},
    // 新增或编辑前
    add() {
      let query = {id: null};
      if(this.$store.state.tagsView.visitedViews.find(item => item.name == 'SurplusReceipt')){
        this.$message.warning('单据已经打开!')
      }else{
        this.$router.push({name:'SurplusReceipt', query})
      }
      // this.layerId = this.$layer.iframe({
      //   content: {
      //     content: AddEditReview,
      //     parent: this,
      //     data: {
      //       layerId: this.layerId,
      //     },
      //   },
      //   area: defaultWindowSize(),
      //   title: "新增节余料",
      //   shade: true,
      //   shadeClose: false,
      //   offset: iframeLocation(),
      //   maxmin: false,
      //   resize: true,
      //   end: () => {
      //     this.crud.toQuery();
      //   },
      // });
    },
    check(row) {
      let query = {id: row.id};
      if(this.$store.state.tagsView.visitedViews.find(item => item.name == 'SurplusReceipt')){
        this.$message.warning('单据已经打开!')
      }else{
        this.$router.push({name:'SurplusReceipt', query})
      }
    },
    // 获取列配置
    getTableColumn() {
      surplus.getTable().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },
    async del(row) {
      this.$confirm("是否删除", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(async () => {
        const res = await surplus.del(row.id);
        if (res.success) {
          this.crud.toQuery();
        }
      });
    },
  },
};
</script>
<style scoped lang="scss"></style>
