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
          {{ formData[data.field]  | states}}
        </el-form-item>
      </el-form>
    </template>
  </div>
</template>
<script>
import { getconfig } from "@/api/crm/chance";
export default {
  name: "basic",
  filters: {
    tofixed: function (v) {
      return v.toFixed(localStorage.getItem("priceDecimal"));
    },
    states: function (v) {
      if (v == "OVER") {
        return "终止";
      } else if (v == "FINISHED") {
        return "完成";
      } else if (v == "SAVE") {
        return "保存";
      } else {
        return v;
      }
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
      this.formData.state = "保存"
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