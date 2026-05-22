<template>
  <div class="app-container">
    <div>
      <el-form :inline="true" :model="form" class="demo-form-inline">
        <el-form-item >
          <el-input
            placeholder="请输入同步数量"
            v-model="form.number"
            clearable
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-date-picker
            v-model="form.date"
            type="date"
            value-format="yyyy-MM-dd HH:mm:ss"
            placeholder="选择日期"
          >
          </el-date-picker>
        </el-form-item>
      </el-form>
    </div>
    <el-button
      type="primary"
      size="small"
      v-for="item in button"
      :key="item"
      @click="handleSync(item)"
      :loading="item.isLoading"
      >{{ item.name }}</el-button
    >
  </div>
</template>

<script>
import {
  setFHSyncCustomer,
  setFHSyncSupplier,
  setFHSyncDept,
  setFHSyncMaterialType,
  setFHSyncUser,
} from "@/api/order";
export default {
  name: "hotSync",
  data() {
    return {
      button: [
        {
          name: "同步客户",
          val: "customer",
          isLoading: false,
        },
        {
          name: "同步供应商",
          val: "supplier",
          isLoading: false,
        },
        {
          name: "同步物料类别",
          val: "materialType",
          isLoading: false,
        },
        {
          name: "同步部门",
          val: "dept",
          isLoading: false,
        },
        {
          name: "同步用户",
          val: "user",
          isLoading: false,
        },
      ],
      form: {
        number: "", // 同步数量
        date: "", //日期
      },
    };
  },
  methods: {
    async handleSync(key) {
      switch (key.val) {
        case "customer":
          key.isLoading = true;
          this.$message("数据同步中，请耐心等待");
          this.success(await setFHSyncCustomer(this.form), key);
          break;
        case "supplier":
          key.isLoading = true;
          this.$message("数据同步中，请耐心等待");
          this.success(await setFHSyncSupplier(this.form), key);
          break;
        case "materialType":
          key.isLoading = true;
          this.$message("数据同步中，请耐心等待");
          this.success(await setFHSyncMaterialType(this.form), key);
          break;
        case "dept":
          key.isLoading = true;
          this.$message("数据同步中，请耐心等待");
          this.success(await setFHSyncDept(this.form), key);
          break;
        case "user":
          key.isLoading = true;
          this.$message("数据同步中，请耐心等待");
          this.success(await setFHSyncUser(this.form), key);
          break;
      }
    },
    success(val, item) {
      if (val.success) {
        this.$message.success("同步成功");
        item.isLoading = false;
      } else {
        this.$message.error("同步失败");
        item.isLoading = false;
      }
    },
  },
};
</script>

<style  lang="scss" scoped>
</style>