<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :before-close="crud.cancelCU"
    :visible="crud.status.cu > 0"
    :title="crud.status.title"
    width="700px"
  >
    <el-form
      ref="form"
      :inline="true"
      :model="form"
      :rules="rules"
      size="small"
      label-width="100px"
    >
      <el-form-item
        ref="warehouse"
        label="所属仓库"
        prop="warehouseId"
      >
        <el-select
          v-model="form.warehouseId"
          style="width: 200px;"
          clearable
          filterable
          placeholder="请选择仓库"
          class="filter-item"
        >
          <el-option
            v-for="item in warehouses"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="库位编号"
        prop="code"
      >
        <el-input
          v-model="form.code"
          style="width: 200px;"
        />
      </el-form-item>
      <el-form-item
        label="库位名称"
        prop="name"
      >
        <el-input
          v-model="form.name"
          style="width: 200px;"
        />
      </el-form-item>
      <el-form-item
        label="备注"
        prop="remark"
      >
        <el-input
          v-model="form.remark"
          style="width: 200px;"
        />
      </el-form-item>
    </el-form>
    <div
      slot="footer"
      class="dialog-footer"
    >
      <el-button
        @click="crud.cancelCU"
      >
        取消
      </el-button>
      <el-button
        :loading="crud.status.cu === 2"
        type="primary"
        @click="submit"
      >
        确认
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import bus from "@/utils/bus";
import { form } from "@crud/crud";
import { getToken } from "@/utils/auth";

const defaultForm = {
  id: null,
  code: "",
  name: "",
  warehouseId: "",
  remark: "",
};
export default {
  mixins: [form(defaultForm)],
  props: {
    warehouses: {
      type: Array,
      required: true,
    },
  },
  data() {
    const _that = this;
    return {
      rules: {
        warehouseId: [
          { required: true, message: "请选择仓库", trigger: "change" },
        ],
        name: [{ required: true, message: "请输入库位名称", trigger: "blur" }],
        code: [{ required: true, message: "请输入库位编号", trigger: "blur" }],
      },
    };
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
  },
  mounted() {
    bus.$on('refresh', this.refresh)
    this.queryWarehouse();
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off('refresh')
  },
  methods: {
    refresh() {
      this.$emit("refresh")
    },
    // 请求客户列表
    queryWarehouse() {
      const params = {
        current: 0,
        size: 9999,
        sort: ["id,desc"],
      };
      this.$parent.getWarehouse(params);
    },
    submit() {
      if (
        this.form.warehouseId === undefined ||
        this.form.warehouseId === null ||
        this.form.warehouseId === ""
      ) {
        this.$notify.warning({
          title: "提示",
          message: "请先选择仓库",
        });
        return;
      }
      var obj = this.warehouses.find(
        (item) => item.id === this.form.warehouseId
      );
      //console.log(this.form.warehouseId, JSON.stringify(obj), obj.locationFlag);
      if (!obj.locationFlag) {
        this.$notify.error({
          title: "错误",
          message: "当前仓库没有启用库位管理",
        });
        return;
      }
      this.crud.submitCU();
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
.upImg {
  padding-left: 20px;
}
</style>
<style>
</style>
