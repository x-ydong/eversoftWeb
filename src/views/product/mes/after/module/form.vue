<template>
  <div class="record_form">
    <el-dialog
      id="record_dialog"
      :visible.sync="recordDialogVisible"
      append-to-body
      :close-on-click-modal="false"
      width="1280px"
      top="10vh"
    >
      <!-- 标题 -->
      <div class="record_title">
        <span :class="checked == 1 ? 'active' : ''" @click="checked = 1"
          >印后报工记录</span
        >
        /
        <span :class="checked == 2 ? 'active' : ''" @click="checked = 2"
          >其他工作量报工记录</span
        >
      </div>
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
          @selectChange="searchSelectChange"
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
          v-if="checked == 1"
          v-loading="loading"
          :configuration="tableConfiguration"
          :table-data="tableDatas"
          :pager.sync="pager"
          fun-type="search"
          :status-show-btn="false"
          :show-select="true"
          @tableBtnClick="tableBtnClick"
          @queryTableData="getTableDatas"
          @cell_change="handleTableChange"
        >
          <!-- 选择checkbox根据需要添加 -->
          <!-- <template slot="selection">
            <el-table-column type="selection" width="55" />
          </template> -->
        </AdvancedForm>
        <AdvancedForm
          v-if="checked == 2"
          v-loading="loading"
          :configuration="tableConfiguration1"
          :table-data="tableDatas"
          :pager.sync="pager"
          fun-type="search"
          :status-show-btn="false"
          :show-select="true"
          @queryTableData="getTableDatas"
        >
          <!-- 选择checkbox根据需要添加 -->
          <!-- <template slot="selection">
            <el-table-column type="selection" width="55" />
          </template> -->
        </AdvancedForm>
      </div>
      <!-- 编辑报工数量 -->
      <workRecordForm
        :show-record-form.sync="showRecordForm"
        :record-form-obj="recordFormObj"
        @refresh="doSearch"
      />
      <!-- 交接 -->
      <handOverForm
        :show-hand-over-form.sync="showHandOverForm"
        :hand-over-form-obj="handOverFormObj"
        @refresh="doSearch"
      />
      <!-- 驳回 -->
      <recordBackForm
        :show-back-form.sync="showBackForm"
        :back-form-obj="backFormObj"
        type="after"
        @refresh="doSearch"
      />
    </el-dialog>
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
import { Notification } from "element-ui";
import { previewForm } from "@/api/common";
import { getDepts, getDeptSuperior } from "@/api/system/dept";
import { downloadFile, handleDisabled } from "@/utils/index";
import workOption from "@/api/production/workSheet";
import { initData, download } from "@/api/data";
import columnEditor from "@/components/ColumnEditor";
import mesMethods from "@/api/production/mes-after";
import DateRangePicker from "@/components/DateRangePicker";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { LOAD_CHILDREN_OPTIONS } from "@riophae/vue-treeselect";
import workRecordForm from "@/views/product/mes/components/workRecordForm";
import handOverForm from "@/views/product/mes/components/handoverForm";
import recordBackForm from "@/views/product/mes/components/recordBackForm";

