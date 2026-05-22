<template>
  <div>
    <div>
      <el-table
        :cell-style="rowStyle"
        :data="tableData"
        :span-method="objectSpanMethod"
        :header-cell-style="{ 'text-align': 'center' }"
        border
        style="width: 100%"
        max-height="500"
      >
        <!-- <el-table-column prop="id" label="id" width="180"> </el-table-column> -->
        <el-table-column prop="name" label="部件名称" width="180">
        </el-table-column>
        <el-table-column prop="project" label="项目"> </el-table-column>
        <el-table-column prop="atPresent" label="计划数"> </el-table-column>
        <el-table-column prop="checkout" label="核验数"> </el-table-column>
        <el-table-column label="核验结果">
          <template slot-scope="scope">
            <span style="color: red">{{ scope.row.checkoutRes }}</span>
          </template>
          <!-- <template ></template> -->
        </el-table-column>
      </el-table>
      <div class="footer">
        <h2>请核对以上校验结果，确认是否审核?</h2>
        <div>
          <el-button type="primary" @click="cancel">取消</el-button>
          <el-button type="success" @click="confirm">确定</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "VerifyWork",
  props: {
    isU: {
      type: Boolean,
      default: false,
    },
    tableData: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      //tableData: [
      // {
      //   id: "部件id",
      //   name: "部件名称",
      //   project:计划数,
      //   atPresent: 核验数,
      //   checkout: "核验结果"
      // },
      //],
      spanArr: [], //存放需要合并的行
      pos: "", //需要合并行下标
    };
  },
  created() {},
  mounted() {
    this.getSpanArr(this.tableData);
  },
  methods: {
    rowStyle() {
      return "text-align:center";
    },
    cancel() {
      this.$emit("cancel");
    },
    confirm() {
      this.$emit("confirm");
    },
    getSpanArr(data) {
      this.spanArr = []; // tip: 后台获取完成数据后，一定要重置spanArr=[],避免出现合并混乱！！！！！
      for (let i = 0; i < data.length; i++) {
        // 当为第一行时
        if (i === 0) {
          this.spanArr.push(1);
          this.pos = 0;
        } else {
          // 判断当前值是否与上一行的【名称】相等，相等则进行合并
          if (data[i].id === data[i - 1].id) {
            this.spanArr[this.pos] += 1; // 合并单元格：合并的行数 +1
            this.spanArr.push(0); // 0代表单元格是不需要显示, 已经被合并的单元格
          } else {
            this.spanArr.push(1); // 1代表当前这行的数据需要被显示
            this.pos = i;
          }
        }
      }
    },
    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      if (columnIndex === 0) {
        const _row = this.spanArr[rowIndex];
        const _col = _row > 0 ? 1 : 0;
        // debugger
        return {
          rowspan: _row,
          colspan: _col,
        };
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.footer {
  text-align: center;
}
</style>
