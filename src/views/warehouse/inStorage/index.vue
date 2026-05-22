<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        @tableBtnClick="tableBtnClick"
        @doSearch="doSearch"
        @doReset="doReset"
        @inputChange2="inputChange"
        :configuration="configuration"
        :configurationArr="configurationArr"
        :deliveryButtonData="buttonData"
        funType="search"
        ref="formUpper"
      />
      <div class="buttons">
        <el-dropdown placement="bottom-start" @command="handleCommand">
          <el-button
            type="primary"
            size="mini"
            v-permission="[
              'admin',
              'inStorage:trayAdd',
              'inStorage:paperWorkAdd',
              'inStorage:sfgAdd',
              'inStorage:otherAdd',
              'inStorage:outAdd',
              'inStorage:instockAdd',
              'inStorage:requisitionAdd',
              'inStorage:transVoucheAdd',
              'inStorage:fadeAdd',
              'inStorage:fgAdd',
              'inStorage:pickingAdd',
            ]"
          >
            新增
            <i class="el-icon-arrow-down el-icon--right"></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item
              v-for="(item, index) in headButtonList"
              v-text="item.label"
              :command="item"
              :key="index"
              >领料还库入库</el-dropdown-item
            >
          </el-dropdown-menu>
        </el-dropdown>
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
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import AdvancedForm from "@/components/AdvancedForm";
import {
  formatDatetime,
  findConfig,
  getSelectData,
  numberToUpper,
} from "@/utils/configuration.js";
import {
  buttonDataPermission,
  isAdmin,
  _filterBtnPermission,
} from "@/utils/permission";
import * as inStorageApi from "@/api/warehouse/inStorage";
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
            status: ["SAVED", "DELETED", "REVIEWED"],
          },
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "invalid",
            text: "作废",
            status: ["SAVED"],
            btnPermission: [
              "inStorage:trayDel",
              "inStorage:paperWorkDel",
              "inStorage:sfgDel",
              "inStorage:otherDel",
              "inStorage:outDel",
              "inStorage:instockDel",
              "inStorage:requisitionDel",
              "inStorage:transVoucheDel",
              "inStorage:fadeDel",
              "inStorage:fgDel",
              "inStorage:pickingDel",
            ],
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
        },
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      headButtonList: [
        {
          index: 1,
          title: "领料还库",
          label: "领料还库入库",
          btnPermissionSingle: "inStorage:pickingAdd",
        },
        {
          index: 2,
          title: "成品",
          label: "成品入库",
          btnPermissionSingle: "inStorage:fgAdd",
        },
        {
          index: 3,
          title: "销退",
          label: "销退入库",
          btnPermissionSingle: "inStorage:fadeAdd",
        },
        {
          index: 4,
          title: "调拨",
          label: "调拨入库",
          btnPermissionSingle: "inStorage:transVoucheAdd",
        },
        {
          index: 5,
          title: "采购",
          label: "采购入库",
          btnPermissionSingle: "inStorage:requisitionAdd",
        },
        {
          index: 6,
          title: "盘盈",
          label: "盘盈入库",
          btnPermissionSingle: "inStorage:instockAdd",
        },
        {
          index: 7,
          title: "外协",
          label: "外协入库",
          btnPermissionSingle: "inStorage:outAdd",
        },
        {
          index: 8,
          title: "其他",
          label: "其他入库",
          btnPermissionSingle: "inStorage:otherAdd",
        },
        {
          index: 9,
          title: "半成品",
          label: "半成品入库",
          btnPermissionSingle: "inStorage:sfgAdd",
        },
        {
          index: 10,
          title: "复卷分切",
          label: "复卷分切入库",
          btnPermissionSingle: "inStorage:paperWorkAdd",
        },
        {
          index: 11,
          title: "托管",
          label: "托管入库",
          btnPermissionSingle: "inStorage:trayAdd",
        },
        {
          index: 12,
          title: "调整",
          label: "调整入库",
        },
      ],
    };
  },
  created() {
    this.hanleLayoutData();
    bus.$on("refresh", this.hanleLayoutData);
    bus.$on("refreshTableData", this.getTableData);
    this.headButtonList = buttonDataPermission(
      this.headButtonList,
      "btnPermissionSingle"
    );
  },
  destroyed() {
    bus.$off("refresh");
    bus.$off("refreshTableData");
  },
  mounted() {
    //得到configuration后再请求
    // getSelectData(this.configuration);
    this.$refs["formUpper"].copyFromData({ states: ["SAVED"] });
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      console.log(valid,formData,'validm,fromData')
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
      switch (handleType) {
        case "invalid":
          // 作废
          this.invalidTables(row);
          break;
        case "review":
          // 打开查看入库单dialog
          this.showInstorageShell(row);
          break;
      }
    },
    /**
     * 获取table数据
     */
    getTableData(pager=this.pager) {
      const params = Object.assign({}, pager, this.formData);
      inStorageApi
        .inStorageQueryList(params)
        .then((res) => {
          if (res.success) {
            if (!isAdmin()) {
              res.data.content.forEach((item) => {
                switch (item.inStorageStyle) {
                  case "其他":
                    item.btnPermission =
                      _filterBtnPermission("inStorage:otherDel");
                    break;
                  case "领料还库":
                    item.btnPermission = _filterBtnPermission(
                      "inStorage:pickingDel"
                    );
                    break;
                  case "成品":
                    item.btnPermission =
                      _filterBtnPermission("inStorage:fgDel");
                    break;
                  case "销退":
                    item.btnPermission =
                      _filterBtnPermission("inStorage:fadeDel");
                    break;
                  case "调拨":
                    item.btnPermission = _filterBtnPermission(
                      "inStorage:transVoucheDel"
                    );
                    break;
                  case "采购":
                    item.btnPermission = _filterBtnPermission(
                      "inStorage:requisitionDel"
                    );
                    break;
                  case "盘盈":
                    item.btnPermission = _filterBtnPermission(
                      "inStorage:instockDel"
                    );
                    break;
                  case "外协":
                    item.btnPermission =
                      _filterBtnPermission("inStorage:outDel");
                    break;
                  case "半成品":
                    item.btnPermission =
                      _filterBtnPermission("inStorage:sfgDel");
                    break;
                  case "复卷分切":
                    item.btnPermission = _filterBtnPermission(
                      "inStorage:paperWork"
                    );
                    break;
                  case "托管":
                    item.btnPermission =
                      _filterBtnPermission("inStorage:trayDel");
                    break;
                }
              });
            } else {
              delete this.tableOperate.buttonData[1].btnPermission;
            }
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
      let mockData = findConfig("776");
      let mockData2 = findConfig("777");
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
      this.$nextTick(()=>{
        this.$refs.formUpper.$refs.blurryInput[0].focus()
      })
    },
    /**
     *新增入库事件，弹出dialog
     */
    handleCommand(row) {
      this.addEditReview({titleName:row.title, id:null})
    },
    addEditReview(query) {
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == 'InStorageReceipt'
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
                  this.$router.push({ name: "InStorageReceipt", query });
                });
            }) .catch(() => {
              // //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        }else{
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "InStorageReceipt", query });
            });
        }
      } else {
        this.$router.push({name:'InStorageReceipt',query})
      }
      // this.$layer.iframe({
      //   content: {
      //     content: AddEditReview,
      //     parent: this,
      //     data: params,
      //   },
      //   area: defaultWindowSize(),
      //   title: title,
      //   shade: true,
      //   shadeClose: false,
      //   offset: iframeLocation(),
      //   maxmin: true, // 开启最大化最小化
      //   resize: true, // 允许拉伸
      //   backgroundColor: "#eee",
      //   cancel: () => {
      //     this.getTableData(this.pager);
      //     this.$nextTick(() => {
      //       this.$refs.formUpper.$refs.blurryInput[0].focus()
      //     })
      //   }, //取消，右上角x关闭按钮回调
      // });
    },
    /**
     * 查看入库单事件，弹出dialog
     */
    showInstorageShell(row) {
      this.addEditReview({titleName:row.inStorageStyle, id:row.id})
      //拿对应的dialog数据
      // this.addEditReview("查看" + row.inStorageStyle + "入库单", {
      //   pageType: "review",
      //   id: row.id,
      //   state: row.state,
      //   titleName: row.inStorageStyle,
      // });
    },
    /**
     * 作废表单
     */
    invalidTables(val) {
      let params = { id: val.id, invalidReason: "" };
      if (val.state == "DELETED") {
        const h = this.$createElement;
        this.$notify({
          title: "警告",
          message: h("i", { style: "color: teal" }, "此入库单已作废!"),
          type: "warning",
        });
        return;
      } else {
        this.$prompt("请输入作废原因", "作废入库单", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          inputPattern: /^[\s\S]*.*[^\s][\s\S]*$/,
          inputErrorMessage: "请您输入作废的原因",
          type: "warning",
        })
          .then(({ value }) => {
            params.reason = value;
            inStorageApi.inStorageInvalid(params).then((res) => {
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
    inputChange(val,item){
      if(item.fieldName == 'blurry'){
        this.doSearch(null,this.$refs.formUpper.returnFormData())
        this.$nextTick(()=>{
          this.$refs.formUpper.$refs.blurryInput[0].focus()
        })
      }
    }
  },
};
</script scoped>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  margin-top: 10px;
}
.head-button {
  background-color: red;
}
.app-container ::v-deep .el-divider--horizontal  {
  margin: 10px 0;
}
</style>
