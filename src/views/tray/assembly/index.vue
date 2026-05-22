<template>
  <div class="app-container">
    <div class="head-container">
      <div>
        <el-input
          v-model="query.blurry"
          clearable
          size="small"
          placeholder="请输入你要搜索的内容"
          style="width: 200px"
          class="filter-item"
        />
        <date-range-picker v-model="query.gmtCreate" class="date-item" />
        <el-button
          class="filter-item"
          size="mini"
          type="success"
          icon="el-icon-search"
          @click="getTableData"
          >搜索</el-button
        >
        <el-button
          class="filter-item"
          size="mini"
          type="warning"
          icon="el-icon-refresh-right"
          @click="reset"
          >重置</el-button
        >
      </div>
    </div>

    <!-- <div class="head-container">
      <el-button
        class="filter-item"
        size="mini"
        type="primary"
        icon="el-icon-plus"
        @click="add"
        >新增</el-button
      >
    </div> -->

    <!--表格渲染-->
    <el-table :data="tableData" style="width: 100%">
      <el-table-column prop="code" label="拼盘编码"> </el-table-column>
      <el-table-column prop="name" label="拼盘名字"> </el-table-column>
      <el-table-column prop="size" label="拼盘尺寸"> </el-table-column>
      <el-table-column prop="weight" label="拼盘重量"> </el-table-column>
      <el-table-column prop="stintNumber" label="装盘数量限制"> </el-table-column>
      <el-table-column prop="stintWeight" label="转盘重量限制"> </el-table-column>
      <el-table-column prop="type" label="拼盘类型"> </el-table-column>
      <el-table-column prop="enable" label="是否启用">
          <template slot-scope="scope">{{scope.row.enable?'是':'否'}}</template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" width="70">
        <template slot-scope="scope">
          <div class="my-buttons">
            <el-button
              size="mini"
              icon="el-icon-view"
              @click="handleEdit(scope.row.id)"
              type="primary"
              >查看</el-button
            >
          </div>
        </template>
      </el-table-column>
    </el-table>

    <!--分页组件-->
    <el-pagination
      :current-page="query.current"
      :page-sizes="[10, 20, 30, 40, 50, 100]"
      :page-size="query.size"
      layout="total, prev, pager, next, sizes"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script>
import { getTableData } from "@/api/tray/assembly";
import AddEditReview from "./module/form";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import DateRangePicker from "@/components/DateRangePicker";
const defaultQuery = {
  blurry: "",
  gmtCreate: [],
  sort: ["id,desc"],
  current: 1,
  size: 10,
};
export default {
    components: { DateRangePicker },
  data() {
    return {
      tableData: [],
      query: {
        blurry: "",
        gmtCreate: [],
        sort: ["id,desc"],
        current: 1,
        size: 10,
      },
      loading: true,
      total: 0,
    };
  },

  mounted() {
    this.getTableData();
  },

  methods: {
    handleEdit(id) {
      this.$layer.iframe({
        content: {
          content: AddEditReview,
          parent: this,
          data: {
            id: id,
          },
        },
        area: defaultWindowSize(),
        title: "查看拼盘单",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        resize: true, // 允许拉伸
        backgroundColor: "#eee",
        end: () => {
          this.getTableData();
        },
      });
    },
    /* add() {
      this.$layer.iframe({
        content: {
          content: AddEditReview,
          parent: this,
          data: {
            id: null,
          },
        },
        area: defaultWindowSize(),
        title: "新增拼盘管理",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        resize: true, // 允许拉伸
        backgroundColor: "#eee",
        end: () => {
          this.getTableData();
        },
      });
    }, */
    //获取数据
    getTableData() {
      this.loading = true;
      let params=JSON.parse(JSON.stringify(this.query))
      if(!params.gmtCreate)params.gmtCreate=[]
      getTableData(params,params.size,params.current).then((res) => {
        this.loading = false;
        if (res.success) {
          this.tableData = res.data.content;
          this.total = res.data.totalElements;
        }
      });
    },
    //重置
    reset() {
      this.query = defaultQuery;
      this.getTableData();
    },

    handleCurrentChange(val) {
      this.query.current = val;
      this.getTableData();
    },

    handleSizeChange(val) {
      this.query.size = val;
      this.getTableData();
    },
  },
};
</script>
<style lang="scss" scoped>
.my-buttons {
  display: flex;
  justify-content: center;
  ::v-deep .el-button--mini {
    padding: 7px;
    margin-right: 5px;
  }
}
</style>
