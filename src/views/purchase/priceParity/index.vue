<!-- 询价 -->
<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm ref="formUpper" @doSearch="doSearch" @doReset="doReset" :configuration="configuration"
        :configurationArr="configurationArr" :deliveryButtonData="buttonData" funType="search" />
      <div class="buttons">
        <el-button style="margin: 5px 5px 5px 0" v-for="(item, index) in buttonList" :key="index" :type="item.col"
          size="mini" :icon="item.type == 'add' ? 'el-icon-plus' : ''" @click="handleClick(item.type)">{{ item.text }}
        </el-button>
      </div>
      <AdvancedForm @tableBtnClick="tableBtnClick" :configuration="tableConfiguration" :tableData="tableData"
        :pager.sync="pager" @queryTableData="getTableData" :statusShowBtn="true" v-loading="loading" funType="search">
      </AdvancedForm>
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import {
  findConfig,
  getSelectData,
  numberToUpper,
} from "@/utils/configuration.js";
import * as contrastApi from "@/api/purchase/contrast";
import AddEditReview from "./AddEditReview";
import bus from "@/utils/bus";
export default {
  name: "Purchase",
  components: {
    AdvancedForm,
  },
  data() {
    return {
      formData: { state: ["SAVED"] },
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 100,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["SAVED", "REVIEWED", "DELETED", "FINISHED"],
          },
        ],
      },
      emptyColumn: {
        visible: true,
      },
      tableData: {},
      pager: {
        state: "SAVED",
        current: 1,
        size: 10,
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "requisition:add"
        },
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      loading: true,
    };
  },
  created() {
    this.hanleLayoutData();
    bus.$on("refresh", this.hanleLayoutData);
    bus.$on("refreshTableData", this.getTableData);
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
    bus.$off("refreshTableData");
  },
  mounted() {
    this.$refs["formUpper"].copyFromData({ state: ["SAVED"] });
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = formData;
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      // 查看
      if (handleType == "review") {
        this.handleReview(row);
        return;
      }
    },
    /**
     * 采购单查看
     */
    handleReview(row) {
      this.addEditReview({id: row.id});
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      if (pager) {
        pager = this.pager;
      }
      let params = Object.assign({}, pager, this.formData);
      contrastApi
        .contrastQuery(params)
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
      let searchFromConfig = findConfig("70");
      // 获取查询表格配置数据
      let tableConfig = findConfig("71");
      //处理后数据(select数据+操作项添加)
      let searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig));
      let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));

      tableConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn);

      this.configuration = searchFromCopy.layoutDetailsDtos;
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos;

      this.configurationArr = [searchFromConfig, tableConfig];
      this.getTableData(this.pager);
      getSelectData(this.configuration);
    },
    /**
     *新增销售订单弹窗
     */
    handleClick(val) {
      switch (val) {
        case "add":
          this.addEditReview({id: null});
          return;
      }
    },
    addEditReview(query) {
      if(this.$store.state.tagsView.visitedViews.find(item => item.name == 'PriceParityReceipt')){
        this.$message.warning('单据已经打开!')
      }else{
        this.$router.push({name:'PriceParityReceipt',query})
      }
    }
  },
};
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
}
</style>
