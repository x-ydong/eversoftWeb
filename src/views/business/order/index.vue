<template>
  <div class="app-container">
    <div class="dynamicForm">
      <!-- form -->
      <AdvancedForm
        class="searchForm"
        ref="searchForm"
        form-name="'searchForm'"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        :fun-type="funType"
        @doSearch="doSearch"
        @doReset="doReset"
        @selectChange="handleSelectChange"
      />
      <div class="buttons">
        <el-button
          v-for="(item, index) in buttonList"
          :key="index"
          style="margin: 2px 10px 2px 0px"
          :type="item.col"
          size="mini"
          v-loading="item.btnLoading"
          :icon="item.type == 'add' ? 'el-icon-plus' : 'el-icon-check'"
          @click="handleClick(item.type)"
          >{{ item.text }}</el-button
        >
        <!-- 导入按钮 -->
        <el-popover
          v-model="codeTypeSelectVisible"
          placement="bottom"
          min-with="90"
          trigger="click"
          @show="getImportList"
        >
          <ul class="add_popper">
            <li
              v-for="(item, index) in importList"
              :key="index"
              @click="importExecel(item)"
            >
              {{ item.name }}
            </li>
          </ul>
          <el-button
            :loading="importLoading"
            style="margin: 2px 10px 2px 0px"
            size="mini"
            icon="el-icon-download"
            type="primary"
            slot="reference"
            >导入</el-button
          >
        </el-popover>

        <el-upload
          v-show="false"
          class="sap-upload-demo"
          :action="baseUrl + '/erp/sale_order/sapImportExcel'"
          :headers="headers"
          :on-success="handleSAPSuccess"
          :on-error="handleSAPError"
          :on-progress="SDFSD"
          :limit="1"
          :show-file-list="false"
          accept=".xlsx,.xls"
          ref="sapUpload"
        >
          <el-button style="margin: 2px 10px 2px 0px" size="mini" type="primary"
            >SAP导入</el-button
          >
        </el-upload>

        <el-upload
          v-show="false"
          class="upload-demo"
          :action="baseUrl + '/erp/sale_order/importExcel'"
          :headers="headers"
          :on-success="handleAvatarSuccess"
          :on-error="handleError"
          :on-progress="SDFSD"
          :limit="1"
          :show-file-list="false"
          accept=".xlsx,.xls"
          ref="upload"
        >
          <el-button style="margin: 2px 10px 2px 0px" size="mini" type="primary"
            >其他导入</el-button
          >
        </el-upload>
      </div>
      <!-- table -->
      <AdvancedForm
        v-loading="loading"
        class="orderTable"
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager.sync="pager"
        fun-type="search"
        :status-show-btn="true"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
        @cell_change="handleTableChange"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <el-table-column type="selection" width="55" />
        </template>
        <template v-slot:codeQrCode="slotProps">
          <div>
            <el-popover
              placement="right-start"
              width="200"
              trigger="click"
              @show="
                generateQRCode(
                  slotProps.row,
                  $refs['qrcode-' + slotProps.row.id]
                )
              "
            >
              <el-button slot="reference" type="text">进程二维码</el-button>
              <div
                v-if="slotProps.row.code"
                :ref="'qrcode-' + slotProps.row.id"
              ></div>
            </el-popover>
          </div>
        </template>
      </AdvancedForm>
    </div>
  </div>
</template>

