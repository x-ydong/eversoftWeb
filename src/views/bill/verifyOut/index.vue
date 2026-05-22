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
      <AdvancedForm
        @tableBtnClick="tableBtnClick"
        :configuration="tableConfiguration"
        :tableData="tableData"
        :pager="pager"
        @queryTableData="getTableData"
        :status-show-btn="true"
        funType="search"
        @selection_change="selectionChange"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <el-table-column type="selection" width="55"/>
        </template>
      </AdvancedForm>
    </div>
    <!--  外协单详情-->
    <!-- <el-dialog
      class="detail-dialog"
      append-to-body
      :visible.sync="showDetail"
      width="70%"
      :before-close="detailClose"
    >
      <detail :show="showDetail" :detailmainform="detailmainform" :title="title" />
    </el-dialog> -->
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import * as verifyApi from "@/api/verify/verify";
// import detail from "../../out/out/modul/detail";
import AddEditReview from "./module/AddEditReview";
import {
  getOutDetail
} from '@/api/out/out/index.js'
import bus from "@/utils/bus";
export default {
  name: "verifyOut",
  components: {
    AdvancedForm,
    // detail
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
        width: 180,
        visible: true,
        type: 'statusShowDisa',
        buttonData: [
          {
            icon: "el-icon-view",
            type: "primary",
            handleType: "review",
            text: "查看",
            status: ['SAVED', 'REVIEWED', 'DELETED']
          },
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "cancel",
            text: "作废",
            status: ["SAVED"],
          },
        ]
      },
      tableData: {},
      selectData: [],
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
        },
        // {
        //   col: "success",
        //   type: "verify",
        //   text: "对账"
        // },
        // {
        //   col: "danger",
        //   type: "unverify",
        //   text: "取消对账"
        // }
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      emptyColumn: {
        visible: true
      },
      // 显示外协单详情
      showDetail: false,
      detailmainform: {},
      title: '查看外协单',
      // 相关单位类型对照表
      contactTypeList: [],
    };
  },
  created() {
    this.getContactType();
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
    // getSelectData(this.configuration);
  },
  methods: {
    // 获取相关单位类型
    async getContactType() {
      const res = await verifyApi.contactType();
      if (res.success) {
        this.contactTypeList = res.data.content;
      }
    },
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
      if (handleType == "cancel") {
        this.handleInvalid(row);
        return;
      }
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
          let params = { id: row.id };
          params.reason = value;
          verifyApi
            .verifyInvalid(params)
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
     * 外协查看
     */
    handleReview(row) {
      this.openEditReview({id: row.id});
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      this.formData.type = '外协往来';
      let params = Object.assign({}, pager, this.formData);
      verifyApi
        .verifyQuery(params)
        .then(res => {
          if (res.success) {
            this.tableData = res.data;
            this.tableData.content.forEach(item => {
              // 相关单位类型重新赋值
              item.contactType = this.getContactTypeName(item.contactType);
            })
          }
        })
        .catch(() => {});
    },
    // 相关单位类型重新赋值
    getContactTypeName(contactType) {
      for (let i = 0; i < this.contactTypeList.length; i++) {
        if (contactType == this.contactTypeList[i].value) {
          return this.contactTypeList[i].label;
        }
      }
      return contactType;
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表单配置数据
      // let searchFromConfig = findConfig("917");
      let searchFromConfig = findConfig("1170");
      // 获取查询表格配置数据
      // let tableConfig = findConfig("905");
      let tableConfig = findConfig("1171");
      //处理后数据(select数据+操作项添加)
      let searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig));
      let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));
      searchFromCopy.layoutDetailsDtos.forEach(item=>{
        if(item.fieldName == 'contactId'){
          item.dataSource = '/acl/combo/contact?contactType=外协单位'
        }
      })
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
     * 对账操作
     */
    handleClick(val) {
      this.openEditReview({id: null})
      //debugger
      // if (this.selectData === null || this.selectData.length == 0){
      //   this.$message.warning("请选择数据");
      //   return false;
      // }
      // let params;
      // switch (val) {
      //   case "verify":
      //     //对账
      //     params = {ids: [], page: this.pager};
      //     this.selectData.forEach(item => {
      //       //console.log(item)
      //       params.ids.push(item.outDId);
      //     });
      //     verifyApi
      //       .outVerify(params)
      //       .then(res => {
      //         if (res.success) {
      //           this.tableData = res.data;
      //         }
      //       })
      //       .catch(() => {});
      //     break;
      //   case "unverify":
      //     //取消对账
      //     params = {ids: [], page: this.pager};
      //     this.selectData.forEach(item => {
      //       params.ids.push(item.outDId);
      //     });
      //     verifyApi
      //     .unOutVerify(params)
      //     .then(res => {
      //       if (res.success) {
      //         this.tableData = res.data;
      //       }
      //     })
      //     .catch(() => {});
      //     break;
      // }
    },
    // 打开新增model
    openEditReview(query) {
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == 'VerifyOutReceipt'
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
                  this.$router.push({ name: "VerifyOutReceipt", query });
                });
            }) .catch(() => {
              // //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        }else{
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "VerifyOutReceipt", query });
            });
        }
      }else{
        this.$router.push({name:'VerifyOutReceipt',query})
      }
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type
      });
    },
    selectionChange(val) {
      this.selectData = val;
      console.log(val);
    }
  }
};
</script>
<style lang="scss" scoped>
::v-deep .el-dialog {
  height: 80%;
}
.buttons {
  display: flex;
  justify-content: flex-start;
}

.detail-dialog,
.addout-dialog {
  ::v-deep .el-dialog__header {
    padding: 5px;
  }
  ::v-deep .el-dialog__headerbtn {
    top: 19px;
    right: 19px;
    z-index: 999;
  }
  ::v-deep .el-dialog__body {
    padding: 0 10px 10px;
    height: 124%;
  }
}
</style>
