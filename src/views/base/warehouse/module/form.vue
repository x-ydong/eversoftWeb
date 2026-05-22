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
        label="仓库编号"
        prop="code"
      >
        <el-input
          v-model="form.code"
          style="width: 200px;"
        />
      </el-form-item>
      <el-form-item
        label="仓库名称"
        prop="name"
      >
        <el-input
          v-model="form.name"
          style="width: 200px;"
        />
      </el-form-item>
      <el-form-item
        label="入库关联"
        prop="type"
      >
        <el-select
          v-model="form.inStorageStyle"
          placeholder="请选择"
          style="width: 200px;"
        >
          <el-option
            v-for="item in options1"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="出库关联"
        prop="type"
      >
        <el-select
          v-model="form.outStorageStyle"
          placeholder="请选择"
          style="width: 200px;"
        >
          <el-option
            v-for="item in options2"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        label="仓库电话"
        prop="tel"
      >
        <el-input
          v-model="form.tel"
          style="width: 200px;"
        >
        </el-input>
      </el-form-item>
      <el-form-item
        label="仓库地址"
        prop="address"
      >
        <el-input
          v-model="form.address"
          style="width: 200px;"
        />
      </el-form-item>
      <el-form-item
        label="是否启用库位"
        prop="location_flag"
      >
        <el-checkbox v-model="form.locationFlag" />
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
        @click="crud.submitCU"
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
  address: "",
  tel: "",
  inStorageStyle: "",
  outStorageStyle: "",
  locationFlag: false,
};
export default {
  mixins: [form(defaultForm)],
  props: {},
  data() {
    const _that = this;
    return {
      options1: [
        { value: "领料还库", label: "领料还库" },
        { value: "成品", label: "成品入库" },
        { value: "销退", label: "销退入库" },
        { value: "调拨", label: "调拨入库" },
        { value: "采购", label: "采购入库" },
        { value: "盘盈", label: "盘盈入库" },
        { value: "半成品", label: "半成品入库" },
        { value: "其他", label: "其他入库" },
      ],
      options2: [
        { value: "生产领料", label: "生产领料" },
        { value: "销售", label: "销售出库" },
        { value: "调拨", label: "调拨出库" },
        { value: "采退", label: "采退出库" },
        { value: "盘亏", label: "盘亏出库" },
        { value: "外协领料", label: "外协领料" },
        { value: "半成品", label: "半成品出库" },
        { value: "其他", label: "其他出库" },
      ],
      rules: {
        name: [{ required: true, message: "请输入仓库名称", trigger: "blur" }],
        code: [{ required: true, message: "请输入仓库编号", trigger: "blur" }],
      },
      baseUrl: process.env.NODE_ENV === 'development' ? process.env.VUE_APP_BASE_API : window.BASE_URL,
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
    // this.$parent.getLinkById(this.form.id)
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off('refresh')
  },
  methods: {
    refresh() {
      this.$emit("refresh")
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
