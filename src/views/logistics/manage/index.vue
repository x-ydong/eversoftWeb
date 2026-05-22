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
          >{{ item.text }}
        </el-button>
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
      >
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
import { buttonDataPermission } from "@/utils/permission";
import * as transportApi from "@/api/logistics/transport";
import AddEditReview from "./AddEditReview";
import LogisticsReceiptList from "./LogisticsReceiptList";
import bus from "@/utils/bus";
import AccessoryUpload from "./AccessoryUpload.vue";
export default {
  name: "Purchase",
  components: {
    AdvancedForm,
    AccessoryUpload,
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
        width: 350,
        visible: true,
        buttonData: [
          {
            type: "success",
            icon: "el-icon-s-order",
            handleType: "receipt",
            text: "回单",
            status: ["REVIEWED", "FINISHED"],
            btnPermissionSingle: "manage:receive",
          },
          {
            type: "warning",
            icon: "el-icon-circle-check",
            handleType: "finish",
            text: "完成",
            status: ["REVIEWED", "FINISHED"],
          },
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["SAVED", "REVIEWED", "DELETED", "FINISHED"],
          },
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "invalid",
            text: "作废",
            status: ["SAVED"],
            btnPermissionSingle: "manage:del",
          },
          {
            type: "info",
            icon: "el-icon-folder-opened",
            handleType: "accessory",
            text: "附件",
            status: ["SAVED", "REVIEWED", "DELETED", "SUBMITTED", "FINISHED"],
            btnPermissionSingle: "manage:file",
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
          btnPermissionSingle: "manage:add",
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
    this.buttonList = buttonDataPermission(
      this.buttonList,
      "btnPermissionSingle"
    );
    this.tableOperate.buttonData = buttonDataPermission(
      this.tableOperate.buttonData,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
    bus.$off("refreshTableData");
  },
  mounted() {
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
      // 回单
      if (handleType == "finish") {
        this.$confirm("是否确定完成?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.handleFinish(row);
        });

        return;
      }
      // 回单
      if (handleType == "receipt") {
        this.handleReceipt(row);
        return;
      }
      // 查看
      if (handleType == "review") {
        this.handleReview(row);
        return;
      }
      // 作废
      if (handleType == "invalid") {
        this.handleInvalid(row);
        return;
      }
      // 附件
      if (handleType == "accessory") {
        this.handleAccessory(row);
        return;
      }
    },
    // 完成
    handleFinish(row) {
      const params = { id: row.id };
      transportApi
        .transportFinish(params)
        .then((res) => {
          if (res.success) {
            this.$message({
              type: "success",
              message: "操作成功!",
            });
            this.doSearch();
          }
        })
        .catch(() => {});
    },
    // 附件
    handleAccessory(row) {
      console.log(row, "row");
      this.$layer.iframe({
        content: {
          content: AccessoryUpload,
          parent: this,
          data: {
            orderId: row.id,
            orderState: row.code,
          },
        },
        area: defaultWindowSize(),
        title: "附件管理",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false,
        resize: true,
        end: () => {
          this.doReset();
        },
      });
    },
    /**
     * 采购单回单
     */
    handleReceipt(row) {
      this.$layer.iframe({
        content: {
          content: LogisticsReceiptList, // 传递的组件对象
          parent: this, // 当前的vue对象
          data: { postData: row }, // props
        },
        shadeClose: false, // 点击遮罩是否关闭
        maxmin: true, // 开启最大化最小化
        shade: true,
        area: ["1350px", "430px"],
        title: "物流回单列表",
        cancel: () => {
          this.getTableData(this.pager); //关闭弹窗的回调
        },
      });
    },
    /**
     * 采购单查看
     */
    handleReview(row) {
      this.addEditReview("查看物流单", {
        pageType: "review",
        dataId: row.id,
        state: row.state,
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
      this.$prompt("请输入作废原因", "作废单据", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        inputPattern: /^[\s\S]*.*[^\s][\s\S]*$/,
        inputErrorMessage: "请输入作废原因",
      })
        .then(({ value }) => {
          const params = { id: row.id, reason: value };
          transportApi
            .transportInvalid(params)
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
      transportApi
        .transportQueryList(params)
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
      let searchFromConfig = findConfig("702");
      // 获取查询表格配置数据
      let tableConfig = findConfig("703");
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
          this.addEditReview("新建物流单", {
            pageType: "add",
            id: null,
            tate: "",
          });
          return;
      }
    },
    addEditReview(title, params) {
      this.$layer.iframe({
        content: {
          content: AddEditReview,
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
  },
};
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
}
</style>
