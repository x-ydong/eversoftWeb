<template>
  <div class="mainDiv">
    <div class="firstDiv">
      <el-tree
        ref="tree"
        :data="treeData"
        highlight-current
        node-key="id"
        :default-expanded-keys="[0]"
        :props="defaultProps"
        @node-click="handleNodeClick"
      ></el-tree>
    </div>
    <div style="width: 80%; margin:0px 50px">
      <el-row
        type="flex"
        justify="space-between"
      >
        <el-col :span="18">
          <el-form
            :inline="true"
            :model="beginForm"
            label-width="100px"
            size="small"
            style="margin-top:20px"
          >
            
            <el-form-item label="启用归档">
              <el-date-picker
                v-model="beginForm.beginDate"
                type="date"
                :placeholder="lookthistime"
                format="yyyy 年 MM 月 dd 日"
                value-format="yyyy-MM-dd"
                :readonly="!beginForm.status"
              ></el-date-picker>
            </el-form-item>
            <el-form-item>
              <el-button
                v-if="beginForm.status"
                type="primary"
                @click="confirmPeriod"
              >确定</el-button>
            </el-form-item>
          </el-form>
        </el-col>
        <el-col :span="6">
          <el-form
            :inline="true"
            size="small"
            style="margin-top:20px"
          >
            <el-form-item>
              <el-button
                type="primary"
                @click="setFile"
              >月末归档</el-button>
              <el-button
                type="primary"
                @click="delFile"
              >取消归档</el-button>
            </el-form-item>
          </el-form>
        </el-col>
      </el-row>

      <el-row>
        <el-table
          :data="tableData"
          stripe
          style="width: 100%; margin-top:10px"
        >
          <el-table-column
            label="序号"
            type="index"
            width="100"
          >
          </el-table-column>
          <el-table-column
            prop="year"
            label="年度"
            width="160"
          >
          </el-table-column>
          <el-table-column
            prop="month"
            label="月份"
            width="160"
          >
          </el-table-column>
          
          <el-table-column
            prop="settlement"
            label="是否归档"
          >
            <template v-slot="scope">
              <el-checkbox
                v-model="scope.row.settlement"
                v-on:click.native.prevent
              ></el-checkbox>
            </template>
          </el-table-column>
        </el-table>
      </el-row>
    </div>
  </div>
</template>

<script>
import * as setFilesApi from "@/api/warehouse/wageArchive";
export default {
  data() {
    return {
      treeData: [
        {
          id:1,
          label: "年份",
          children: [],
        },
      ],
      defaultProps: {
        children: "children",
        label: "label",
      },
      beginForm: {
        status: false, //是否启用标志
        beginDate: null,
      },
      tableData: [],
      da:null,
      lookthistime:'选择日期'
    };
  },
  methods: {
    handleNodeClick(e) {
      if (e.label!='年份') {
      this.getPeriods(e.label);
      }
    },
    confirmPeriod() {
      if (this.beginForm.beginDate === null) {
        this.$message.error("请先输入启用日期");
        return false;
      }
      this.$confirm(
        "是否设置会计启用日期, 此操作不能取消, 是否确认继续",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(() => {
          this.settlement();
        })
        .catch(() => {});
    },
    //是否有数据
    getFind() {
      setFilesApi
        .find()
        .then((res) => {
          if (res.success) {
            if (res.data.content == true) {
              this.beginForm.status = false;
            } else {
              this.beginForm.status = true;
              }
          }
        })
        .catch(() => {});
    },
    //查找工资结算时间信息
    getPeriods(year) {
      setFilesApi
        .findByYear(year)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data.content;
          }
        })
        .catch(() => {});
    },
    //规定几月之前的数据不能更改
    settlement() {
      setFilesApi
        .settlement(this.beginForm.beginDate)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data.content;
          } else {
            this.$message.error("启用日期保存失败");
          }
        })
        .catch(() => {});
    },
    //月末归档
    setFile() {
      setFilesApi
        .setFile()
        .then((res) => {
          if (res.success) {
            this.tableData = res.data.content;
            this.getleft()
          } else {
            this.$message.error("月末归档失败");
          }
        })
        .catch(() => {});
    },
    //取消归档
    delFile() {
      setFilesApi
        .delFile()
        .then((res) => {
          if (res.success) {
            this.tableData = res.data.content;
          } else {
            this.$message.error("取消月末归档失败");
          }
        })
        .catch(() => {});
    },
    //左边表格的数据
    getleft(){
      setFilesApi
        .getYear()
        .then((res) => {
          if (res.success) {
            let children = [];
            for (let i = 0; i < res.data.content.length; i++) {
              children.push({
                  id:i,
                  label: res.data.content[i],
                });
              this.treeData[0].children = children;
            }
          } else {
            this.$message.error("失败");
          }
        })
        .catch(() => {});
    },
    //默认显示2021年的数据
    firstlook(){
      setFilesApi
        .findByYear(2021)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data.content;
          } else {
            this.$message.error("启用日期保存失败");
          }
        })
        .catch(() => {});
    },
    looktime(){
      setFilesApi
        .looktime()
        .then((res) => {
          if (res.success) {
            this.lookthistime=res.data.content
          }
        })
        .catch(() => {});
    }

  },
  mounted() {
    this.getleft();
    this.getFind();
    this.firstlook();
    this.looktime()
  },
};
</script>

<style scoped>
.mainDiv {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  padding: 20px;
  height: 85vh;
}
.firstDiv {
  width: 180px;
  text-align: right;
  color: #999999;
  flex-shrink: 0;
  border: 1px solid #dcdfe6;
}
.bothSides {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}
</style>