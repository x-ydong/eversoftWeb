<template>
  <div class="app-container">
    <div class="dynamicForm">
      <el-select
        v-model="query.customerTypeId"
        size="mini"
        class="filter-item"
        style="width: 180px"
        clearable
        @visible-change="cusTypeChange"
      >
        <el-option
          v-for="item in customers"
          :key="item.key"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <DateRangePicker
        v-model="query.gmtCreate"
        class="date-item"
        size="mini"
      />
      <el-input
        size="mini"
        v-model="query.blurry"
        clearable
        placeholder="输入名称或者描述搜索"
        style="width: 200px"
        class="filter-item"
        @keyup.enter.native="crud.toQuery"
      />
      <rrOperation />

      <!-- 表格列组件 -->
      <!-- <columnEditor :table-column="tableColumn" /> -->

      <el-table
        ref="table"
        v-loading="crud.loading"
        highlight-current-row
        style="width: 100%"
        :data="crud.data"
        @selection-change="crud.selectionChangeHandler"
      >
        <el-table-column type="selection" width="55"> </el-table-column>
        <template v-for="(item, index) in tableColumn">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            :width="item.width"
            :show-overflow-tooltip="true"
          >
          </el-table-column>
        </template>
        <el-table-column />
      </el-table>

      <!--分页组件-->
      <div>
        <pagination />
        <div>
          <el-button size="mini" @click="() => this.$layer.close(layerid)"
            >取 消</el-button
          >
          <el-button type="primary" size="mini" @click="chooseConfirm"
            >确 定</el-button
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import bus from "@/utils/bus";
import DateRangePicker from "@/components/DateRangePicker";
import columnEditor from "@/components/ColumnEditor";
import CRUD, { presenter, header, form, crud } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import crudOperation from "@crud/CRUD.operation";
import pagination from "@crud/Pagination";
import * as circulatePpaper from "@/api/warehouse/circulatePpaper";
import { getCustomer } from "@/api/base/material";
export default {
  name: "BorrowingPaper",
  components: {
    DateRangePicker,
    pagination,
    rrOperation,
    crudOperation,
    columnEditor,
  },
  props: {
    layerid: {
      type: String | Number,
    },
  },
  data() {
    return {
      tableColumn: [],
      customers: [],
    };
  },
  cruds() {
    return CRUD({
      title: "借纸",
      url: "/erp/circulatePaper/queryBorrowPaper",
    });
  },
  mixins: [presenter(), header(), crud()],
  mounted() {
    this.getTableConfig();
  },
  methods: {
    chooseConfirm() {
      console.log(this.crud.selections, "this.crud");

      // 判断是否选中
      if (this.crud.selections == 0) {
        this.$message.warning("未选中数据!");
      } else {
        bus.$emit("selectReceiptData", this.crud.selections);
        this.$layer.close(this.layerid);
      }
    },
    async cusTypeChange(e) {
      const res = await getCustomer();
      this.customers = res.data.content;
    },

    async getTableConfig() {
      const res = await circulatePpaper.getBorrowTable();
      this.tableColumn = res.data.content;
    },
  },
};
</script>

<style lang="scss" scoped></style>
