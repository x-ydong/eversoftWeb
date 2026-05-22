<template>
  <div style="width: 100%; padding: 15px">
    <div class="buttons">
      <el-button
        type="primary"
        size="mini"
        icon="el-icon-plus"
        @click="add"
        v-if="pageType != 'CRMInvoice'"
        >新建</el-button
      >
    </div>
    <div>
      <el-table
        :loading="loading"
        :data="tableData"
        height="500px"
        border
        style="width: 100%"
      >
        <el-table-column type="index" align="center" width="50" label="序号" />

        <el-table-column prop="project" align="center" label="付款项目">
          <template slot-scope="scope">
            <el-input
              placeholder="请输入"
              v-model="scope.row.project"
              :disabled="pageType == 'CRMInvoice'"
            >
            </el-input>
          </template>
        </el-table-column>

        <el-table-column
          prop="time"
          align="center"
          width="160"
          label="付款时间"
        >
          <template slot-scope="scope">
            <el-date-picker
              :disabled="pageType == 'CRMInvoice'"
              v-model="scope.row.time"
              type="date"
              style="width: 100%"
              value-format="yyyy-MM-dd HH:mm:ss"
            />
          </template>
        </el-table-column>

        <el-table-column prop="project" align="center" label="付款金额">
          <template slot-scope="scope">
            <el-input
              placeholder="请输入"
              v-model="scope.row.payAmount"
              :disabled="pageType == 'CRMInvoice'"
            >
            </el-input>
          </template>
        </el-table-column>

        <el-table-column
          prop="project"
          align="center"
          label="付款方式"
          width="300"
        >
          <template slot-scope="scope">
            <el-input
              placeholder="请输入"
              v-model="scope.row.name"
              :disabled="pageType == 'CRMInvoice'"
            >
            </el-input>
          </template>
        </el-table-column>

        <el-table-column prop="project" align="center" label="回款金额">
          <template slot-scope="scope">
            <el-input
              placeholder="请输入"
              v-model="scope.row.receiveAmount"
              :disabled="pageType != 'CRMInvoice'"
            >
            </el-input>
          </template>
        </el-table-column>

        <el-table-column fixed="right" align="center" width="90" label="操作">
          <template slot-scope="scope">
            <el-button
              type="primary"
              :loading="scope.row.loading"
              size="mini"
              @click="save(scope.row)"
              >保存</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <div class="footer">
        <el-button @click="close"> 关闭 </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import moment from "moment";
import { geList, save } from "@/api/crm/payStyle";
export default {
  props: {
    // CRM/订单模块取值：列表id
    // CRM/开票模块取值：列表中orderId
    formId: {
      type: String,
    },
    // 区分来自那个模块
    pageType: {
      type: String,
    },
    layerid: {
      type: String,
      default: null,
    },
  },
  data() {
    return {
      loading: false,
      tableData: [],
      page: {
        size: 10,
        current: 1,
      },
      total: null,
      options: [],
    };
  },
  created() {
    this.getData();
  },
  methods: {
    async getData() {
      this.loading = true;
      const res = await geList(this.formId);
      if (res.success) {
        res.data.content.forEach((item) => {
          item.loading = false;
        });
        this.tableData = res.data.content;
        this.loading = false;
      } else {
        this.loading = false;
      }
    },
    handleSizeChange(val) {
      this.page.size = val;
      this.getdatas();
    },
    handleCurrentChange(val) {
      this.page.current = val;
      this.getdatas();
    },
    add() {
      this.tableData.push({
        id: "",
        name: "",
        payAmount: 0,
        pid: this.formId,
        project: "",
        receiveAmount: 0,
        time: "",
      });
    },
    async save(row) {
      if (!row.time) {
        this.$message.warning("请选择日期!");
        return;
      }
      if (!this.formId) {
        this.$message.warning("此订单不存在");
        return;
      }
      row.loading = true;
      const res = await save(row);
      if (res.success) {
        this.$message.success("保存成功!");
        row.loading = false;
        this.getData();
      } else {
        row.loading = false;
      }
    },
    close() {
      this.$layer.close(this.layerid);
    },
  },
};
</script>

<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15px;
}
.footer {
  margin-top: 15px;
  display: flex;
  justify-content: end;
}
</style>
