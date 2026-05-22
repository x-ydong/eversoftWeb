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
          :icon="item.type == 'add' ? 'el-icon-plus' : ''"
          @click="handleClick(item.type)"
          >{{ item.text }}</el-button
        >
      </div>
      <AdvancedForm
        @tableBtnClick="tableBtnClick"
        :configuration="tableConfiguration"
        :tableData="tableData"
        :pager.sync="pager"
        @queryTableData="getTableData"
        :statusShowBtn="true"
        :loading="loading"
        funType="search"
      ></AdvancedForm>
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { buttonDataPermission } from "@/utils/permission";
import * as invoiceApi from "@/api/bill/invoice.js";
import bus from "@/utils/bus";
import { getErpSettingData } from "@/api/system/sys";
export default {
  name: "invoice",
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
        width: 220,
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
            icon: "el-icon-delete",
            handleType: "invalid",
            text: "作废",
            status: ["SAVED"],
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
          btnPermissionSingle: "invoice:add",
        },
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      loading: true,
      //  发票来源权限
      Invoices: [
        {
          key: "0",
          label: "采购入库单",
          value: "采购入库单",
          name: null,
          enableLocation: false,
          btnPermissionSingle: "invoice:inStorage",
        },
        {
          key: "1",
          label: "销售出库单",
          value: "销售出库单",
          name: null,
          enableLocation: false,
          btnPermissionSingle: "invoice:sell",
        },
        {
          key: "2",
          label: "物流单",
          value: "物流单",
          name: null,
          enableLocation: false,
          btnPermissionSingle: "invoice:manage",
        },
        {
          key: "3",
          label: "订单",
          value: "订单",
          name: null,
          enableLocation: false,
          btnPermissionSingle: "invoice:order",
        },
        {
          key: "4",
          label: "外协回单",
          value: "外协回单",
          name: null,
          enableLocation: false,
          btnPermissionSingle: "invoice:out",
        },
      ],
    };
  },
  created() {
    //  发票来源权限
    this.Invoices = buttonDataPermission(this.Invoices, "btnPermissionSingle");
    // this.formData.invoiceResource = this.Invoices.map((item) => item.value);
    console.log(this.formData);
    this.getTableData(this.pager);

    this.hanleLayoutData();
    bus.$on("refresh", this.hanleLayoutData);
    // 权限按钮
    this.buttonList = buttonDataPermission(
      this.buttonList,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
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
      this.Invoices = buttonDataPermission(
        this.Invoices,
        "btnPermissionSingle"
      );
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
      // 结束操作
      // if (handleType == "over") {
      //   this.endOrder(row);
      //   return;
      // }
      // 作废
      if (handleType == "invalid") {
        this.handleInvalid(row);
        return;
      }
    },
    /**
     * 发票管理查看
     */
    handleReview(row) {
      this.addEditReview({ id: row.id });
    },
    /**
     * 销售单库存查询
     */
    handleInventoryQuery(row) {
      // debugger;
      this.addEditReview({ id: null });
    },
    /**
     * 销售单作废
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
      this.$confirm("此操作将永久作废该数据, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          const params = { id: row.id };
          invoiceApi
            .invoiceInvalid(params)
            .then((res) => {
              if (res.success) {
                this.$message({
                  type: "success",
                  message: "作废成功!",
                });
                this.doSearch();
              }
            })
            .catch(() => {});
        })
        .catch(() => {});
    },
    /**
     * 结束订单操作
     */
    endOrder(row) {
      this.$confirm("此操作将永久结束该数据, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          const params = { id: row.id };
          invoiceApi
            .orderOver(params)
            .then((res) => {
              if (res.success) {
                this.$message({
                  type: "success",
                  message: "结束成功!",
                });
                this.doSearch();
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
      // params.invoiceResource = ['采购入库单','采退出库单']
      invoiceApi
        .invoiceQuery(params)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data;
          }
        })
        .catch(() => {})
        .finally(() => {
          this.loading = false;
        });
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表单配置数据m
      let searchFromConfig = findConfig("410");
      // 获取查询表格配置数据
      let tableConfig = findConfig("401");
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
     *新增发票弹窗
     */
    handleClick(val) {
      switch (val) {
        case "add":
          this.addEditReview({ id: null });
          return;
      }
    },
    addEditReview(query) {
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == 'PurchaseInvoice'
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
                  this.$router.push({ name: "PurchaseInvoice", query });
                });
            }) .catch(() => {
              // //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        }else{
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "PurchaseInvoice", query });
            });
        }
      } else {
        this.$router.push({ name: "PurchaseInvoice", query });
      }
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
