<template>
  <div class="app-container">
    <el-input
      placeholder="请输入内容"
      @input="searchFilter"
      v-model="value"
      ref="search"
      @keyup.enter.native="selectFirst"
    ></el-input>
    <el-table :data="tableData" style="width: 100%">
      <el-table-column
        prop="label"
        :label="elTableColumnLabel"
        width="180"
      ></el-table-column>
      <el-table-column label="操作" width="130px" align="center" fixed="right">
        <template slot-scope="scope">
          <el-button @click="loactionDialog(scope.row)">选择</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import bus from "@/utils/bus";
export default {
  name: "Archive",
  props: {
    // 本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
    inportTableData: {
      type: Array,
      default: () => [],
    },
    elTableColumnLabel: {
      type: String,
      default: "列1",
    },
    busEmitName: {
      type: String,
      required: true,
    },
  },
  components: {},
  data() {
    return {
      tableColumn: [],
      tableData: [],
      copytableData: [],
      value: "",
    };
  },
  created() {},
  mounted() {
    this.$nextTick(() => {
      this.$refs["search"].focus();
      this.tableData = this.inportTableData;
      this.copytableData = this.inportTableData;
    });
  },
  methods: {
    searchFilter(val) {
      if (!val) {
        this.tableData = this.copytableData;
      }
      this.tableData = this.copytableData.filter(
        (item) => item.label.indexOf(val) > -1
      );
    },
    selectFirst() {
      if (this.tableData.length < 1) {
        this.$message.warning("无数据选择");
        return;
      }
      bus.$emit("dialogBusEmit", {
        ...this.tableData[0],
        busEmitName: this.busEmitName,
      });
      this.$layer.close(this.layerid);
    },
    loactionDialog(row) {
      bus.$emit("dialogBusEmit", {
        ...row,
        busEmitName: this.busEmitName,
      });
      this.$layer.close(this.layerid, this.elTableColumnLabel);
    },
  },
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