const defaultQuery = {
  current: 1,
  size: 10,
  workGroup: "POSTPRINT",
};
export default {
  name: "RecordForm",
  components: {
    columnEditor,
    Treeselect,
    DateRangePicker,
    workRecordForm,
    handOverForm,
    recordBackForm,
    AdvancedForm
  },
  props: {
    machineId: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      processList: [],
      depts: [],
      sheetTypes: [],
      machineList: null,
      queryParams: {
        current: 1,
        size: 10,
        workGroup: "POSTPRINT",
      },
      tableColumn: [],
      customers: [],
      copyCus: [],
      tableData: [],
      recordDialogVisible: false,
      opters: [],
      total: null,
      downLoad: false,
      // 表格勾选
      selected: [],
      showRecordForm: false,
      recordFormObj: {},
      showHandOverForm: false,
      handOverFormObj: {},
      showBackForm: false,
      backFormObj: {},
      tableLoading: false,
      checked: 1,
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      fileList: [],
      importLoading: false,
      configuration: [],
      tableConfiguration: [],
      tableConfiguration1: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 300,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "",
            handleType: "Over",
            text: "交接",
            btnPermissionSingle: "afterhistory:handovert",
          },
          {
            type: "text",
            icon: "el-icon-document-remove",
            handleType: "back",
            text: "驳回",
            btnPermissionSingle: "afterhistory:reject",
          },
          {
            type: "text",
            icon: "el-icon-edit",
            handleType: "review",
            text: "编辑",
            btnPermissionSingle: "afterhistory:update",
          },
          {
            type: "text",
            icon: "",
            handleType: "Qrcode",
            text: "打印条码",
            btnPermissionSingle: "afterhistory:update"
          },
        ],
      },
      buttonList: [
        {
          col: "primary",
          type: "download",
          text: "导出",
          btnPermissionSingle: "afterhistory:download",
          btnLoading: false,
          icon: 'el-icon-upload2',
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
      tableDatas: {},
      funType: "search",
      multipleSelection: [],
      formData: {
      },
    };
  },
  watch: {
    checked(val) {
      // if (val == 1) {
      //   this.getTableColumn();
      // } else {
      //   this.getOtherTableColumn();
      // }
      this.getTableDatas(this.pager);
    },
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem('dbName')
      }
    }
  },
  mounted() {
    this.getDepts();
    // this.setDefaultTime();
    this.tableOperate.buttonData = buttonDataPermission(
      this.tableOperate.buttonData,
      "btnPermissionSingle"
    );
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = this.$refs["searchForm"].returnFormData();
      this.getTableDatas(this.pager);
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.setDefaultTime();
      this.$refs["searchForm"].copyFromData(this.formData);
      this.formData = this.$refs["searchForm"].returnFormData();
      this.pager.current = 1;
      this.getTableDatas({ current: 1, size: 10 });
    },
    // 获取表格数据
    async getTableDatas(paper) {
      this.loading = true;
      let params = Object.assign({}, paper, this.formData);
      params.sort = ['id,desc'];
      params.workGroup = "POSTPRINT";
      params = this.removeEmptyValues(params);
      this.tableLoading = true;
      let url = '/mes/work-record'
      if (this.checked == 1) {
        url = '/mes/work-record'
      } else {
        url = '/mes/work-load/queryRecord'
      }
      const res = await initData(url, params);
      if (res.success) {
        this.tableDatas = res.data;
        this.loading = false;
      } else {
        this.loading = false;
      }
    },
    // 处理空数据
    removeEmptyValues(obj) {
      return Object.entries(obj).reduce((acc, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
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
      const mockData = findConfig("1780");
      const mockData2 = findConfig("1781");
      const mockData3 = findConfig("1782");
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
      //       fieldName: "permissionsName",
      //       label: "权限名称",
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
      //       sort: 10,
      //       fieldName: "enabledTime",
      //       label: "启动时间",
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
      //       fieldName: "disabledTime",
      //       label: "停用时间",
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
      //   ]
      // };
      // const mockData3 = {
      //   businessType: null,
      //   id: "1481",
      //   name: '用户管理下部',
      //   layoutDetailsDtos: [
      //     {
      //       id: "111",
      //       layoutId: "1481",
      //       userId: '1',
      //       sort: 10,
      //       fieldName: "permissionsName",
      //       label: "权限名称",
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
      //       sort: 10,
      //       fieldName: "enabledTime",
      //       label: "启动时间",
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
      //       fieldName: "disabledTime",
      //       label: "停用时间",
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
      //   ]
      // };
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      const data3 = JSON.parse(JSON.stringify(mockData3));
      data2.layoutDetailsDtos.push(this.tableOperate);
      data2.layoutDetailsDtos.push(this.emptyColumn);
      data3.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.tableConfiguration1 = data3.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2, mockData3];
      getSelectData(data1.layoutDetailsDtos);
      this.$nextTick(() => {
        this.setDefaultTime();
        this.$refs["searchForm"].copyFromData(this.formData);
        this.formData = this.$refs["searchForm"].returnFormData();
        this.getTableDatas(this.pager);
      })
    },
    // 顶部搜索框选择变更
    searchSelectChange(val, item) {
      console.log(val, item);
    },
    /**
     *顶部点击事件
     */
    handleClick(val) {
      switch (val) {
        case "download":
          this.outPort(val);
          break;
      }
    },
    stateLoading(type, state = true) {
      this.buttonList.some((v) => {
        if (v.type == type) {
          v.btnLoading = state;
        }
      });
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      console.log(row, handleType);
      switch (handleType) {
        case 'Over':
          this.handOver(row);
          break;
        case 'back':
          this.back(row);
          break;
        case 'review':
          this.edit(row);
          break;
        case 'Qrcode':
          this.printQrcode(row);
          break;
        default:
          break;
      }
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableData) {},
    setDefaultTime() {
      // 获取新的时间(2019.4.12）
      const date = new Date();
      // 获取当前时间的年份转为字符串
      const year = date.getFullYear().toString(); // '2019'
      // 获取月份，由于月份从0开始，此处要加1，判断是否小于10，如果是在字符串前面拼接'0'
      const month =
        date.getMonth() + 1 < 10
          ? "0" + (date.getMonth() + 1).toString()
          : (date.getMonth() + 1).toString(); // '04'
      // 获取天，判断是否小于10，如果是在字符串前面拼接'0'
      const da =
        date.getDate() < 10
          ? "0" + date.getDate().toString()
          : date.getDate().toString(); // '12'
      // 字符串拼接，开始时间，结束时间
      const end = year + "-" + month + "-" + da + " " + "23:59:59";
      const beg = year + "-" + month + "-01" + " " + "00:00:00";
      this.formData.gmtCreate = [beg, end];
      // this.$set(this.queryParams, "gmtCreate", [beg, end]);
      // this.$forceUpdate();
    },

    getDepts() {
      getDepts().then((res) => {
        this.depts = res.data.content.map(function (obj) {
          obj.isDisabled = !obj.enabled;
          if (obj.hasChildren) {
            obj.children = null;
          }
          return obj;
        });
      });
    },

    // 获取厚道工艺
    getBackProcess() {
      mesMethods.queryBackProcess().then((res) => {
        if (res.success) {
          this.processList = res.data.content;
        }
      });
    },

    // 获取弹窗内部门数据
    loadDepts({ action, parentNode, callback }) {
      if (action === LOAD_CHILDREN_OPTIONS) {
        getDepts({ pid: parentNode.id }).then((res) => {
          parentNode.children = res.data.content.map(function (obj) {
            obj.isDisabled = !obj.enabled;
            if (obj.hasChildren) {
              obj.children = null;
            }
            return obj;
          });
          setTimeout(() => {
            callback();
          }, 200);
        });
      }
    },

    getSupDepts(deptId) {
      getDeptSuperior(deptId).then((res) => {
        const data = res.data.content.content;
        this.buildDepts(data);
        this.depts = data;
      });
    },

    buildDepts(depts) {
      depts.forEach((data) => {
        data.isDisabled = !data.enabled;
        if (data.children) {
          this.buildDepts(data.children);
        }
        if (data.hasChildren && !data.children) {
          data.children = null;
        }
      });
    },

    openDialog() {
      this.recordDialogVisible = true;
      this.hanleLayoutData();
      // this.getTableColumn();
      // this.getTableDatas(this.pager);
    },

    // 导出
    outPort(val) {
      this.stateLoading(val)
      // this.downLoad = true;
      const url = "/mes/work-record/download";
      this.formData = this.$refs["searchForm"].returnFormData();
      this.formData.workGroup = "POSTPRINT";
      download(url, this.formData)
        .then((result) => {
          downloadFile(result, "印后报工数据", "xlsx");
          this.stateLoading(val, false)
        })
        .catch(() => {
          this.stateLoading(val, false)
        });
    },

    queryOpter(e) {
      if (e) {
        mesMethods.queryOptioner(this.machineId).then((res) => {
          if (res.success) {
            this.opters = res.data.content;
          }
        });
      }
    },

    getSheetType(e) {
      if (e) {
        workOption.getWorkType().then((res) => {
          if (res.success) {
            this.sheetTypes = res.data.content;
          }
        });
      }
    },

    queryCustomer(e) {
      if (e) {
        const params = {
          current: 0,
          size: 9999,
          sort: ["id,desc"],
        };
        const cusUrl = "/base/customer";
        initData(cusUrl, params).then((res) => {
          if (res.success) {
            this.customers = res.data.content;
            this.copyCus = res.data.content;
          }
        });
      }
    },

    // 获取印刷设备
    getPrintMachine() {
      mesMethods.queryAfterMachine().then((res) => {
        if (res.success) {
          this.machineList = res.data.content;
        }
      });
    },

    refreshColumn() {},

    // 获取表格列配置数据
    getTableColumn() {
      mesMethods.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },
    // 获取表格列配置数据
    getOtherTableColumn() {
      mesMethods.getOtherTableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },
    tableSelected(val) {
      this.selected = val;
    },
    // 驳回
    async back(row) {
      this.backFormObj = row;
      this.showBackForm = true;
    },
    handleDisabled,
    edit(row) {
      this.recordFormObj = row;
      this.showRecordForm = true;
    },
    handOver(row) {
      this.handOverFormObj = row;
      this.showHandOverForm = true;
    },
    // 打印条码
    async printQrcode(row) {
      console.log(row, "row");
      if (row.planId) {
        const res = await mesMethods.queryQrcode(row.workGroup, row.planId);
        if (res.success) {
          const qrcode = res.data.content;
          if (!qrcode) {
            this.$message({
              message: "当前任务暂不支持打印",
              type: "warning",
            });
            return;
          }
          const arr = [];
          const obj = [];
          obj.push({
            qrcode: qrcode,
            customerName: row.customerName || "",
            paper: row.paper || "",
            prodName: row.prodName || "",
            prodSpec: row.prodSpec || "",
            title: row.partName || "",
            workCode: row.workCode || "",
            finish: row.finish || 0,
            orderCode: row.orderCode || "",
            moldingSize: row.moldingSize || "",
            processDesc: row.processDesc || "",
          });
          arr.push(obj);
          const params = {
            templateId: "4f3113101a3143f4a9a31c7f91bd7581",
            json: JSON.stringify(arr),
            format: "pdf",
            inline: true,
          };
          previewForm(params).then((res) => {
            if (res.code == 0 && res.data) {
              window.open(
                `${
                  process.env.NODE_ENV === "development"
                    ? process.env.VUE_APP_PRINT_REPORT_API
                    : window.PRINT_REPORT_API
                }/pdf/${res.data}`
              );
            } else {
              Notification.error({
                title: res.msg,
              });
            }
          });
          // .catch(() => { })
        }
      }
    },
  },
};
</script>
<style scoped>
.record_title {
  position: absolute;
  top: 20px;
  font-size: 18px;
  font-weight: bold;
  color: #666;
  padding-left: 2px;
}

/deep/.tabBeyond .el-table__fixed-right {
  right: 15px !important;
}

/deep/.tableBody .el-table__fixed-right {
  height: calc(100% - 15px) !important;
}

/deep/ .el-table__fixed-right-patch {
  width: 15px !important;
}

/deep/ .el-table__header-wrapper > table {
  margin-right: 15px !important;
}

/deep/.tableBody .el-table__fixed-right-patch {
  width: 15px !important;
}

/deep/.tableBody .el-table__body-wrapper::-webkit-scrollbar {
  width: 15px;
  height: 15px;
}

/deep/.tableBody
  .el-table__fixed-right
  .el-table__fixed-body-wrapper
  .el-table__body {
  margin-bottom: 9px !important;
}
</style>

<style lang="scss">
#record_dialog {

  .vue-treeselect__placeholder,
  .vue-treeselect__single-value {
    line-height: 28px;
  }

  .vue-treeselect__control {
    height: 28px;
  }

  .vue-treeselect {
    top: 9px;
  }

  .el-dialog {
    background: #fafafa;
  }
}
.record_title span {
  cursor: pointer;
}
.active {
  color: #66b1ff;
}
</style>
