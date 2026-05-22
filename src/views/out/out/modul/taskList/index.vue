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
        :defaultProps="props"
        :defaultOptions="options.process"
        @doSearch="doSearch"
        @doReset="doReset"
        @selectChange="searchSelectChange"
        @layout_refresh="hanleLayoutData"
      />
      <!-- table -->
      <AdvancedForm
        v-loading="loading"
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager.sync="pager"
        fun-type="search"
        :status-show-btn="false"
        :show-select="true"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
        @cell_change="handleTableChange"
      >
      </AdvancedForm>
    </div>
    <div class="dialog-footer">
      <el-button @click="close()">取 消</el-button>
      <el-button
        slot="left"
        type="primary"
        size="mini"
        v-permission="['admin', 'out:add']"
        :disabled="enabled"
        :loading="confirmLoading"
        @click="taskToDetail"
        >确 定</el-button
      >
    </div>
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { initData } from '@/api/data'
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
import btns from "../../components/buttons";
import crudOut from "@/api/out/out/task.js";
import CRUD, { presenter, header, crud } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import crudOperation from "@crud/CRUD.operation";
import DateRangePicker from "@/components/DateRangePicker";
import pagination from "@crud/Pagination";
import columnEditor from "@/components/ColumnEditor";
import {
  getProcessType,
  getProcessSon,
  taskToDetail,
} from "@/api/out/out/task.js";
import { outTaskDel } from "@/api/out/out/index.js";
import bus from "@/utils/bus";
export default {
  name: "TaskList",
  components: {
    crudOperation,
    rrOperation,
    DateRangePicker,
    btns,
    pagination,
    columnEditor,
    AdvancedForm
  },
  cruds() {
    return CRUD({
      url: "mes/out/taskList",
      crudMethod: { ...crudOut },
    });
  },
  mixins: [presenter(), header(), crud()],
  props:{
    layerid: {
      type: String,
      default: "",
    }
  },
  data() {
    const that = this;
    return {
      props: {
        value: "id",
        label: "name",
        disabled: "enabled",
        multiple: true,
        lazy: true,
        async lazyLoad(node, resolve) {
          if (node.data && node.level !== 0 && node.hasChildren) {
            const id = node.data.pid || node.data.id;
            const res = await getProcessSon(id);
            if (res.success) {
              that.handleProcess(res.data.content, true);
              resolve(res.data.content);
            } else {
              resolve(node);
            }
          } else {
            resolve(node);
          }
        },
      },
      // 外协单列配置
      tableColumn: [],
      // 允许点击开单
      enabled: true,
      // 显隐开单
      permission: {
        add: ["admin", "out:add"],
        edit: ["admin", "out:edit"],
        del: ["admin", "out:delete"],
        finish: ["admin", "out:finish"],
      },
      // 下拉选项
      options: {
        // 工艺选项
        process: [],
        // 时间选项
        time: [
          {
            label: "创建时间",
            value: false,
          },
          {
            label: "交货时间",
            value: true,
          },
        ],
      },
      // 选中的任务
      selectedTask: [],
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: '/mes/out/taskList',
      fileList: [],
      importLoading: false,
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 150,
        visible: true,
        buttonData: [
          {
            type: "danger",
            icon: "el-icon-delete",
            handleType: "delete",
            text: "作废",
            btnPermissionSingle: "out:delete",
          },
        ],
      },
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
      },
      confirmLoading: false
    };
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem('dbName')
      }
    }
  },
  created() {
  },
  mounted() {
    // this.getTableColumn();
    this.getProcessType();
    this.hanleLayoutData();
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
      this.getTableData(this.pager);
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.$refs["searchForm"].copyFromData({
        enabled: "true",
        dateType: "制单日期"
      });
      this.searchSelectChange("制单日期", {fieldName: "dateType"});
      this.formData = this.$refs["searchForm"].returnFormData();
      this.pager.current = 1;
      this.getTableData({ current: 1, size: 10 });
    },
    // 获取表格数据
    async getTableData(paper) {
      this.loading = true;
      let params = Object.assign({}, paper, this.formData);
      params.sort = ['id,desc'];
      params = this.removeEmptyValues(params);
      delete params.dateType;
      const res = await initData(this.url, params);
      this.switchId = []
      this.loading = false;
      if (res.success) {
        this.tableData = res.data;
        this.tableData.content.forEach(item => {
          if (!item.enabled) this.switchId.push(item.id)
        })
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
      const mockData = findConfig("1262");
      const mockData2 = findConfig("1263");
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
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      data2.layoutDetailsDtos.push(this.tableOperate);
      data2.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      this.getTableData(this.pager);
      getSelectData(data1.layoutDetailsDtos);
      this.$nextTick(() => {
        this.$refs["searchForm"].copyFromData(this.formData);
        this.searchSelectChange("制单日期", {fieldName: "dateType"});
        this.formData = this.$refs["searchForm"].returnFormData();
      })
    },
    // 顶部搜索框选择变更
    searchSelectChange(val, item) {
      console.log(val, item);
      let params = {};
      if (item.fieldName == 'dateType') {
        switch (val) {
          case "制单日期":
            this.formData = this.$refs["searchForm"].returnFormData();
            params = Object.assign(this.formData, {
              lastUseCreate: []
            });
            this.$refs["searchForm"].copyFromData(params);
            // 按创建日期查询
            this.configuration.forEach(item1 => {
              if (item1.fieldName == 'gmtCreate') {
                item1.visible = true;
              }
              if (item1.fieldName == 'lastUseCreate') {
                item1.visible = false;
              }
            })
            break;
          case "使用日期":
            // 按近期使用时间查询
            this.formData = this.$refs["searchForm"].returnFormData();
            params = Object.assign(this.formData, {
              gmtCreate: []
            });
            this.$refs["searchForm"].copyFromData(params);
            this.configuration.forEach(item1 => {
              if (item1.fieldName == 'gmtCreate') {
                item1.visible = false;
              }
              if (item1.fieldName == 'lastUseCreate') {
                item1.visible = true;
              }
            })
            break;
          default:
            break;
        }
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
        case 'delete':
          // 作废
          this.$prompt("请输入作废理由", "", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
          }).then(async ({ value }) => {
            const res = await outTaskDel(row.id, value);
            if (res.success) {
              this.$message({
                message: "作废成功",
                type: "success",
              });
              this.getTableData(this.pager);
            }
          });
          break;
        default:
          break;
      }
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableData) {},
    close() {
      this.$parent.$parent.showTask = false;
    },
    async getTableColumn() {
      const res = await crudOut.outListColumn();
      if (res.success) {
        console.log(res, "rescolumn");
        this.tableColumn = res.data.content;
      }
    },
    // 显示开单
    async taskToDetail() {
      this.confirmLoading = true
      const res = await taskToDetail(this.selectedTask);
      if (res.success) {
        res.data.content.forEach((item) => {
          const f = this.selectedTask.filter((i) => i.id === item.taskId);
          if (f.length) {
            item.workPartRemark = f[0].workPartRemark;
            item.workRemark = f[0].workRemark;
          }
        });
        this.confirmLoading = false
        this.$emit("taskToDetail", res.data.content);
        bus.$emit("taskToDetail", res.data.content);
        this.$layer.close(this.layerid);
      }else{
        this.confirmLoading = false
      }
    },
    // 选中值变化
    selectionChange(val) {
      if (val.length > 0) {
        this.selectedTask = val;
        this.enabled = false;
      } else {
        this.enabled = true;
      }
    },
    // 获取工艺选项
    async getProcessType() {
      const res = await getProcessType();
      if (res.success) {
        this.options.process = res.data.content;
        this.handleProcess(this.options.process);
      }
    },
    // 处理工艺
    handleProcess(arr, leaf) {
      arr.forEach((item) => {
        item.enabled = !item.enabled;
        if (item.name === "无线胶装") {
          item.leaf = true;
        }
        if (leaf) {
          if (!item.children || item.children.length === 0) {
            item.leaf = true;
          }
        } else {
          item.leaf = false;
        }

        if (item.hasChildren && item.children && item.children.length > 0) {
          this.handleProcess(item.children);
        }
      });
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .comp .comp_btn {
  top: -48px;
}

.createnew-dialog {
  ::v-deep .el-dialog__header {
    padding: 0;
    padding-top: 10px;
  }
  ::v-deep .el-dialog__headerbtn {
    top: 22px;
    right: 26px;
  }
  ::v-deep .el-dialog__body {
    padding: 5px 15px;
  }
}

::v-deep .filter-item.el-cascader {
  padding-top: 3px;
}
.app-container {
  .title {
    font-size: 16px;
    font-weight: bold;
    padding-bottom: 10px;
    text-align: center;
  }
}
::v-deep .el-table__header {
  .cell {
    min-width: 40px;
    word-break: keep-all;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
.dialog-footer {
  float: right;
}
</style>
