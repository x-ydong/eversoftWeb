<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        ref="formUpper"
        @doSearch="doSearch"
        @doReset="doReset"
        :configuration="configuration"
        :configurationArr="configurationArr"
        :deliveryButtonData="buttonData"
        funType="search"
      />
      <div class="buttons" >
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
        v-loading="loading"
        funType="search"
      ></AdvancedForm>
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
import * as requisitionApi from "@/api/purchase/requisition";
import AddEditReview from "./AddEditReview";
import InventoryQuery from "./inventoryQuery";
import bus from "@/utils/bus";
export default {
  name: "Purchase",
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
        width: 300,
        visible: true,
        type: 'statusShowDisa',
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["SAVED", "REVIEWED", "DELETED", "FINISHED"],
            btnPermissionSingle: "requisition:edit",
          },
          {
            type: "query",
            icon: "el-icon-search",
            handleType: "inventoryQuery",
            text: "库存查询",
            // status: ["SAVED", "REVIEWED"]
            status: ["SAVED", "REVIEWED", "DELETED", "FINISHED"],
          },
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "invalid",
            text: "作废",
            status: ["SAVED"],
            btnPermissionSingle: "requisition:del",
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
          btnPermissionSingle:"requisition:add"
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

    // 按钮权限
    this.tableOperate.buttonData = buttonDataPermission(this.tableOperate.buttonData, "btnPermissionSingle");
    this.buttonList = buttonDataPermission(this.buttonList, "btnPermissionSingle");
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
    bus.$off("refreshTableData");
  },
  mounted() {
    this.$refs["formUpper"].copyFromData({ states: ["SAVED"] });
    //得到configuration后再请求
    // getSelectData(this.configuration);
    // this.$nextTick(() => {
    //   this.$refs["formUpper"].copyFromData({state:"SAVED"})
    // });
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
      // 库存查询
      if (handleType == "inventoryQuery") {
        this.handleInventoryQuery(row);
        return;
      }
      // 作废
      if (handleType == "invalid") {
        this.handleInvalid(row);
        return;
      }
    },
    /**
     * 采购单查看
     */
    handleReview(row) {
      this.addEditReview({id: row.id });
    },
    /**
     * 采购单库存查询
     */
    handleInventoryQuery(row) {
      const params = { dataId: row.id };
      this.$layer.iframe({
        content: {
          content: InventoryQuery,
          parent: this,
          data: params,
        },
        area: defaultWindowSize(),
        title: "采购入库状态",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        resize: true, //允许拉伸
        cancel: () => {},
      });
    },
    /**
     * 采购单作废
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
      // this.$confirm('此操作将永久作废该数据, 是否继续?', '提示', {
      //   confirmButtonText: '确定',
      //   cancelButtonText: '取消',
      //   type: 'warning',
      // })
      //   .then(() => {
      this.$prompt("请输入作废原因", "作废单据", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        inputPattern: /^[\s\S]*.*[^\s][\s\S]*$/,
        inputErrorMessage: "请输入作废原因",
      })
        .then(({ value }) => {
          const params = { id: row.id, reason: value };
          requisitionApi
            .requisitionInvalid(params)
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
     * 获取table数据
     */
    getTableData(pager) {
      if (pager) {
        pager = this.pager;
      }
      let params = Object.assign({}, pager, this.formData);
      requisitionApi
        .requisitionQuery(params)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data;
            this.loading = false;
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
      let searchFromConfig = findConfig("13");
      // 获取查询表格配置数据
      let tableConfig = findConfig("14");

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
          this.addEditReview({id:null});
          return;
      }
    },
    addEditReview(query) {
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == 'RequisitionReceipt'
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
                  this.$router.push({ name: "RequisitionReceipt", query });
                });
            }) .catch(() => {
              //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        }else{
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "RequisitionReceipt", query });
            });
        }
      }else{
        this.$router.push({ name: "RequisitionReceipt", query });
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
