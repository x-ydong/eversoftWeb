<template>
  <el-tabs v-model="activeName" style="width: 100%;padding:0 10px;">
    <el-tab-pane label="详情" name="first">
      <eForm :formData="formData" activeName="chance" />
    </el-tab-pane>

    <el-tab-pane label="跟进" name="second">
      <FollowUp :formId="detailId" />
    </el-tab-pane>

    <el-tab-pane label="商机案情报告书" name="third">
      <CaseReportVue :formId="detailId" :rowData="rowData" />
    </el-tab-pane>
  </el-tabs>
</template>

<script>
import {
  getconfig,
  query,
  getuser,
  inquireid,
  queryPool,
  changes,
  change,
  back,
  backs,
  allot,
  customer,
  seaDel,
} from "@/api/crm/chance";
import eForm from "./form";
import CaseReportVue from "./CaseReport.vue";
import FollowUp from "./followUp.vue";
export default {
  props: {
    formData: {
      type: Object,
      default: null,
    },
    detailId: {
      type: String,
      default: null,
    },
    rowData: {
      type: Object,
      default: null,
    },
  },
  components: {
    eForm,
    FollowUp,
    CaseReportVue,
  },
  data() {
    return {
      activeName: "first",
    };
  },
};
</script>

<style></style>
