<template>
  <div style="width: 100%; height: 90%">
    <div class="head"></div>
    <el-table
      ref="multipleTable"
      :data="tableData"
      tooltip-effect="dark"
      style="width: 100%"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55"> </el-table-column>
      <el-table-column label="部件名称" width="120" show-overflow-tooltip>
        <template>
          <span>{{ workPartName }}</span>
        </template>
      </el-table-column>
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

      <el-table-column label="完工公斤">
        <template slot-scope="scope">
          <span>
            <el-input
              :disabled="state === 'FINISHED'"
              size="mini"
              placeholder="请输入内容"
              v-model="scope.row.finishKgNumber"
            ></el-input>
          </span>
        </template>
      </el-table-column>

      <el-table-column label="完工分切数">
        <template slot-scope="scope">
          <span>
            <el-input
              :disabled="state === 'FINISHED'"
              size="mini"
              placeholder="请输入内容"
              v-model="scope.row.finishPaperNumber"
            ></el-input>
          </span>
        </template>
      </el-table-column>

      <el-table-column label="完工复卷数">
        <template slot-scope="scope">
          <span>
            <el-input
              :disabled="state === 'FINISHED'"
              size="mini"
              placeholder="请输入内容"
              v-model="scope.row.finishRollNumber"
            ></el-input>
          </span>
        </template>
      </el-table-column>
      <el-table-column fixed="right" label="操作" width="100">
        <template slot-scope="scope">
          <el-button
            size="mini"
            @click="record(scope.row.pid)"
            type="success"
            :disabled="scope.row.state"
            >记录</el-button
          >
          <!-- <el-button
            size="mini"
            @click="handleOk(scope.row)"
            type="primary"
            :disabled="scope.row.state"
            >确认</el-button
          > -->
        </template>
      </el-table-column>
    </el-table>
    <span class="okstyle">
      <el-button type="primary" size="mini" @click="handleOk()"
        >确 定</el-button
      >
    </span>
    <el-dialog
      title="回单记录"
      :visible.sync="dialogVisible"
      append-to-body
      width="50%"
      :before-close="closedialog"
    >
      <reject :rejectid="rejectid" :dialogVisible="dialogVisible"></reject>
    </el-dialog>
  </div>
</template>

<script>
import * as crudMat from "@/api/paperWork/rollCut";
import reject from "./reject";
export default {
  components: {
    reject,
  },
  props: {
    state: {
      type: String,
      default: "",
    },
    id: {
      type: String,
      default: "",
    },
    workPartName: {
      type: String,
      default: "",
    },
    layerid: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      dialogVisible: false,
      tableData: [],
      multipleSelection: [],
      rejectid: "",
      savedata: [],
    };
  },
  mounted() {
    this.getdata();
  },

  methods: {
    closedialog(done) {
      this.getdata();
      done();
    },
    handleSelectionChange(val) {
      this.savedata = val;
    },
    //记录
    record(id) {
      this.rejectid = id;
      this.dialogVisible = true;
    },
    //确定
    handleOk() {
      // console.log(item);
      if (this.savedata.length == 0) {
        this.$message.warning("请勾选");
        return;
      }
      this.savedata.forEach((item) => {
        if (
          item.finishRollNumber == 0 &&
          item.finishPaperNumber == 0 &&
          item.finishKgNumber == 0
        ) {
          this.$message.warning("填写不能全部为0");
          return;
        }
      });
      crudMat.okSave(this.savedata).then((res) => {
        if (res.success) {
          // this.$layer.close(this.layerid)
          this.getdata();
          this.$message.success("成功");
        }
      });
    },
    getdata() {
      // this.tableData=[{rollSize:'前端加的测试用品'}]
      crudMat
        .getRc(this.id)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data.content;
          }
        })
        .catch(() => {});
    },
    toggleSelection() {
      this.$refs.multipleTable.clearSelection();
      this.$layer.close(this.layerid);
    },
    // okChange() {
    //   bus.$emit("selectHistroyData",this.multipleSelection)
    //   this.$layer.close(this.layerid);
    // },
  },
};
</script>

<style lang="scss" scoped>
.head {
  margin: 10px 0 0 10px;
}
.center {
  position: absolute;
  bottom: 20px;
  widows: 100%;
  margin-left: 45%;
}
.okstyle {
  position: absolute;
  bottom: 20px;
  right: 35px;
}
</style>>