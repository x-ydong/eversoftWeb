<template>
  <div style="width: 100%; padding: 15px">
    <div class="buttons">
      <el-button type="primary" size="mini" icon="el-icon-plus" @click="add"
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
        <el-table-column prop="date" align="center" width="160" label="日期">
          <template slot-scope="scope">
            <el-date-picker
              v-model="scope.row.date"
              type="date"
              style="width: 100%"
              value-format="yyyy-MM-dd"
            />
          </template>
        </el-table-column>
        <el-table-column prop="formId" align="center" width="120" label="跟进形式">
          <template slot-scope="scope">
            <el-select v-model="scope.row.formId" placeholder="请选择">
              <el-option
                v-for="item in options"
                :key="item.key"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="message" align="center" label="动作内容">
          <template slot-scope="scope">
            <el-input
              type="textarea"
              :autosize="{ minRows: 2}"
              placeholder="请输入"
              v-model="scope.row.message" 
            >
            </el-input>
          </template>
        </el-table-column>
        <el-table-column prop="remark" align="center" label="结果">
          <template slot-scope="scope">
            <el-input
              type="textarea"
              :autosize="{ minRows: 2}"
              placeholder="请输入"
              v-model="scope.row.remark"
            >
            </el-input>
          </template>
        </el-table-column>
        <el-table-column fixed="right" align="center" width="90" label="操作">
          <template slot-scope="scope">
            <el-button type="primary" :loading="scope.row.loading" size="mini" @click="save(scope.row)">保存</el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- <el-pagination
        style="margin-top: 15px"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="page.current"
        :page-sizes="[5, 10, 15, 20]"
        :page-size="page.size"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      >
      </el-pagination> -->
      <div class="footer">
        <el-button @click="close"> 关闭 </el-button>
      </div>
    </div>
  </div>
</template>

<script>
import moment from "moment"
import { getFollow, saveFollow,getFollowShape } from "@/api/crm/chance";
export default {
  props: {
    formId: {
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
    this.getFollowShape()
  },
  methods: {
    async getFollowShape(){
      const res = await getFollowShape()
      if(res.success){
        this.options = res.data.content
      }
    },
    async getData() {
      this.loading = true;
      const res = await getFollow(this.formId);
      if (res.success) {
        res.data.content.forEach(item => {
          item.loading = false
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
        chanceId: this.formId,
        date: moment().format("YYYY-MM-DD"),
        form: "",
        formId: "",
        gmtCreate: "",
        gmtModified: "",
        id: "",
        message: "",
        remark: "",
      });
    },
    async save(row) {
      if(!row.date){
        return this.$message.warning('请选择日期!')
      }
      row.loading = true
      const res = await saveFollow(row);
      if (res.success) {
        this.$message.success("保存成功!");
        row.loading = false
        this.getData();
      }else{
        row.loading = false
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
