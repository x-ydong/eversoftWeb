<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        ref="searchForm"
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
          v-for="(item, index) in computedButtonList"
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
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import {
  findConfig,
  getSelectData,
  numberToUpper,
} from "@/utils/configuration.js";
import {buttonDataPermission} from '@/utils/permission'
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
      formData: { states: ["SAVED", "REVIEWED"] },
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 220,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["SAVED", "REVIEWED", "DELETED", "APPROVED", "FINISHED"],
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
  computed:{
    computedButtonList(){
      return buttonDataPermission(this.buttonList,'btnPermissionSingle')
    }
  },
  created() {
    this.hanleLayoutData();
    bus.$on("refresh", this.hanleLayoutData);
    bus.$on("refreshTableData", this.getTableData);
    const buttonData = this.tableOperate.buttonData
    this.tableOperate.buttonData = buttonDataPermission(buttonData,'btnPermissionSingle')
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
    bus.$off("refreshTableData");
  },
  mounted() {
    this.$refs["searchForm"].copyFromData({ states: ["SAVED", "REVIEWED"] });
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
      if (handleType == "rejected") {
        this.handleRejected(row);
        return;
      }
      //结束
      if (handleType == "overed") {
        this.handleOvered(row);
        return;
      }
    },
    /**
     * 单据单查看
     */
    handleReview(row) {
      this.addEditReview("查看采购单", {
        pageType: "review",
        dataId: row.id,
        state: row.state,
      });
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
      let params = Object.assign({}, pager, this.formData);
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
      let searchFromConfig = findConfig("18");
      // 获取查询表格配置数据
      let tableConfig = findConfig("19");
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
          this.addEditReview("新建采购单", {
            pageType: "add",
            dataId: null,
            tate: "",
          });
          return;
      }
    },
    addEditReview(title, params) {
      this.$layer.iframe({
        content: {
          content: AddReviewOrder,
          parent: this,
          data: params,
        },
        area: defaultWindowSize(),
        title: title,
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        resize: true, //允许拉伸
        backgroundColor: "#eee",
        cancel: () => {
          //关闭事件
          this.getTableData(this.pager);
        },
      });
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
