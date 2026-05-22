<template>
  <div class="mainDiv">
    <div class="firstDiv">
      <el-tree
        ref="tree"
        :data="treeData"
        highlight-current
        node-key="id"
        :default-expanded-keys="[1]"
        :props="defaultProps"
        @node-click="handleNodeClick"
      ></el-tree>
    </div>
    <div style="width: 80%; margin:0px 50px">
      <el-row type="flex" justify="space-between">
        <el-col :span="18">
          <el-form
            :inline="true"
            :model="beginForm"
            label-width="100px"
            size="small"
            style="margin-top:20px"
          >
            <el-form-item label="会计期间设置">
              <el-radio-group
                v-model="beginForm.periodType"
                :disabled="beginForm.status"
              >
                <el-radio label="按自然月"></el-radio>
                <el-radio label="按日期结转"></el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="启用日期">
              <el-date-picker
                v-model="beginForm.beginDate"
                type="date"
                placeholder="选择日期"
                format="yyyy 年 MM 月 dd 日"
                value-format="yyyy-MM-dd"
                :readonly="beginForm.status"
              ></el-date-picker>
            </el-form-item>
            <el-form-item>
              <el-button
                v-if="!beginForm.status"
                type="primary"
                @click="confirmPeriod"
                >确定</el-button
              >
            </el-form-item>
          </el-form>
        </el-col>
        <el-col :span="6">
          <el-form :inline="true" size="small" style="margin-top:20px">
            <el-form-item>
              <el-button
                type="primary"
                :loading="btnLoading"
                @click="settleAccount"
                >月末结账</el-button
              >
              <el-button
                type="primary"
                :loading="btnLoading"
                @click="cancelSettleAccount"
                >取消结账</el-button
              >
            </el-form-item>
          </el-form>
        </el-col>
      </el-row>

      <el-row>
        <el-table :data="tableData" stripe style="width: 100%; margin-top:10px">
          <el-table-column label="序号" type="index" width="100">
          </el-table-column>
          <el-table-column prop="year" label="会计年度" width="160">
          </el-table-column>
          <el-table-column prop="period" label="会计期间" width="160">
          </el-table-column>
          <el-table-column prop="startDate" label="起始日期" width="160">
          </el-table-column>
          <el-table-column prop="endDate" label="结束日期" width="160">
          </el-table-column>
          <el-table-column prop="state" label="是否结账">
            <template v-slot="scope">
              <el-checkbox
                v-model="scope.row.state"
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
import * as settleAccountsApi from "@/api/warehouse/settleAccounts";
export default {
  data() {
    return {
      treeData: [
        {
          id: 1,
          label: "会计年份",
          children: []
        }
      ],
      defaultProps: {
        children: "children",
        label: "label"
      },
      beginForm: {
        periodType: "按自然月", //按日期结转  按自然月
        status: false, //是否启用标志
        beginDate: null
      },
      tableData: [],
      handleYears: "",
      btnLoading: false
    };
  },
  methods: {
    handleNodeClick(e) {
      this.handleYears = Number(e.label);
      this.getPeriods(e.label);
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
          type: "warning"
        }
      )
        .then(() => {
          this.savePeriod();
        })
        .catch(() => {});
    },
    getYears() {
      settleAccountsApi
        .findYear()
        .then(res => {
          if (res.success) {
            if (res.data.content.length === 0) {
              this.beginForm.status = false;
            } else {
              this.beginForm.status = true;
              let children = [];
              for (let i = 0; i < res.data.content.list.length; i++) {
                children.push({
                  id: res.data.content.list[i],
                  label: res.data.content.list[i]
                });
              }
              if (res.data.content.date === null) {
                this.beginForm.status = false;
              } else {
                this.beginForm.status = true;
                this.beginForm.beginDate = res.data.content.date;
                if (res.data.content.type === "非自然月") {
                  this.beginForm.periodType = "按日期结转";
                } else {
                  this.beginForm.periodType == "按自然月";
                }
              }
              this.treeData[0].children = children;
              const date = new Date();
              this.getPeriods(this.handleYears || date.getFullYear());
              this.$nextTick(() => {
                this.$refs.tree.setCurrentKey(
                  this.handleYears || date.getFullYear()
                );
              });
            }
          }
        })
        .catch(() => {});
    },
    getPeriods(year) {
      settleAccountsApi
        .findByYear(year)
        .then(res => {
          if (res.success) {
            for (let i = 0; i < res.data.content.length; i++) {
              let item = res.data.content[i];
              if (item.state) {
                item.state = true;
              } else {
                item.state = false;
              }
              item.startDate = item.startDate.substr(0, 10);
              item.endDate = item.endDate.substr(0, 10);
            }
            this.tableData = res.data.content;
          }
        })
        .catch(() => {});
    },
    savePeriod() {
      let type = "自然月";
      if (this.beginForm.periodType === "按自然月") {
        type = "自然月";
      } else {
        type = "非自然月";
      }
      let params = { date: this.beginForm.beginDate, typeEnum: type };
      settleAccountsApi
        .savePeriod(params)
        .then(res => {
          if (res.success) {
            this.beginForm.status = true;
            this.getYears();
          } else {
            this.$message.error("启用日期保存失败");
          }
        })
        .catch(() => {});
    },
    settleAccount() {
      this.btnLoading = true
      if (this.beginForm.status == false) {
        this.$message.warning("会计期间还未启用");
        return false;
      }
      settleAccountsApi
        .settleAccount()
        .then(res => {
          if (res.success) {
            this.getYears();
            this.btnLoading = false
          } else {
            this.$message.error("库存结转失败");
            this.btnLoading = false
          }
        })
        .catch(() => {
          this.btnLoading = false
        });
    },
    cancelSettleAccount() {
      this.btnLoading = true
      if (this.beginForm.status == false) {
        this.$message.warning("会计期间还未启用");
        return false;
      }
      settleAccountsApi
        .cancelSettleAccount()
        .then(res => {
          if (res.success) {
            this.getYears();
            this.btnLoading = false
          } else {
            this.$message.error("取消库存结转失败");
            this.btnLoading = false
          }
        })
        .catch(() => {
          this.btnLoading = false
        });
    }
  },
  mounted() {
    this.getYears();
  }
};
</script>

<style>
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
