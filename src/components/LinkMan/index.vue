<template>
  <div class="link">
    <el-table :data="linkMan" border :row-style="rowClass" @selection-change="selectionChange">
      <el-table-column type="selection" width="55"></el-table-column>
      <el-table-column property="linkman" label="联系人" align="center">
        <template slot-scope="scope">
          <span>{{ scope.row.linkman }}</span>
        </template>
      </el-table-column>
      <el-table-column property="tel" label="联系电话" align="center">
        <template slot-scope="scope">
          <span>{{ scope.row.tel }}</span>
        </template>
      </el-table-column>
    </el-table>
    <span class="dialog-footer">
      <el-button type="primary" @click="selectLink">确定</el-button>
    </span>
  </div>
</template>

<script>
import crudCustomer from "@/api/base/customer"
import bus from "@/utils/bus"
export default {
  name: "LinkMan",
  props: {
    linkMan: {
      type: Array,
      required: true,
    },
    //本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      //   编辑完点击保存√按钮的时候缓存当前行对象
      currentRow: {},
      selectData: [],
    }
  },
  methods: {
    selectLink() {
      if (this.selectData.length == 0) {
        this.$message.warning("未选中数据!")
      } else if (this.selectData.length > 1) {
        this.$message.warning("只能选择一条数据!")
      } else {
        bus.$emit("select_linkman", this.selectData)
        this.$layer.close(this.layerid)
      }
    },
    // 当前行样式回调--rowIndex:每一行的索引  根据currentRow中设置的标识去高亮行
    rowClass({ row, rowIndex }) {
      if (this.currentRow.error && rowIndex === this.currentRow.index) {
        return { background: "#ee5d084a" }
      }
      return ""
    },
    /**
     * selectionChange
     */
    selectionChange(val) {
      this.selectData = val
    },
  },
}
</script>

<style lang='scss' scoped>
.link {
  width: 100%;
  padding: 20px;
  ::v-deep .el-table--border {
    margin-bottom: 20px;
  }
  .dialog-footer {
    float: right;
  }
}
</style>
