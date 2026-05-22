<template>
  <div>
    <el-table
      ref="multipleTable"
      :data="tableData"
      tooltip-effect="dark"
      style="width: 100%"
    >
      <el-table-column
        prop="cutSize"
        label="分切尺寸"
        width="120"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        prop="rollSize"
        label="复卷规格"
        width="120"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        prop="reqMaterNumber"
        label="要求米数"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        prop="reqKgNumber"
        label="要求公斤"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        prop="reqPaperNumber"
        label="要求分切数"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        prop="reqRollNumber"
        label="要求复卷数"
        show-overflow-tooltip
      >
      </el-table-column>

      <el-table-column
        label="完工公斤"
        prop="finishKgNumber"
        show-overflow-tooltip
      >
      </el-table-column>

      <el-table-column
        label="完工分切数"
        prop="finishPaperNumber"
        show-overflow-tooltip
      >
      </el-table-column>

      <el-table-column
        label="完工复卷数"
        prop="finishRollNumber"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column fixed="right" label="操作" width="100">
        <template slot-scope="scope">
          <el-button  icon="el-icon-document-remove"
            size="mini"
            type="danger"
            @click="handleDelete(scope.row.id)"
            >驳回</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <!-- <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :page-sizes="[10, 20, 30, 40, 50, 100]"
      layout="total, sizes, prev, pager, next"
      :total="10"
    >
    </el-pagination> -->
  </div>
</template>

<script>
import * as crudMat from "@/api/paperWork/rollCut";
export default {
  props: {
    rejectid: {
      type: String,
      default: "",
    },
    dialogVisible:{
			type: Boolean,
			default: false
    }
  },
  watch: {
    dialogVisible(val) {
      if (val==true) {
        this.gettabledate();
      }
    },
  },
  data() {
    return {
      dialogVisible: false,
      tableData: [],
      //   query: {
      //     blurry: "",
      //     gmtCreate: "",
      //     sort: ["id,desc"],
      //     current: 1,
      //     size: 10,
      //   },
    };
  },
  mounted() {
    this.gettabledate();
  },

  methods: {
    handleDelete(id) {
      crudMat.delRc(id).then((res) => {
        if (res.success) {
          this.gettabledate();
          this.$parent.getdata()
          this.$message.success("驳回成功");
        }
      });
    },
    gettabledate() {
      crudMat.rejecttable({ pid: this.rejectid }).then((res) => {
        if (res.success) {
          this.tableData = res.data.content;
        }
      });
    },
    // handleSizeChange(val) {
    //   this.query.size = val;
    //   this.gettabledate();
    //   //   console.log(`每页 ${val} 条`);
    // },
    // handleCurrentChange(val) {
    //   this.query.current = val;
    //   this.gettabledate();
    //   //   console.log(`当前页: ${val}`);
    // },
  },
};
</script>

<style>
</style>