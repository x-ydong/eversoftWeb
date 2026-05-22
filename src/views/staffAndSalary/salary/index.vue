<template>
  <div class="mainDiv">
    <div class="firstDiv">
      <el-form
        :inline="true"
        :model="beginForm"
        label-width="100px"
        size="small"
        style="margin-top: 20px; display: flex"
      >
        <el-form-item label="查询日期">
          <el-date-picker
            v-model="beginForm.beginDate"
            type="date"
            :placeholder="lookthistime"
            format="yyyy 年 MM 月"
            value-format="yyyy-MM-dd"
            @change="confirmPeriod"
          ></el-date-picker>
        </el-form-item>
      </el-form>

      <el-table
        :data="treeData"
        stripe
        @current-change="handleCurrentChange"
        style="width: 100%; margin-top: 10px"
      >
        <el-table-column prop="job.name" label="岗位" width="100">
        </el-table-column>
        <el-table-column prop="number" label="岗位人数" width="160">
        </el-table-column>
        <el-table-column prop="registerNumber" label="已统计人数" width="160">
        </el-table-column>

        <el-table-column prop="unRegisterNumber" label="未统计人数">
        </el-table-column>
      </el-table>
    </div>
    <div style="width: 60%; margin: 0px 50px">
      <el-row>
        <el-table
          :data="tableData"
          stripe
          style="width: 100%; margin-top: 10px"
        >
          <el-table-column prop="name" label="姓名" width="100">
          </el-table-column>
          <el-table-column prop="workNo" label="工号" width="160">
          </el-table-column>
          <el-table-column prop="payable" label="应发工资" width="160">
          </el-table-column>

          <el-table-column prop="paidWages" label="实发工资"> </el-table-column>
          <el-table-column fixed="right" label="操作" width="100">
            <template v-slot="scope">
              <el-button icon="el-icon-edit" @click="onclick(scope.row)" type="primary" size="mini"
                >编辑</el-button
              >
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <el-pagination
          @current-change="handleCurrentChanges"
          :page-sizes="[10, 20, 50]"
          :page-size="10"
          layout="total, sizes, prev, pager, next"
          :total="totalElements"
        >
        </el-pagination>
      </el-row>
    </div>
  </div>
</template>

<script>
import * as setFilesApi from "@/api/warehouse/salary";
import salarylist from "./salarylist";
import { iframeLocation } from "@/utils/index.js";
export default {
  data() {
    return {
      idyes:'',
      all: true,
      current: 1,
      totalElements: 0,
      jobid: null,
      beginForm: {
        beginDate: null,
      },
      lookthistime: "选择日期",

      treeData: [],
      tableData: [],
    };
  },
  methods: {
    handleCurrentChanges(val) {
      this.current = val;
      if (this.all === true) {
        this.getright(val);
      } else {
        this.getrightlist(this.jobid, val);
      }
    },
    //获取时间
    thistime() {
      setFilesApi
        .defaultTime()
        .then((res) => {
          if (res.success) {
            var year = res.data.content.year;
            var month = res.data.content.month;
            var date = 1;
            var time = "";
            time = year + "-" + month + "-" + date;
            this.beginForm.beginDate = time;
            this.getJobStatistics(time);
          }
        })
        .catch(() => {});
    },
    confirmPeriod() {
      // console.log(this.beginForm.beginDate);
      if (this.beginForm.beginDate === null) {
        this.$message.error("请先输入启用日期");
        return false;
      }
      this.getJobStatistics(this.beginForm.beginDate);
      // console.log(this.beginForm.beginDate, "时间");
    },
    //编辑
    onclick(e) {
      let a = {};
      let time = { time: this.beginForm.beginDate };
      Object.assign(a, e, time);

      this.$layer.iframe({
        content: {
          content: salarylist,
          parent: this,
          data: {
            formData: a,
          },
        },
        area: ["900px", "650px"],
        title: "工资设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650),
        backgroundColor: "#eee",
        end: () => {
          this.getJobStatistics(this.beginForm.beginDate);
          if (this.idyes) {
            this.getrightlist(this.idyes)
          }else{
            this.getright()
          }
        }
      });
    },
    handleCurrentChange(val) {
      this.getrightlist(val.job.id);
      this.jobid = val.job.id;
    },
    //根据左边获取右边的数据
    getrightlist(id) {
      this.idyes=id
      // console.log(this.beginForm.beginDate);
      setFilesApi
        .right(id, this.current,this.beginForm.beginDate)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data.content;
            this.totalElements = res.data.totalElements;
          }
        })
        .catch(() => {});
    },
    //获取左边的数据
    getJobStatistics(time) {
      setFilesApi
        .JobStatistics(time)
        .then((res) => {
          if (res.success) {
            this.treeData = res.data.content;
            this.getright()
          } else {
            this.$message.error("失败");
          }
        })
        .catch(() => {});
    },
    //获取右边的数据
    getright() {
      let data={
        current:this.current,
        time:this.beginForm.beginDate
      }
      setFilesApi
        .rightlist(data)
        .then((res) => {
          if (res.success) {
            // console.log(res,1234564);
            this.tableData = res.data.content;
            this.totalElements = res.data.totalElements;
            this.jobid = res.data.content[0].jobId;
          }
        })
        .catch(() => {});
    },
  },
  
  mounted() {
    this.getright();
    this.thistime();
  },
};
</script>

<style lang="scss" scoped>
.mainDiv {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  padding: 20px;
  height: 85vh;
}
.firstDiv {
  width: 35%;
  text-align: right;
  color: #999999;
  flex-shrink: 0;
  border: 1px solid #dcdfe6;
  overflow: scroll;
}
.bothSides {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
</style>