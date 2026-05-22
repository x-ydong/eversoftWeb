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
          style="margin: 5px 0"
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
  numberToUpper
} from "@/utils/configuration.js";
import * as orderBackApi from "@/api/sale/goodsReturn.js";
import AddEditReview from "./AddEditReview";
import bus from "@/utils/bus";
export default {
  name: "Purchase",
  components: {
    AdvancedForm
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
        width: 270,
        visible: true,
        type: 'statusShowDisa',
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["SAVED", "REVIEWED", "DELETED", "OVER"]
          },
          {
            type: "danger",
            icon: "el-icon-circle-close",
            handleType: "over",
            text: "结束",
            status: ["REVIEWED"]
          },
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "invalid",
            text: "作废",
            status: ["SAVED"]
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
          text: "新增退货单"
        }
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      loading: true,
      emptyColumn: {
        visible: true
      }
    };
  },
  created() {
    this.hanleLayoutData();
    bus.$on("refresh", this.hanleLayoutData);
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
  },
  mounted() {
    //得到configuration后再请求
    if (Array.isArray(this.configuration))
      getSelectData(this.configuration);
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
      this.addEditReview({id: row.id });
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
          orderBackApi
            .orderBackInvalid(params)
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
          orderBackApi
            .orderBackOver(params)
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
      let params = Object.assign({}, pager, this.formData);
      orderBackApi
        .orderBackQuery(params)
        .then(res => {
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
      let searchFromConfig = findConfig("35");
      // 获取查询表格配置数据
      let tableConfig = findConfig("36");
      //处理后数据(select数据+操作项添加)
      let searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig));
      let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));
      tableConfigCopy.layoutDetailsDtos.push(this.tableOperate);
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = searchFromCopy.layoutDetailsDtos;
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos;
      this.configurationArr = [searchFromConfig, tableConfig];
      this.getTableData(this.pager);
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
        (item) => item.name == 'GoodsReceipt'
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
                  this.$router.push({ name: "GoodsReceipt", query });
                });
            }) .catch(() => {
              //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        }else{
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "GoodsReceipt", query });
            });
        }
      }else{
        this.$router.push({ name: "GoodsReceipt", query });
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
