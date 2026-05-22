<template>
  <el-tabs
    v-model="activeName"
    @tab-click="handleClick"
    style="width: 100%; padding: 0 10px"
  >
    <el-tab-pane label="编辑" name="first">
      <eForm :activeName="activeTypeName" :formData="formData" />
    </el-tab-pane>
    <el-tab-pane label="附件" name="second">
      <UploadFile :resourceId="resourceId" />
    </el-tab-pane>
    <el-tab-pane label="付款方式" name="payStyle">
      <PayStyle :formId="resourceId" pageType="CRMOrder"/>
    </el-tab-pane>
  </el-tabs>
</template>

<script>
import eForm from "./form";
import UploadFile from "./uploadFile";
import PayStyle from "./PayStyle";
export default {
  props: {
    activeTypeName: {
      type: String,
      default: "order",
    },
    formData: {
      type: Object,
      default: null,
    },
    resourceId: {
      type: String,
      default: null,
    },
  },
  components: {
    eForm,
    UploadFile,
    PayStyle,
  },
  data() {
    return {
      activeName: "first",
    };
  },
};
</script>

<style></style>
