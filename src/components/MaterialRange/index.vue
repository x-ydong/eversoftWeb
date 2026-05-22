<template>
  <div class="content">
    <div class="top">
      <el-radio v-model="Range" label="DeviceMaterial">设备绑定的物料</el-radio>
      <el-radio v-model="Range" label="AllMaterial">全部物料</el-radio>
    </div>

    <div class="bottom">
      <el-button type="info" plain size="mini" @click="exit">取消</el-button>
      <el-button type="info" plain size="mini" @click="submit">确定</el-button>
    </div>
  </div>
</template>

<script>
import Material from "@/components/material";
import { iframeLocation } from "@/utils/index.js";
export default {
  data() {
    return {
      Range: "AllMaterial",
      multiple: true,
    };
  },
  props: {
    // 本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
    // 设备的id
    machineId: {
      type: String,
      default: "",
    },
  },
  methods: {
    // 取消
    exit() {
      this.$layer.close(this.layerid);
    },
    // 确定
    submit() {
      this.$layer.close(this.layerid);
      this.multiple = true;
      // 拿对应的dialog数据
      this.layerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: { multiple: this.multiple, Range: this.Range,machineId:this.machineId },
        },
        area: ["1000px", "740px"],
        title: "导入物料",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1000, 740),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.content {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
}
.top {
  display: flex;
  justify-content: center;
}
.bottom {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px;
}
</style>