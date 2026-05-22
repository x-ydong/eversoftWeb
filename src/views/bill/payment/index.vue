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
        ref="upperForm"
      />
      <div class="buttons">
        <el-button
          style="margin: 5px 5px 5px 0"
          v-for="(item, index) in buttonList"
          :key="index"
          :type="item.col"
          size="mini"
          :icon="item.icon"
          @click="handleClick(item.type)"
          >{{ item.text }}</el-button
        >
      </div>
      <AdvancedForm
        @tableBtnClick="tableBtnClick"
        :configuration="tableConfiguration"
        :tableData="tableData"
        :pager="pager"
        @queryTableData="getTableData"
        :statusShowBtn="true"
        funType="search"
      ></AdvancedForm>
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import * as paymentApi from "@/api/bill/payment";
import AddReviewReceipt from "./AddReviewReceipt";
import bus from "@/utils/bus";
export default {
  name: "Payment",
  components: {
    AdvancedForm,
  },
  data() {
    return {
      formData: { states: ["SAVED"] },
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 200,
        visible: true,
        type: 'statusShowDisa',
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["SAVED", "REVIEWED", "DELETED"],
          },
          {
            type: "danger",
            icon: "el-icon-folder-add",
            handleType: "invalid",
            text: "作废",
            status: ["SAVED"],
            btnPermissionSingle: "payment:del",
          },
        ],
      },
      tableData: {},
      pager: {
        current: 1,
        size: 10,
      },
      // 自定义按钮
      buttonList: [
        {
          icon: "el-icon-folder-add",
          col: "primary",
          type: "payment",
          text: "付款",
          btnPermissionSingle: "payment:add",
        },
        {
          icon: "el-icon-folder-add",
          col: "primary",
          type: "advance",
          text: "预付",
        },
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      emptyColumn: {
        visible: true,
      },
    };
  },
  created() {
    this.hanleLayoutData();
    bus.$on("refresh", this.hanleLayoutData);
    bus.$on("refreshTableData", this.getTableData);
    // 权限按钮
    const buttonList = this.buttonList;
    this.buttonList = buttonDataPermission(buttonList, "btnPermissionSingle");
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
    this.$refs["upperForm"].copyFromData({ states: ["SAVED"] });
    //得到configuration后再请求
    // getSelectData(this.configuration);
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
      // 驳回
      if (handleType == "invalid") {
        this.handleInvalid(row);
        return;
      }
    },
    /**
     * 单据单查看
     */
    handleReview(row) {
      this.addEditReview({
        paymentType: row.paymentType,
        id: row.id,
      });
    },
    /**
     * 单据作废
     */
    handleInvalid(row) {
      if (row.state != "SAVED") {
        this.$notify({
          title: "警告",
          message: "该状态不可作废",
          type: "warning",
        });
        return;
      }
      this.$prompt("请输入作废原因", "作废单据", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        inputPattern: /^[\s\S]*.*[^\s][\s\S]*$/,
        inputErrorMessage: "请输入作废原因",
      })
        .then(({ value }) => {
          const params = { id: row.id };
          paymentApi
            .billPaymentInvalid(params)
            .then((res) => {
              if (res.success) {
                this.showMessage("成功", "作废成功", "success");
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
      let params = Object.assign({}, pager, this.formData);
      paymentApi
        .billPaymentQuery(params)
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
      let searchFromConfig = findConfig("209");
      // 获取查询表格配置数据
      let tableConfig = findConfig("210");
      //处理后数据(select数据+操作项添加)
      let searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig));
      let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));
      //添加空列填充，必须放在操作列上面
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      tableConfigCopy.layoutDetailsDtos.push(this.tableOperate);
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
        case "payment":
          this.addEditReview({
            paymentType: "正式",
            id: null,
          });
          break;
        case "advance":
          this.addEditReview({
            paymentType: "预付",
            id: null,
          });
          break;
      }
    },
    addEditReview(query) {
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == 'PaymentReceipt'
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
                  this.$router.push({ name: "PaymentReceipt", query });
                });
            }) .catch(() => {
              // //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        }else{
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "PaymentReceipt", query });
            });
        }
      } else {
        this.$router.push({ name: "PaymentReceipt", query });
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
