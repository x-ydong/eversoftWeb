<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        @tableBtnClick="tableBtnClick"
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
          :icon="item.funType == 'add' ? 'el-icon-plus' : ''"
          @click="handleCommand(item.type)"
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
  formatDatetime,
  findConfig,
  getSelectData,
  numberToUpper,
} from "@/utils/configuration.js";
import { buttonDataPermission } from "@/utils/permission";
import * as CheckVoucherApi from "@/api/warehouse/checkVoucher";
import AddEditReview from "./AddEditReview";
import bus from "@/utils/bus";
export default {
  name: "Order",
  components: {
    AdvancedForm,
    AddEditReview,
  },
  data() {
    return {
      layerid: "",
      formData: {},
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
            status: ["SAVED", "DELETED", "REVIEWED"],
          },
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "invalid",
            text: "作废",
            status: ["SAVED"],
            btnPermissionSingle: "checkVoucher:del",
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
          type: "dialog",
          text: "新增",
          funType: "add",
          btnPermissionSingle: "checkVoucher:add",
        },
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
    this.buttonList = buttonDataPermission(this.buttonList, "btnPermissionSingle");
    this.tableOperate.buttonData = buttonDataPermission(this.tableOperate.buttonData, "btnPermissionSingle");
  },
  destroyed() {
    bus.$off("refresh");
    bus.$off("refreshTableData");
  },
  mounted() {
    //得到configuration后再请求
    // getSelectData(this.configuration);
    let result = numberToUpper(24952.29348);
    console.log(result);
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
      this.pager = 1;
      this.getTableData(this.pager);
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      switch (handleType) {
        case "invalid":
          // 作废
          this.invalidTables(row);
          break;
        case "review":
          // 打开查看盘点单dialog
          this.showInstorageShell(row);
          break;
      }
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      let params = Object.assign({}, pager, this.formData);
      CheckVoucherApi.checkVoucherQueryList(params)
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
      //原始数据
      let mockData = findConfig("110");
      let mockData2 = findConfig("111");
      // 处理后数据(select数据+操作项添加)
      let data1 = JSON.parse(JSON.stringify(mockData));
      let data2 = JSON.parse(JSON.stringify(mockData2));
      //添加空列填充，必须放在操作列上面
      data2.layoutDetailsDtos.push(this.emptyColumn);
      //操作按钮添加
      data2.layoutDetailsDtos.push(this.tableOperate);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;

      this.configurationArr = [mockData, mockData2];
      this.getTableData(this.pager);
      getSelectData(this.configuration);
    },
    /**
     *新增盘单点事件，弹出dialog
     */
    handleCommand(row) {
      let query = {titleName: '', id: null, nowTime: formatDatetime(new Date())};
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == 'CheckVoucherReceipt'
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
                  this.$router.push({ name: "CheckVoucherReceipt", query });
                });
            }) .catch(() => {
              // //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        }else{
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "CheckVoucherReceipt", query });
            });
        }
      } else {
        this.$router.push({name:'CheckVoucherReceipt', query})
      }
      // this.addEditReview("新增盘点单", {
      //   pageType: "add",
      //   parentId: null,
      //   state: row.state,
      //   titleName: row.title,
      //   nowTime: formatDatetime(new Date()),
      //   oprate: "add",
      // });
    },
    addEditReview(title, params) {
      let query = {id: row.id};
      if(this.$store.state.tagsView.visitedViews.find(item => item.name == 'SurplusReceipt')){
        this.$message.warning('单据已经打开!')
      }else{
        this.$router.push({name:'SurplusReceipt', query})
      }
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
        maxmin: false, //开启最大化最小化
        resize: true, //允许拉伸
        maxmin: true, //开启最大化最小化
        minBtnOnly: true, //默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
        backgroundColor: "#eee",
        cancel: () => {
          this.getTableData(this.pager);
        }, //取消，右上角x关闭按钮回调
      });
    },
    /**
     * 查看盘点单事件，弹出dialog
     */
    showInstorageShell(row) {
      let query = {titleName: row.inStorageStyle, id: row.id};
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == 'CheckVoucherReceipt'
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
                  this.$router.push({ name: "CheckVoucherReceipt", query});
                });
            }) .catch(() => {
              // //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        }else{
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "CheckVoucherReceipt", query});
            });
        }
      }else{
        this.$router.push({name:'CheckVoucherReceipt', query})
      }
      //拿对应的dialog数据
    //   this.addEditReview("查看盘点单", {
    //     pageType: "review",
    //     parentId: row.id,
    //     state: row.state,
    //     titleName: row.inStorageStyle,
    //   });
    },
    /**
     * 作废表单
     */
    invalidTables(val) {
      let params = { id: val.id };
      if (val.state == "DELETED") {
        const h = this.$createElement;
        this.$notify({
          title: "警告",
          message: h("i", { style: "color: teal" }, "此盘点单已作废!"),
          type: "warning",
        });
        return;
      } else {
        this.$confirm("是否确定作废?", "作废盘点单", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        })
          .then(() => {
            CheckVoucherApi.checkVoucherInvalid(params).then((res) => {
              if (res.success || res.code == 20000) {
                this.$message({
                  type: "success",
                  message: `操作成功！`,
                });
                this.getTableData(this.pager);
              }
            });
          })
          .catch(() => {
            this.$message({
              type: "info",
              message: "取消操作",
            });
          });
      }
    },
  },
};
</script scoped>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
}
.head-button {
  background-color: red;
}
.app-container ::v-deep .el-divider--horizontal  {
  margin: 10px 0;
}
</style>
