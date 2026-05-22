<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm ref="formUpper" @doSearch="doSearch" @doReset="doReset" :configuration="configuration"
        :configurationArr="configurationArr" funType="search" />
      <AdvancedForm @tableBtnClick="tableBtnClick" :configuration="tableConfiguration" :tableData="tableData"
        :pager.sync="pager" @queryTableData="getTableData" :statusShowBtn="true" @selection_change="selectedWorkOrder"
        v-loading="loading" funType="search">
        <template slot="selection">
          <el-table-column type="selection" width="55"/>
        </template>
      </AdvancedForm>
    </div>

    <span class="dialog-footer">
      <el-button @click="() => this.$layer.close(layerid)">取 消</el-button>
      <el-button type="primary" @click="chooseConfirm">确 定</el-button>
    </span>

  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import * as contrastApi from "@/api/purchase/contrast";
import bus from "@/utils/bus"
export default {
  name: "BillReceiptCoverDud",
  components: {
    AdvancedForm
  },
  props: {
    //本弹窗的id
    layerid: {
      type: String,
      default: ""
    },
    dataId: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      id: "",
      formData: { states: ["SAVED"] },
      configuration: [],
      tableConfiguration: [],
      tableData: {},
      pager: {
        state: "SAVED",
        current: 1,
        size: 10,
      },
      that: this,
      configurationArr: [],
      loading: true,
      list:''
    };
  },
  created() {
    this.id = this.dataId;
    this.hanleLayoutData();
    bus.$on("refresh", this.layoutRefresh)
  },
  destroyed() {
    bus.$off("refresh")
  },
  mounted() { },
  methods: {
    layoutRefresh(){
      this.hanleLayoutData()
    },
    chooseConfirm() { 
      this.$parent.receiveEnquiryOrder(this.list)
      this.$layer.close(this.layerid)
      // console.log(list,'//-')
    },
    // emit
    selectedWorkOrder(list) {
      this.list = list
      // this.$parent
    },
    tableBtnClick() { },
    doSearch(valid, formData) {
      this.formData = formData;
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    doReset() {
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    // netWork
    getTableData(pager) {
      if (pager) {
        pager = this.pager;
      }
      let params = Object.assign({}, pager, this.formData);
      contrastApi
        .queryEnquiryDetailsVo(params)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data;
            this.loading = false;
          }
        })
        .catch(() => { })
        .finally(() => {
          this.loading = false;
        });
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表单配置数据m
      let searchFromConfig = findConfig("75");
      // 获取查询表格配置数据
      let tableConfig = findConfig("76");

      //处理后数据(select数据+操作项添加)
      let searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig));
      let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));


      this.configuration = searchFromCopy.layoutDetailsDtos;
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos;

      this.configurationArr = [searchFromConfig, tableConfig];
      this.getTableData(this.pager);
      getSelectData(this.configuration);
    }
  }
};
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
}

.dialog-footer {
  float: right;
}
</style>
