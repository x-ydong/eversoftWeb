<template>
  <div style="padding: 20px">
    <template>
      <el-form
        class="demo-form-inline"
        ref="form"
        :model="sizeForm"
        size="mini"
      >
        <el-form-item
          style="display: inline-block; width: 50%"
          v-for="data in rowConfig"
          :key="data.id"
        >
          <span style="color: #696b6f"> {{ data.title }} : </span>
          {{ formData[data.field] }}
        </el-form-item>
      </el-form>
    </template>
  </div>
</template>
<script>
import { getconfig } from "@/api/crm/clue";
export default {
  name: "basic",
  filters: {
    tofixed: function (v) {
      return v.toFixed(localStorage.getItem("priceDecimal"));
    },
  },
  props: {
    formData: {
      type: Object,
    },
  },

  mounted() {
    this.init();
    let state = this.formData.state;
    switch (state) {
      case "SAVED":
        this.formData.state = "保存";
        break;
      case "FINISHED":
        this.formData.state = "完成";
        break;
    }
  },
  methods: {
    async init() {
      let res = await getconfig();
      this.rowConfig = res.data.content;
      console.log(res);
    },
  },
  data() {
    return {
      rowConfig: [],
    };
  },
};
</script>
<style lang="scss" scoped>
</style>