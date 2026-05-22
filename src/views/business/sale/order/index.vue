<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        @doSearch="doSearch"
        @doReset="doReset"
        ref="upperForm"
        funType="search"
      />
      <div class="buttons">
        <el-button
          v-for="(item, index) in buttonList"
          :key="index"
          style="margin: 5px 0"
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
        :pager.sync="pager"
        :status-show-btn="true"
        :loading="loading"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
        funType="search"
      />
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import {
  findConfig,
  getSelectData,
  numberToUpper
} from "@/utils/configuration.js";
import * as orderApi from "@/api/sale/order.js";
import AddEditReview from "./AddEditReview";
import bus from "@/utils/bus";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import {
  buttonDataPermission
} from '@/utils/permission'
export default {
  name: "Purchase",
  components: {
    AdvancedForm
  },
  data() {
    return {
      formData: {states: ['SAVED']},
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 270,
        visible: true,
        type: 'statusShowDisa',
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["SAVED", "REVIEWED", "DELETED"],
            btnPermissionSingle:'sale:edit'
          },
          {
            type: "danger",
            icon: "el-icon-circle-close",
            handleType: "over",
            text: "结束",
            status: ["REVIEWED"],
            btnPermissionSingle:'sale:end'
          },
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "invalid",
            text: "作废",
            status: ["SAVED"],
            btnPermissionSingle:'sale:del'
          }
        ]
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
          btnPermissionSingle: 'sale:add'
        }
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      loading: true,
      emptyColumn: {
        visible: true
      },
      loading: true
    };
  },
  created() {
    this.hanleLayoutData();
    bus.$on("refresh", this.hanleLayoutData);
    this.buttonList = buttonDataPermission(this.buttonList,'btnPermissionSingle')
    this.tableOperate.buttonData = buttonDataPermission(this.tableOperate.buttonData,'btnPermissionSingle')
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
  },
  mounted() {
    this.$refs['upperForm'].copyFromData({states: ['SAVED']})
    // 得到configuration后再请求
    // getSelectData(this.configuration);
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid = false, formData = {}) {
      if (valid) {
        this.formData = formData;
        this.pager.current = 1;
        this.getTableData(this.pager);
      }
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
      if (handleType == "over") {
        this.endOrder(row);
        return;
      }
      // 作废
      if (handleType == "invalid") {
        this.handleInvalid(row);
        return;
      }
    },
    /**
     * 销售单查看
     */
    handleReview(row) {
      this.addEditReview({id: row.id});
    },
    /**
     * 销售单作废
     */
    handleInvalid(row) {
      if (row.state != "SAVED") {
        this.$notify({
          title: "警告",
          message: "该状态不可作废",
          type: "warning"
        });
        return;
      }
      this.$confirm("此操作将永久作废该数据, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          const params = { id: row.id };
          orderApi
            .orderInvalid(params)
            .then(res => {
              if (res.success) {
                this.$message({
                  type: "success",
                  message: "作废成功!"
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
        type: "warning"
      })
        .then(() => {
          const params = { id: row.id };
          orderApi
            .orderOver(params)
            .then(res => {
              if (res.success) {
                this.$message({
                  type: "success",
                  message: "结束成功!"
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
      this.loading = true;
      if (!pager) {
        pager = this.pager;
      }
      const params = Object.assign({}, pager, this.formData);
      orderApi
        .orderQuery(params)
        .then(res => {
          if (res.success) {
            this.tableData = res.data;
            this.loading = false;
          }
        })
        .catch(() => {this.loading = false;})
        .finally(() => {
          this.loading = false;
        });
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表单配置数据m
      const searchFromConfig = findConfig("6");
      // 获取查询表格配置数据
      const tableConfig = findConfig("7");
      // 处理后数据(select数据+操作项添加)
      const searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig));
      const tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));
      tableConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = searchFromCopy.layoutDetailsDtos;
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos;
      this.configurationArr = [searchFromConfig, tableConfig];
      this.getTableData();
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
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == 'SaleReceipt'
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
                  this.$router.push({ name: "SaleReceipt", query });
                });
            }) .catch(() => {
              //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        }else{
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "SaleReceipt", query });
            });
        }
      }else{
        this.$router.push({ name: "SaleReceipt", query });
      }
    }
  }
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
