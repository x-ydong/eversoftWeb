<template>
  <div>
    <div class="top">
      <el-radio-group v-model="dataType" @input="getOrderSum" size="mini">
        <el-radio-button label="1">周</el-radio-button>
        <el-radio-button label="2">月</el-radio-button>
        <el-radio-button label="3">年</el-radio-button>
      </el-radio-group>
    </div>
  </div>
</template>

<script>
export default {
  name: "OrderSum",
  props: {
  },
  data() {
    return {
      dataType: '1',
    };
  },
  created() {},
  mounted(){},
  methods: {
    getOrderSum() {
      // this.$parent.getOrderSum(this.dataType);
    },
  },
};
</script>
<style lang="scss" scoped>
::v-deep .el-radio-button__inner {
  background: RGBA(5, 11, 35, 1);
  border: 1px solid RGBA(255, 255, 255, 0.2);
}
::v-deep .el-radio-button__orig-radio:checked+.el-radio-button__inner {
  background-color: RGBA(10, 48, 79, 1);
  border: 1px solid RGBA(10, 48, 79, 1) !important;
  box-shadow: -1px 0 0 0 RGBA(10, 48, 79, 1);
}
::v-deep .el-radio-button:first-child .el-radio-button__inner {
  border-left: 1px solid RGBA(255, 255, 255, 0.2);
}
</style>
