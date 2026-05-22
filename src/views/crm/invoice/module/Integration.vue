<template>
  <el-tabs v-model="activeName" style="width: 100%; padding: 0 10px">
    <el-tab-pane label="详情" name="first">
      <eForm :formData="formData" />
    </el-tab-pane>

    <el-tab-pane label="付款方式" name="payStyle">
      <PayStyle :formId="ordeId" pageType="CRMInvoice"/>
    </el-tab-pane>
  </el-tabs>
</template>

<script>
import eForm from "./form";
import PayStyle from "@/views/crm/order/module/PayStyle";
export default {
  components: {
    eForm,
    PayStyle,
  },
  props: {
    formData: {
      type: Object,
      default: null,
    },
    ordeId: {
      type: String,
      default: null,
    },
  },
  data() {
    return {
      activeName: "first",
    };
  },
};
</script>

<style></style>
