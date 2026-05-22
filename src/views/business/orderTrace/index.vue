<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        @doSearch="doSearch"
        @doReset="doReset"
        :configuration="configuration"
        :configurationArr="configurationArr"
        :deliveryButtonData="buttonData"
        funType="search"
      />
      <div class="buttons">
        <el-button
          style="margin: 5px 5px 5px 0"
          v-for="(item, index) in buttonList"
          :key="index"
          :type="item.col"
          size="mini"
          :icon="item.type == 'add' ? 'el-icon-plus' : ''"
          @click="handleClick(item.type)"
          >{{ item.text }}</el-button
        >
      </div>
      <AdvancedTable
        @tableBtnClick="tableBtnClick"
        :configuration="tableConfiguration"
        :tableData="tableData"
        :pager="pager"
        @queryTableData="getTableData"
        :statusShowBtn="false"
        v-loading="loading"
        funType="search"
      ></AdvancedTable>
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import AdvancedTable from "@/components/AdvancedTable";
import AddEditReview from "../productionProcess/components/AddEditReview";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import * as orderTraceApi from "@/api/sale/orderTrace";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import bus from "@/utils/bus";
export default {
  name: "OrderBack",
  components: {
    AdvancedForm,
    AdvancedTable,
  },
  data() {
    return {
      formData: {},
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 120,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "进程日志",
            // status: ["SAVED", "REVIEWED", "DELETED"],
          },
          // {
          //   type: "text",
          //   icon: "el-icon-delete",
          //   handleType: "invalid",
          //   text: "作废",
          //   status: ["SAVED"],
          // },
        ],
      },
      emptyColumn: {
        visible: true,
      },
      tableData: {},
      pager: {
        current: 1,
        size: 10,
      },
      loading: true,
      // 自定义按钮
      buttonList: [
        // {
        //   col: "primary",
        //   type: "add",
        //   text: "新增",
        // },
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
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
    //得到configuration后再请求
    // getSelectData(this.configuration)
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
     * 单据单查看
     */
    handleReview(row) {
      this.addEditReview({ workId: row.workId, saleDId: row.saleDId });
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      if (pager) {
        pager = this.pager;
      }
      let params = Object.assign({}, pager, this.formData);
      orderTraceApi
        .processQuery(params)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data;
            this.loading = false;
          }
        })
        .catch(() => {
          this.loading = false;
        });
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表单配置数据
      let searchFromConfig = findConfig("883");
      // 获取查询表格配置数据
      let tableConfig = findConfig("884");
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
    handleClick(val) {},
    addEditReview(query) {
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == "OrderTraceReceipt"
      );
      if (route) {
        this.$store
          .dispatch("tagsView/delView", route)
          .then(({ visitedViews }) => {
            this.$router.push({ name: "OrderTraceReceipt", query });
          });
      } else {
        this.$router.push({ name: "OrderTraceReceipt", query });
      }
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
}
</style>
