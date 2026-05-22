<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        ref="searchForm"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        fun-type="search"
        @doSearch="doSearch"
        @doReset="doReset"
      />
      <div class="buttons">
        <el-button
          v-for="(item, index) in computedButtonList"
          :key="index"
          style="margin: 5px 5px 5px 0"
          :type="item.col"
          size="mini"
          :icon="item.type == 'add' ? 'el-icon-plus' : ''"
          @click="handleClick(item.type)"
          >{{ item.text }}</el-button
        >
      </div>
      <AdvancedForm
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager="pager"
        :status-show-btn="true"
        fun-type="search"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
      />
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
import { buttonDataPermission } from "@/utils/permission";
import * as purchaseOrderApi from "@/api/purchase/order";
import AddReviewOrder from "./AddReviewOrder";
import bus from "@/utils/bus";
export default {
  name: "Purchase",
  components: {
    AdvancedForm,
  },
  data() {
    return {
      formData: { states: ["SAVED", "REVIEWED"], type: "CORRUGATED" },
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 350,
        visible: true,
        type: 'statusShowDisa',
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: [
              "SAVED",
              "REVIEWED",
              "DELETED",
              "APPROVED",
              "FINISHED",
              "OVER",
            ],
            btnPermissionSingle: "purchaseOrder:edit",
          },
          {
            type: "danger",
            icon: "el-icon-document-remove",
            handleType: "rejected",
            text: "驳回",
            status: ["SAVED"],
            btnPermissionSingle: "purchaseOrder:unreview",
          },
          {
            type: "warning",
            icon: "el-icon-delete",
            handleType: "unfinish",
            text: "反完成",
            status: ["FINISHED"],
          },
          {
            type: "danger",
            icon: "el-icon-circle-close",
            handleType: "overed",
            text: "结束",
            status: ["REVIEWED"],
          },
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
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "purchaseOrder:add",
        },
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
    };
  },
  computed: {
    computedButtonList() {
      return buttonDataPermission(this.buttonList, "btnPermissionSingle");
    },
  },
  created() {
    this.hanleLayoutData();
    bus.$on("refresh", this.hanleLayoutData);
    bus.$on("refreshTableData", this.getTableData);
    const buttonData = this.tableOperate.buttonData;
    this.tableOperate.buttonData = buttonDataPermission(
      buttonData,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
    bus.$off("refreshTableData");
  },
  mounted() {
    this.$refs["searchForm"].copyFromData({ states: ["SAVED", "REVIEWED"] });
    // 得到configuration后再请求
    // getSelectData(this.configuration);
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = formData;
      this.formData.type = 'CORRUGATED';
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
      switch (handleType) {
        case "review":
          this.handleReview(row); // 查看
          break;
        case "rejected":
          this.handleRejected(row); // 驳回
          break;
        case "overed":
          this.handleOvered(row); //结束
          break;
        case "unfinish":
          this.handUnfinish(row); //反完成
          break;
      }
    },
    //反完成
    handUnfinish(row) {
      this.$confirm("是否反完成?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          purchaseOrderApi
            .unFinish(row.id)
            .then((res) => {
              if (res.success) {
                this.showMessage("成功", "反完成成功", "success");
                this.getTableData(this.pager);
              }
            })
            .catch(() => {});
        })
        .catch(() => {});
    },
    /**
     * 单据单查看
     */
    handleReview(row) {
      this.addEditReview({id: row.id});
    },
    /**
     * 单据驳回
     */
    handleRejected(row) {
      // this.$confirm('此操作将驳回此数据, 是否继续?', '提示', {
      //   confirmButtonText: '确定',
      //   cancelButtonText: '取消',
      //   type: 'warning',
      // })
      //   .then(() => {
      this.$prompt("请输入驳回原因", "驳回单据", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        inputPattern: /^[\s\S]*.*[^\s][\s\S]*$/,
        inputErrorMessage: "请输入驳回原因",
      })
        .then(({ value }) => {
          const params = { id: row.id };
          purchaseOrderApi
            .purchaseOrderRejected(params)
            .then((res) => {
              if (res.success) {
                this.showMessage("成功", "驳回成功", "success");
                this.getTableData(this.pager);
              }
            })
            .catch(() => {});
        })
        .catch(() => {});
    },
    /**
     * 单据结束
     */
    handleOvered(row) {
      this.$confirm("此操作将永久结束该单据, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          const params = { id: row.id };
          purchaseOrderApi
            .purchaseOrderOver(params)
            .then((res) => {
              if (res.success) {
                this.showMessage("成功", "结束成功", "success");
                this.getTableData(this.pager);
              }
            })
            .catch(() => {});
        })
        .catch(() => {});
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      if (pager) {
        pager = this.pager;
      }
      const params = Object.assign({}, pager, this.formData);
      purchaseOrderApi
        .purchaseOrderQuery(params)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data;
          }
        })
        .catch(() => {});
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表单配置数据
      const searchFromConfig = findConfig("18");
      // 获取查询表格配置数据
      const tableConfig = findConfig("19");
      // 处理后数据(select数据+操作项添加)
      const searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig));
      const tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));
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
          this.addEditReview({id: null,});
          return;
      }
    },
    addEditReview(query) {
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == 'CorrugatedPurchaseOrderReceipt'
      );
      if(route){
        if (route.title.indexOf('编辑') !== -1) {
          this.$confirm("已打开的单据正在编辑中，是否放弃保存？", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          })
            .then(() => {
              this.$store
                .dispatch("tagsView/delView", route)
                .then(({ visitedViews }) => {
                  this.$router.push({ name: "CorrugatedPurchaseOrderReceipt", query });
                });
            }) .catch(() => {
              //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        }else{
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "CorrugatedPurchaseOrderReceipt", query });
            });
        }
      }else{
        this.$router.push({ name: "CorrugatedPurchaseOrderReceipt", query });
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
.app-container{
  padding: 0;
}
</style>
