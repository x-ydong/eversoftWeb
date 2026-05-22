<template>
  <div class="app-container">
    <div class="dynamicForm">
      <!-- 顶部搜索栏 -->
      <AdvancedForm
        ref="searchForm"
        form-name="'searchForm'"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        :fun-type="funType"
        @doSearch="doSearch"
        @doReset="doReset"
        @selectChange="addOperate"
        @layout_refresh="hanleLayoutData"
      />
      <!-- 按钮 -->
      <div class="buttons">
        <el-button
          v-for="(item, index) in buttonList"
          :key="index"
          style="margin: 2px 10px 2px 0px"
          :type="item.col"
          size="mini"
          :loading="item.btnLoading"
          :icon="item.icon"
          @click="handleClick(item.type)"
        >
          {{ item.text }}
        </el-button>
      </div>
      <!-- table -->
      <AdvancedForm
        v-loading="loading"
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager.sync="pager"
        fun-type="search"
        :status-show-btn="false"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
      >
        <!-- expand-->
        <template slot="expand">
          <el-table-column type="expand">
            <template slot-scope="props">
              <el-form label-position="left" inline class="demo-table-expand">
                <el-form-item label="请求方法">
                  <span>{{ props.row.method }}</span>
                </el-form-item>
                <el-form-item label="请求参数">
                  <span>{{ props.row.params }}</span>
                </el-form-item>
              </el-form>
            </template>
          </el-table-column>
        </template>
      </AdvancedForm>
    </div>
    <el-dialog
      :visible.sync="dialog"
      title="异常详情"
      append-to-body
      top="30px"
      width="85%"
    >
      <pre v-highlightjs="errorInfo"><code class="java" /></pre>
    </el-dialog>
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { initData, download } from "@/api/data";
import DateRangePicker from "@/components/DateRangePicker";
import {
  delAllInfo,
  getErrDetail,
  delAllError,
  tableColumn,
} from "@/api/monitor/log";
import CRUD, { presenter } from "@crud/crud";
import AdvancedForm from "@/components/AdvancedForm";
import { getToken } from "@/utils/auth";
export default {
  name: "Logs",
  // eslint-disable-next-line vue/no-unused-components
  components: {
    DateRangePicker,
    AdvancedForm,
  },
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      logUrl: "api/logs",
      errorLogUrl: "api/logs/error",
      fileList: [],
      importLoading: false,
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 200,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
          },
        ],
      },
      // 自定义按钮
      buttonList: [
        {
          col: "danger",
          type: "delete",
          text: "清空",
          btnLoading: false,
          icon: "el-icon-delete",
        },
      ],
      configurationArr: [],
      buttonData: [],
      pager: {
        current: 1,
        size: 10,
      },
      loading: true,
      emptyColumn: {
        visible: true,
      },
      tableData: {},
      funType: "search",
      multipleSelection: [],
      formData: {
        logType: "操作日志",
      },
      errorInfo: "",
      dialog: false,
      query: {
        blurry: "",
        gmtCreate: "",
        sort: ["id,desc"],
        current: 1,
        size: 10,
      },
      delAllLoading: false,
      loading: true,
      total: 0,
      options: [
        { label: "操作日志", value: 0 },
        { label: "错误日志", value: 1 },
      ],
      // 判断当前是请求的日志数据类型  0-正常 ; 1-错误
      logType: "操作日志",
      // 表格列数据
      tableColumn: [],
    };
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
  },

  created() {
    // this.getTableColumn()
    // 默认请求非错误日志
    // this.fetchData()
    this.hanleLayoutData();
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = this.$refs["searchForm"].returnFormData();
      this.getTableData(this.pager);
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.$refs["searchForm"].copyFromData({
        logType: "操作日志",
      });
      this.addOperate("操作日志", { fieldName: "logType" });
      this.formData = this.$refs["searchForm"].returnFormData();
      this.pager.current = 1;
      this.getTableData({ current: 1, size: 10 });
    },
    // 获取表格数据
    async getTableData(paper) {
      this.loading = true;
      let params = Object.assign({}, paper, this.formData);
      params = this.removeEmptyValues(params);

      let url = "";
      params.logType === "操作日志"
        ? (url = this.logUrl)
        : (url = this.errorLogUrl);

      delete params.logType;

      const res = await initData(url, params);

      this.loading = false;
      if (res.success) {
        this.tableData = res.data;
      }
    },
    // 处理空数据
    removeEmptyValues(obj) {
      return Object.entries(obj).reduce((acc, [key, value]) => {
        if (value !== null && value !== undefined && value !== "") {
          acc[key] = value;
        }
        return acc;
      }, {});
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig("1580");
      const mockData2 = findConfig("1581");
      // const mockData = {
      //   businessType: null,
      //   id: "1480",
      //   name: '用户管理上部',
      //   layoutDetailsDtos: [
      //     {
      //       id: "111",
      //       layoutId: "1480",
      //       userId: '1',
      //       sort: 10,
      //       fieldName: "blurry",
      //       label: "模糊搜索",
      //       width: 6,
      //       inputType: "input",
      //       visible: true,
      //       readonly: false,
      //       layoutType: "form",
      //       dataSource: "",
      //       validateRules: [],
      //       filterable: false,
      //       sortable: false,
      //     },
      //   ]
      // };
      // const mockData2 = {
      //   businessType: null,
      //   id: "1481",
      //   name: '用户管理下部',
      //   layoutDetailsDtos: [
      //     {
      //       id: "111",
      //       layoutId: "1481",
      //       userId: '1',
      //       sort: 10,
      //       fieldName: "requestIp",
      //       label: "IP",
      //       width: 150,
      //       inputType: "text",
      //       visible: true,
      //       readonly: true,
      //       layoutType: "table",
      //       dataSource: "",
      //       validateRules: [],
      //       filterable: false,
      //       sortable: false,
      //     },
      //     {
      //       id: "111",
      //       layoutId: "1481",
      //       userId: '1',
      //       sort: 20,
      //       fieldName: "username",
      //       label: "用户名",
      //       width: 90,
      //       inputType: "text",
      //       visible: true,
      //       readonly: true,
      //       layoutType: "table",
      //       dataSource: "",
      //       validateRules: [],
      //       filterable: false,
      //       sortable: false,
      //     },
      //     {
      //       id: "111",
      //       layoutId: "1481",
      //       userId: '1',
      //       sort: 10,
      //       fieldName: "address",
      //       label: "IP来源",
      //       width: 100,
      //       inputType: "text",
      //       visible: true,
      //       readonly: false,
      //       layoutType: "table",
      //       dataSource: "",
      //       validateRules: [],
      //       filterable: false,
      //       sortable: false,
      //     },
      //     {
      //       id: "111",
      //       layoutId: "1481",
      //       userId: '1',
      //       sort: 10,
      //       fieldName: "browser",
      //       label: "浏览器",
      //       width: 100,
      //       inputType: "text",
      //       visible: true,
      //       readonly: false,
      //       layoutType: "table",
      //       dataSource: "",
      //       validateRules: [],
      //       filterable: false,
      //       sortable: false,
      //     },
      //     {
      //       id: "111",
      //       layoutId: "1481",
      //       userId: '1',
      //       sort: 10,
      //       fieldName: "time",
      //       label: "请求耗时",
      //       width: 100,
      //       inputType: "tag",
      //       visible: true,
      //       readonly: false,
      //       layoutType: "table",
      //       dataSource: "",
      //       validateRules: [],
      //       filterable: false,
      //       sortable: false,
      //     },
      //   ]
      // };
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      // data2.layoutDetailsDtos.push(this.tableOperate);
      data2.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      this.getTableData();
      getSelectData(data1.layoutDetailsDtos);
      this.$nextTick(() => {
        this.$refs["searchForm"].copyFromData(this.formData);
        // 根据判断操作日志还是错误日志进行 操作列的增减
        this.addOperate("操作日志", { fieldName: "logType" });
        this.formData = this.$refs["searchForm"].returnFormData();
      });
    },
    stateLoading(type, state = true) {
      this.buttonList.some((v) => {
        if (v.type == type) {
          v.btnLoading = state;
        }
      });
    },
    addOperate(val, item) {
      if (item.fieldName == "logType") {
        switch (val) {
          case "操作日志":
            const index = this.tableConfiguration.findIndex(
              (res) => res.inputType === "operate"
            );
            if (index !== -1) {
              this.tableConfiguration.splice(index, 1);
            }
            this.getTableData(this.pager);
            break;
          case "错误日志":
            this.tableConfiguration.push(this.tableOperate);
            this.getTableData(this.pager);
            break;
          default:
            break;
        }
      }
    },
    /**
     *顶部点击事件
     */
    handleClick(val) {
      switch (val) {
        case "delete":
          this.confirmDelAll();
          break;
      }
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      switch (handleType) {
        case "review":
          // 打开form弹窗
          this.info(row.id);
          break;
        default:
          break;
      }
    },
    // 获取列配置
    getTableColumn() {
      tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content.filter((item) => {
            return item.field !== "exceptionDetail";
          });
        }
      });
    },

    // 获取异常详情
    info(id) {
      this.dialog = true;
      getErrDetail(id).then((res) => {
        if (res.success) {
          this.errorInfo = res.data.data.exception;
        }
      });
    },

    fetchData() {
      let url = "";
      // 根据当前下拉框的选值切换请求的路径
      this.logType === "操作日志"
        ? (url = this.logUrl)
        : (url = this.errorLogUrl);
      initData(url, this.query).then((res) => {
        if (res.success) {
          this.total = res.data.totalElements;
          this.tableData = res.data.content;
          this.loading = false;
        }
      });
    },

    handleCurrentChange(val) {
      this.query.current = val;
      this.fetchData();
    },

    handleSizeChange(val) {
      this.query.size = val;
      this.fetchData();
    },

    confirmDelAll() {
      let txt = "";
      this.logType === "操作日志" ? (txt = "操作") : (txt = "错误");
      this.$confirm(`确认清空所有${txt}日志吗?`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.delAllLoading = true;
          this.logType === "操作日志" ? this.delAllInfo() : this.delErrorInfo();
        })
        .catch(() => {});
    },

    delAllInfo() {
      delAllInfo()
        .then((res) => {
          if (res.success) {
            this.delAllLoading = false;
            this.$notify.success("删除成功");
            this.getTableData(this.pager);
            // this.fetchData()
          }
        })
        .catch((err) => {
          this.delAllLoading = false;
          console.log(err.response.message);
        });
    },

    delErrorInfo() {
      delAllError()
        .then((res) => {
          if (res.success) {
            this.delAllLoading = false;
            this.$notify.success("删除成功");
            // this.fetchData()
            this.getTableData(this.pager);
          }
        })
        .catch((err) => {
          this.delAllLoading = false;
          console.log(err.response.message);
        });
    },
  },
};
</script>
<style lang="scss" scoped>
.fresh_btn {
  position: absolute;
  right: 63px;
  top: 145px;
  z-index: 9;
}
</style>
<style>
.demo-table-expand {
  font-size: 0;
}
.demo-table-expand label {
  width: 70px;
  color: #99a9bf;
}
.demo-table-expand .el-form-item {
  margin-right: 0;
  margin-bottom: 0;
  width: 100%;
}
.demo-table-expand .el-form-item__content {
  font-size: 12px;
}
</style>
