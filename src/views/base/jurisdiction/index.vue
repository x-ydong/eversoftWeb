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
        @selection_change="selectionChange"
        @cell_change="handleTableChange"
        @switchChange="changeEnabled"
      >
        <!-- 选择checkbox根据需要添加 -->
        <!-- <template slot="selection">
          <el-table-column type="selection" width="55" />
        </template> -->
      </AdvancedForm>
    </div>
    <!--表单渲染-->
    <!-- <eForm ref="form"/> -->
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import columnEditor from "@/components/ColumnEditor";
import crudApi from "@/api/base/jurisdiction";
import eHeader from "./module/header";
import eForm from "./module/form";
import CRUD, { presenter, crud } from "@crud/crud";
import crudOperation from "@crud/CRUD.operation";
import pagination from "@crud/Pagination";
import { handleDisabled } from "@/utils/index";
import { getPermissions } from "@/api/system/AppPermission.js";
import { initData, download } from '@/api/data';
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
export default {
  name: "Die",
  components: {
    eForm,
    AdvancedForm
  },
  cruds() {
    return CRUD({
      title: "权限",
      url: "/erp/permissions-check/queryAll",
      sort: ["id,desc"],
      crudMethod: { ...crudApi },
    });
  },
  mixins: [presenter(), crud()],
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: '/erp/permissions-check/queryAll',
      title: '权限',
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
            type: "primary",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看/编辑",
            btnPermissionSingle: "jurisdiction:edit",
          },
        ],
      },
      // 自定义按钮
      buttonList: [
        {
          col: "primary",
          type: "add",
          text: "新增",
          btnPermissionSingle: "jurisdiction:add",
          btnLoading: false,
          icon: 'el-icon-plus'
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
      },
      dialogFormVisible: false,
      tableColumn: [],
      permission: {
        add: ["admin", "jurisdiction:add"],
        edit: ["admin", "jurisdiction:edit"],
        del: ["admin", "jurisdiction:enable"],
      },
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
    // this.getTableColumn();
    this.hanleLayoutData();
    this.buttonList = buttonDataPermission(
      this.buttonList,
      "btnPermissionSingle"
    );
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
      });
      this.formData = this.$refs["searchForm"].returnFormData();
      this.pager.current = 1;
      this.getTableData({ current: 1, size: 10 });
    },
    // 获取表格数据
    async getTableData(paper) {
      this.loading = true;
      let params = Object.assign({}, paper, this.formData);
      params = this.removeEmptyValues(params);
      const res = await initData(this.url, params);
      this.switchId = []
      this.loading = false;
      if (res.success) {
        this.tableData = res.data;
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
      const mockData = findConfig("1540");
      const mockData2 = findConfig("1541");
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
      //     {
      //       id: "111",
      //       layoutId: "1481",
      //       userId: '1',
      //       sort: 10,
      //       fieldName: "enabled",
      //       label: "状态",
      //       width: 100,
      //       inputType: "switch",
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
      data2.layoutDetailsDtos.push(this.tableOperate);
      data2.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      this.getTableData();
      getSelectData(data1.layoutDetailsDtos);
      this.$nextTick(() => {
        this.$refs["searchForm"].copyFromData(this.formData);
        this.formData = this.$refs["searchForm"].returnFormData();
        this.tableConfiguration.forEach(item => {
          if (item.fieldName == 'enabled') {
            item.fixed = 'right';
          }
        })
      })
    },
    stateLoading(type, state = true) {
      this.buttonList.some((v) => {
        if (v.type == type) {
          v.btnLoading = state;
        }
      });
    },
    /**
     *顶部点击事件
     */
    handleClick(val) {
      switch (val) {
        case "add":
          this.addForm();
          break;
        case "download":
          this.doExport(val);
          break;
      }
    },
    // 新增
    addForm() {
      this.newAdd();
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      console.log(row, handleType);
      switch (handleType) {
        case 'review':
          // 接口获取信息 row替换为接口获取的信息
          let data = row;
          // 打开form弹窗
          this.edit(data);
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

    // 改变状态
    changeEnabled(val, index) {
      let flag = ''
      val ? flag = '启用' : flag = '禁用'
      this.$confirm(
        '此操作将 "' + flag + '" ' + this.tableData.content[index].permissionsName + "权限, 是否继续？",
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
      .then(() => {
        console.log(1111);
        if (flag == '启用') {
          crudApi.enabled(this.tableData.content[index].id).then(() => {
            this.showMessage("成功", `${flag}成功`, "success");
            this.doSearch();
          }).catch(err => {
            this.tableData.content[index].enabled = !val
          })
        } else {
          crudApi.disabled(this.tableData.content[index].id).then(() => {
            this.showMessage("成功", `${flag}成功`, "success");
            this.doSearch();
          }).catch(err => {
            this.tableData.content[index].enabled = !val
          })
        }
      }).catch(() => {
        this.tableData.content[index].enabled = !val
      })
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      })
    },
    handleDisabled,
    // 刷新前同步分页参数
    [CRUD.HOOK.beforeRefresh](crud) {
      // 将当前的分页参数同步到 crud.page，确保刷新时使用正确的页码
      crud.page.current = this.pager.current;
      crud.page.size = this.pager.size;
    },
    // 刷新后同步数据
    [CRUD.HOOK.afterRefresh](crud) {
      // 同步 crud.data 到 this.tableData，因为页面使用的是 tableData
      if (crud.data && crud.data.length >= 0) {
        this.tableData = {
          content: crud.data,
          totalElements: crud.page.total,
          totalPages: crud.page.totalPages
        };
      }
    },
    newAdd() {
      this.$layer.iframe({
        content: {
          content: eForm,
          parent: this,
          data: {
            id: null,
          },
        },
        area: ["50%", "650px"],
        title: "新增权限",
        shade: true,
        shadeClose: false,
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    edit(row) {
      this.$layer.iframe({
        content: {
          content: eForm,
          parent: this,
          data: {
            id: row.id,
          },
        },
        area: ["50%", "650px"],
        title: "编辑权限",
        shade: true,
        shadeClose: false,
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    // 获取表格列配置数据
    getTableColumn() {
      crudApi.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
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
</style>
