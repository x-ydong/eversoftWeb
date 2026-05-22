<template>
  <div class="app-container">
    <el-input
      placeholder="请输入内容"
      @input="searchFilter"
      v-model="value"
    ></el-input>
    <el-table :data="tableDataComponent" style="width: 100%">
      <el-table-column
        prop="label"
        label="库位名称"
        width="180"
      ></el-table-column>
      <el-table-column label="操作" width="130px" align="center" fixed="right">
        <template slot-scope="scope">
          <el-button @click="loactionDialog(scope.row)">选择</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!--表格渲染-->
  </div>
</template>

<script>
import * as TransVoucherApi from "@/api/warehouse/transVoucher";
import bus from "@/utils/bus";
export default {
  name: "Archive",
  props: {
    // 本弹窗的id
    layerid: {
      type: String,
      default: ""
    },
    tableData: {
      type: Array,
      default: ""
    },
    inLocationNamesCopy: {
      type: Array,
      default: ""
    }
  },
  components: {},
  data() {
    return {
      value: "",
      tableDataComponent: [],
      copytableDataComponent: []
    };
  },
  mounted(){
    this.tableDataComponent = this.tableData 
    this.copytableDataComponent = this.inLocationNamesCopy  
  },
  methods: {
    searchFilter(val) {
      if (!val) {
        this.tableDataComponent = this.copytableDataComponent;
      }
      this.tableDataComponent = this.copytableDataComponent.filter(
        item => item.label.indexOf(val) > -1
      );
    },
    loactionDialog(row) {
      bus.$emit("loactionDialog", row);
      this.$layer.close(this.layerid);
    }
  }
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
::v-deep .el-table__header {
  .cell {
    min-width: 40px;
    word-break: keep-all;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
</style>
