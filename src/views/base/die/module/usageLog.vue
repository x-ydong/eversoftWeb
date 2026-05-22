<template>
  <div>
    <el-table
      ref="singleTable"
      :data="tableData"
      highlight-current-row
      style="width: 100%"
    >
      <el-table-column type="index" width="50"> </el-table-column>
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          label-class-name="test"
          :width="item.width"
          align="center"
        >
        </el-table-column>
      </template>
    </el-table>
    <!-- <columnEditor :table-column="tableColumn" style=" position: absolute;top:0;"/> -->
    <!-- :current-page.sync="currentPage2" -->
    <el-pagination
      :page-sizes="[10, 20, 30, 50]"
      layout="sizes, prev, pager, next"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    >
    </el-pagination>
  </div>
</template>

<script>
import material from "@/api/base/material";
import columnEditor from "@/components/ColumnEditor";
export default {
  props: {
    dieId: {
      type: String,
      default: null,
    },
  },
  components: {
    columnEditor,
  },
  data() {
    return {
      tableColumn: [],
      tableData: [],
      currentRow: null,
      total: 0,
      query: {
        size: 10,
        current: 1,
      },
    };
  },
  mounted() {
    this.getTableColumn();
    this.getTableData();
  },
  methods: {
    handleSizeChange(val) {
      this.query.size = val;
      this.getTableData();
    },
    handleCurrentChange(val) {
      this.query.current = val;
      this.getTableData();
    },
    async getTableColumn() {
      const res = await material.dieRecordColumn();
      console.log(res.data.content, "#$#$");
      this.tableColumn = res.data.content;
    },
    async getTableData() {
      const res = await material.dieRecordGet({
        ...this.query,
        dieId: this.dieId,
      });
      console.log(res.data, 4343);
      this.tableData = res.data.content;
      this.total = res.data.totalElements;
    },
  },
};
</script>

<style lang="scss" scoped>
// a{
//   position: absolute;
// }
</style>