<script>
import request from "@/utils/request";
import AdvancedForm from "@/components/AdvancedForm";
import AccessoryUpload from "@/components/AccessoryUpload";
import AddEditReview from "./components/AddEditReview.vue";
import ImportOutOrder from "./components/importOutOrder";
// import ImportOrder from "@/components/ImportOrder/Order"
import { findConfig, getSelectData } from "@/utils/configuration.js";
import {
  tableData,
  orderData,
  orderInvalid,
  batchSubmit,
  setImportOutOrder,
  orderPageFailExcel,
  orderFailExcel,
} from "@/api/order";
import bus from "@/utils/bus";
import { getToken } from "@/utils/auth";
import {
  defaultWindowSize,
  iframeLocation,
  downloadFile,
} from "@/utils/index.js";
import {
  orderCacheAddCache,
  orderCacheDeleteCache,
  orderCacheAdminDeleteCache,
} from "@/api/product/wordshopPicking";
import { buttonDataPermission } from "@/utils/permission";
import QRCode from "qrcodejs2";
 //导入
 import md5 from 'js-md5'
export default {
  // name: "订单管理",
  components: {
    AdvancedForm,
    AddEditReview,
    AccessoryUpload,
    ImportOutOrder,
  },

  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
  },
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      clientDialogVisible: false,
      funcType: "client",
      formData: {
        states: ["SAVED", "REVIEWED"],
        dateType: "prepare",
      },
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 330,
        visible: true,
        buttonData: [
          {
            type: "info",
            icon: "el-icon-folder-opened",
            handleType: "accessory",
            text: "附件",
            status: ["SAVED", "REVIEWED", "DELETED", "SUBMITTED"],
            btnPermissionSingle: "order:file",
          },
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["SAVED", "REVIEWED", "DELETED", "SUBMITTED"],
            btnPermissionSingle: "order:edit",
          },
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "invalid",
            text: "作废",
            status: ["SAVED", "REVIEWED", "DELETED", "SUBMITTED"],
            isSubmitOrDel: ["DELETED", "SUBMITTED"],
            btnPermissionSingle: "order:invalidate",
          },
          {
            type: "danger",
            icon: "",
            handleType: "delOrder",
            text: "删除占用",
            status: ["SAVED", "REVIEWED", "DELETED", "SUBMITTED"],
            isSubmitOrDel: ["DELETED", "SUBMITTED"],
            // btnPermissionSingle: 'order:occupy'
          },
        ],
      },
      tableData: {},
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "order:add",
          btnLoading: false,
        },
        {
          col: "primary",
          type: "submit",
          text: "批量提交",
          btnLoading: false,
        },
        {
          col: "primary",
          type: "import",
          text: "导入外部订单",
          btnLoading: false,
        },
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      reviewData: {},
      emptyColumn: {
        visible: true,
      },
      loading: true,
      pager: { current: 1, size: 10 },
      funType: "search",
      multipleSelection: [],
      codeTypeSelectVisible: false,
      importList: [],
      importLoading: false,
    };
  },
  created() {
    this.hanleLayoutData();
    // this.hanleLayoutData_add()
    bus.$on("refresh", this.hanleLayoutData);
    bus.$on("ImportOutOrder", this.importOutOrderEmit);
    this.buttonList = buttonDataPermission(
      this.buttonList,
      "btnPermissionSingle"
    );
    this.tableOperate.buttonData = buttonDataPermission(
      this.tableOperate.buttonData,
      "btnPermissionSingle"
    );
    if (this.$store.getters.user.username !== "admin") {
      const index = this.tableOperate.buttonData.findIndex(
        (item) => item.text == "删除占用"
      );
      this.tableOperate.width = 240;
      this.tableOperate.buttonData.splice(index, 1);
    }
    console.log("this.$store.getter.user", this.$store.getters.user.username);
  },
  destroyed() {
    bus.$off("update_review_data");
    bus.$off("ImportOutOrder");
  },
  mounted() {
    this.$refs["searchForm"].copyFromData({
      states: ["SAVED", "REVIEWED"],
      dateType: "gmtCreate",
    });
    this.dateTypeChange();
    // 得到configuration后再请求,下拉数据
    // getSelectData(this.configuration)
    // let result = numberToUpper(24952.29348)
    // console.log(this.configuration)
    bus.$on("update_review_data", (val) => {
      this.reviewData = val;
      this.$layer.iframe({
        content: {
          content: AddEditReview,
          parent: this,
          data: {
            reviewData: this.reviewData,
          },
        },
        area: defaultWindowSize(),
        title: "订单详情",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: true,
        resize: true,
        end: () => {
          this.doReset();
        },
        backgroundColor: "#eee",
      });
    });
  },

  methods: {
    SDFSD(event, file, fileList) {
      if (file && file.name) {
        this.importLoading = true;
      } else {
        this.importLoading = false;
      }
    },
    getImportList() {
      this.importList = [
        {
          key: "1",
          name: "SAP导入",
          val: "1",
        },
        {
          key: "2",
          name: "其他导入",
          val: "2",
        },
      ];
    },
    // 选择导入类型
    importExecel(item) {
      console.log(item);
      if (item.val == "1") {
        document.querySelector(".sap-upload-demo .el-upload").click();
      } else if (item.val == "2") {
        document.querySelector(".upload-demo .el-upload").click();
      }
    },
    async handleError() {
      this.$refs["upload"].clearFiles();
      const res = await orderFailExcel();
      downloadFile(res, "导入失败数据", "xlsx");
      this.$message.warning("导入失败");
      this.importLoading = false;
    },
    // SAP导入失败
    async handleSAPError() {
      this.$message.warning("导入SAP订单失败");
      this.$refs["sapUpload"].clearFiles();
      request({
        url: "/erp/sale_order/failExcel",
        method: "post",
        responseType: "blob",
      })
        .then((res2) => {
          downloadFile(res2, "导入SAP订单失败数据", "xlsx");
          this.crud.importLoading = false;
        })
        .finally(() => {
          this.importLoading = false;
        });
      // const res = await orderFailExcel();
      // downloadFile(res, "导入SAP订单失败数据", "xlsx");
    },
    async handleAvatarSuccess(res, file, fileList) {
      if (res.code == "20000") {
        this.$message.success("导入成功");
        this.$refs["upload"].clearFiles();
        this.getTableData({ current: 1, size: 10 });
        this.importLoading = false;
      } else {
        this.$message.warning("导入SAP订单" + res.data.content);
        this.$refs["upload"].clearFiles();
        request({
          url: "/erp/sale_order/failExcel",
          method: "post",
          responseType: "blob",
        })
          .then((res2) => {
            downloadFile(res2, "导入SAP订单失败数据", "xlsx");
            this.crud.importLoading = false;
          })
          .finally(() => {
            this.importLoading = false;
          });
        // const res1 = await orderFailExcel();
        // downloadFile(res1, "导入失败数据", "xlsx");
      }
    },
    // SAP导入成功
    async handleSAPSuccess(res, file, fileList) {
      if (res.code == "20000") {
        this.$message.success("导入SAP订单成功");
        this.$refs["sapUpload"].clearFiles();
        this.getTableData({ current: 1, size: 10 });
        this.importLoading = false;
      } else {
        this.$message.warning("导入SAP订单" + res.data.content);
        this.$refs["sapUpload"].clearFiles();
        request({
          url: "/erp/sale_order/failExcel",
          method: "post",
          responseType: "blob",
        })
          .then((res2) => {
            downloadFile(res2, "导入SAP订单失败数据", "xlsx");
            this.crud.importLoading = false;
          })
          .finally(() => {
            this.importLoading = false;
          });
        // const res1 = await orderFailExcel();
        // downloadFile(res1, "导入SAP订单失败数据", "xlsx");
      }
    },
    async stateLoading(type, state = true) {
      this.buttonList.some((v) => {
        if (v.type == type) {
          if (state == true) {
            v.btnLoading = state;
          } else {
            setTimeout(() => {
              v.btnLoading = state;
              resolve();
            }, 2000);
          }
        }
      });
    },
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      const result = this.$refs["searchForm"].validateFormData();
      // console.log(valid, formData)
      this.formData = formData;
      this.pager.current = 1;
      this.getTableData({ current: 1, size: 10 });
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.pager.current = 1;
      this.getTableData(this.pager);
      if (this.$refs["searchForm"])
        this.$refs["searchForm"].copyFromData({
          states: ["SAVED", "REVIEWED"],
        });
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      switch (handleType) {
        case "accessory":
          this.$layer.iframe({
            content: {
              content: AccessoryUpload,
              parent: this,
              data: {
                orderId: row.id,
                orderState: row.state,
                moduleType: "order",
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
              this.getTableData();
            },
          });
          break;
        case "review":
          // orderCacheAddCache(row.code)
          this.getSaleOrderAccordingToId(row.id);
          break;
        case "delOrder":
          orderCacheAdminDeleteCache(row.code);
          this.$message({
            type: "success",
            message: `操作成功！`,
          });
          this.getTableData(this.pager);
          break;
      }
      // 作废
      if (handleType == "invalid") {
        //if (row.state == 'DELETED' || row.state == 'SUBMITTED') {
        if (row.state == "DELETED") {
          return;
        }
        this.handleInvalid(row);
        return;
      }
    },
    /**
     * 订单作废
     */
    handleInvalid(val) {
      const params = { id: val.id, reason: "" };
      if (val.state == "DELETED") {
        const h = this.$createElement;
        this.$notify({
          title: "警告",
          message: h("i", { style: "color: teal" }, "此订单已作废!"),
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
            orderInvalid(params).then((res) => {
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
    /**
     * 获取table数据
     */
    getTableData(pager) {
      if (!pager) {
        pager = this.pager;
      }
      const formData = JSON.parse(JSON.stringify(this.formData));
      formData.state = JSON.stringify(this.formData.state);
      const params = Object.assign({}, pager, formData);
      // console.log(params)
      this.loading = true;
      tableData(params)
        .then((res) => {
          if (res.success) {
            res.data.content.forEach((row) => {
              switch (row.state) {
                case "DELETED":
                  row.isSubmitOrDel = "DELETED";
                  break;
                case "SUBMITTED":
                  row.isSubmitOrDel = "SUBMITTED";
                  break;
              }
              row.materialName = row.materialName.substr(
                0,
                row.materialName.length - 1
              );
            });
            this.tableData = res.data;
            this.pager = pager;
            this.loading = false;
          }
        })
        .catch(() => {this.loading = false;})
        .finally(() => {
          this.loading = false;
        });
        setTimeout(() => {
          this.loading = false;
        }, 20000);
    },
    /**
     * 订单管理-自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig("300");
      const mockData2 = findConfig("301");
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));

      data2.layoutDetailsDtos.push(this.tableOperate);
      data2.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      this.getTableData();
      getSelectData(data1.layoutDetailsDtos);
    },
    handleSelectChange(val, item) {
      // 日期选择变更导致日期选择器隐藏
      if (item.fieldName == "dateType") {
        this.dateTypeChange();
      }
    },
    // 日期类型选择
    dateTypeChange() {
      // 防御性检查：确保 configurationArr 已初始化
      if (!this.configurationArr || !this.configurationArr[0] || !this.configurationArr[0].layoutDetailsDtos || this.configurationArr[0].layoutDetailsDtos.length === 0) {
        return;
      }
      
      this.formData = this.$refs["searchForm"].returnFormData();
      let mockData = this.configurationArr[0];
      let data1 = JSON.parse(JSON.stringify(this.configurationArr[0]));
      // 始终调用 getSelectData,让其内部判断是否需要转换 dataSource
      getSelectData(data1.layoutDetailsDtos);
      switch (this.formData.dateType) {
        case "gmtCreate":
          data1.layoutDetailsDtos.forEach((item) => {
            if (
              item.fieldName == "deliveryDate" ||
              item.fieldName == "reviewTime"
            ) {
              item.visible = false;
              for (let i = 0; i < mockData.layoutDetailsDtos.length; i++) {
                if (
                  mockData.layoutDetailsDtos[i].fieldName == "deliveryDate" ||
                  mockData.layoutDetailsDtos[i].fieldName == "reviewTime"
                ) {
                  mockData.layoutDetailsDtos[i].visible = item.visible;
                }
              }
            } else if (item.fieldName == "gmtCreate") {
              item.visible = true;
              for (let i = 0; i < mockData.layoutDetailsDtos.length; i++) {
                if (mockData.layoutDetailsDtos[i].fieldName == "gmtCreate") {
                  mockData.layoutDetailsDtos[i].visible = item.visible;
                }
              }
            }
          });
          this.configuration = data1.layoutDetailsDtos;
          this.configurationArr[0] = mockData;
          break;
        case "deliveryDate":
          data1.layoutDetailsDtos.forEach((item) => {
            if (
              item.fieldName == "gmtCreate" ||
              item.fieldName == "reviewTime"
            ) {
              item.visible = false;
              for (let i = 0; i < mockData.layoutDetailsDtos.length; i++) {
                if (
                  mockData.layoutDetailsDtos[i].fieldName == "gmtCreate" ||
                  mockData.layoutDetailsDtos[i].fieldName == "reviewTime"
                ) {
                  mockData.layoutDetailsDtos[i].visible = item.visible;
                }
              }
            } else if (item.fieldName == "deliveryDate") {
              item.visible = true;
              for (let i = 0; i < mockData.layoutDetailsDtos.length; i++) {
                if (mockData.layoutDetailsDtos[i].fieldName == "deliveryDate") {
                  mockData.layoutDetailsDtos[i].visible = item.visible;
                }
              }
            }
          });
          this.configuration = data1.layoutDetailsDtos;
          this.configurationArr[0] = mockData;
          break;
        case "reviewTime":
          data1.layoutDetailsDtos.forEach((item) => {
            if (
              item.fieldName == "gmtCreate" ||
              item.fieldName == "deliveryDate"
            ) {
              item.visible = false;
              for (let i = 0; i < mockData.layoutDetailsDtos.length; i++) {
                if (
                  mockData.layoutDetailsDtos[i].fieldName == "gmtCreate" ||
                  mockData.layoutDetailsDtos[i].fieldName == "deliveryDate"
                ) {
                  mockData.layoutDetailsDtos[i].visible = item.visible;
                }
              }
            } else if (item.fieldName == "reviewTime") {
              item.visible = true;
              for (let i = 0; i < mockData.layoutDetailsDtos.length; i++) {
                if (mockData.layoutDetailsDtos[i].fieldName == "reviewTime") {
                  mockData.layoutDetailsDtos[i].visible = item.visible;
                }
              }
            }
          });
          this.configuration = data1.layoutDetailsDtos;
          this.configurationArr[0] = mockData;
          break;
        default:
          break;
      }
    },
    /**
     * selectionChange
     */
    selectionChange(val) {
      // console.log(val)
      this.multipleSelection = val;
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableData) {},

    /**
     *新增销售订单弹窗
     */
    handleClick(val) {
      switch (val) {
        case "add":
          const route = this.$store.state.tagsView.visitedViews.find(
            (item) => item.name == "OrderReceipt"
          );
          if (route) {
            if (route.title.indexOf("编辑") !== -1) {
              this.$confirm("已打开的单据正在编辑中，是否放弃保存？", "提示", {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning",
              })
                .then(() => {
                  this.$store
                    .dispatch("tagsView/delView", route)
                    .then(({ visitedViews }) => {
                      this.$router.push({
                        name: "OrderReceipt",
                        query: { id: "" },
                      });
                    });
                })
                .catch(() => {
                  //取消就跳转到已经打开的单据
                  this.$router.push(route);
                });
            } else {
              this.$store
                .dispatch("tagsView/delView", route)
                .then(({ visitedViews }) => {
                  this.$router.push({
                    name: "OrderReceipt",
                    query: { id: "" },
                  });
                });
            }
          } else {
            this.$router.push({ name: "OrderReceipt", query: { id: "" } });
          }
          break;
        case "submit":
          const arr = [];
          for (let i = 0; i < this.multipleSelection.length; i++) {
            if (this.multipleSelection[i].state !== "REVIEWED") {
              this.$message.warning("选中的订单必须为审核");
              return;
            }
            arr.push(this.multipleSelection[i].id);
          }
          if (!arr.length) {
            this.$message.warning("批量提交失败，请先选择订单");
            return;
          }
          this.stateLoading(val, true);
          batchSubmit({ setList: arr })
            .then((res) => {
              if (res.success) {
                this.$message.success("批量提交成功");
                this.getTableData();
                this.stateLoading(val, false);
              } else {
                this.$message.error("批量提交失败");
                this.stateLoading(val, false);
              }
            })
            .catch((err) => {
              this.$message.error("发生一些未知的错误...请稍后重试");
              this.stateLoading(val, false);
            });

          break;
        case "import":
          this.importOutOrder();
          break;
      }
    },
    getSaleOrderAccordingToId(id) {
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == "OrderReceipt"
      );
      if (route) {
        if (route.title.indexOf("编辑") !== -1) {
          this.$confirm("已打开的单据正在编辑中，是否放弃保存？", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          })
            .then(() => {
              this.$store
                .dispatch("tagsView/delView", route)
                .then(({ visitedViews }) => {
                  this.$router.push({ name: "OrderReceipt", query: { id } });
                });
            })
            .catch(() => {
              //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        } else {
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "OrderReceipt", query: { id } });
            });
        }
      } else {
        this.$router.push({ name: "OrderReceipt", query: { id } });
      }
    },
    // 导入外部订单
    importOutOrder() {
      // 拿对应的dialog数据
      this.ImportLayerId = this.$layer.iframe({
        content: {
          content: ImportOutOrder,
          parent: this,
        },
        area: ["1100px", "650px"],
        title: "导入外部订单",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1100, 650),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    // 导入外部订单确定
    async importOutOrderEmit(selectedList) {
      const arr = selectedList.map((item) => {
        return Number(item.id);
      });
      const res = await setImportOutOrder({ ids: arr });
      if (res.success) {
        const params = Object.assign({}, this.pager, this.formData);
        this.getTableData(params);
        this.$message.success("导入成功");
      }
    },
    //根据订单号生成二维码
    generateQRCode(row, qrcodeRef) {
      if (qrcodeRef && row) {
        const dbName = window.sessionStorage.getItem('dbName')
        const customerName = md5(row.customerName)
        let url = `${window.productionSchedulePaht}?dbName=${dbName}&code=${row.code}&customerName=${customerName}`

        console.log(url,'url');
        // 清空之前的二维码
        qrcodeRef.innerHTML = "";
        new QRCode(qrcodeRef, {
          text: url,
          width: 150,
          height: 150,
          colorDark: "#000000",
          colorLight: "#ffffff",
          correctLevel: QRCode.CorrectLevel.H,
        });
      }
    }
  },
};
</script>
<style lang="scss" scoped>
.add_popper {
  margin: -6px -12px 0;
  max-height: 175px;
  overflow: auto;
  li {
    cursor: pointer;
    font-size: 14px;
    line-height: 24px;
    height: 24px;
    padding: 0 16px;
    transition: all 0.3s;
    &:hover {
      background-color: #f6f6f6;
    }
  }
  .part_checked {
    vertical-align: baseline;
    &::after {
      font-family: element-icons !important;
      float: right;
      color: #c7c7c7;
      content: "\e6da";
    }
  }
}
.buttons {
  display: flex;
  justify-content: flex-start;
}
.orderTable {
  ::v-deep .el-table__fixed-body-wrapper {
    height: calc(100% - 47px) !important;
  }
}
</style>
