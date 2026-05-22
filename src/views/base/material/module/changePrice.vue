<template>
  <div style="width: 100%">
    <el-form
      style="width: 80%; margin: auto;padding-top: 20px"
      :model="form"
      ref="formRef"
      label-width="60px"
    >
      <el-form-item label="单价" prop="unitPrice">
        <el-input v-model="form.unitPrice" autocomplete="off"></el-input>
      </el-form-item>

      <el-form-item label="指导价"  prop="guidePrice">
        <el-input v-model="form.guidePrice" autocomplete="off"></el-input>
      </el-form-item>
    </el-form>
    <div slot="footer" style="float: right;margin-right: 40px;">
      <el-button @click="closeDialog">取 消</el-button>
      <el-button type="primary" @click="updataAllPrice">确 定</el-button>
    </div>
  </div>
</template>

<script>
import bus from "@/utils/bus";

export default {
  components: {
  },
  data() {
    return {
      form: {
        unitPrice: "",
        guidePrice: "",
      }
    }
  },
  props: {
    layerid: {
      //自动注入的layerid
      type: String,
      default: "",
    },
  },

  methods: {
    closeDialog() {
      this.$layer.close(this.layerid);
    },
    updataAllPrice() {
      bus.$emit('updataAllPrice', this.form);
      this.$refs['formRef'].resetFields();
      this.$layer.close(this.layerid)
    },
  },
  destroyed() {
  },
  created() {
  },
  mounted() {
  },
};
</script>


<style lang="scss" scoped>
</style>