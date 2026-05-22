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
      <!-- table -->
      <AdvancedForm
        v-loading="loading"
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager.sync="pager"
        fun-type="search"
        :status-show-btn="false"
        @queryTableData="getTableData"
      >
      </AdvancedForm>
    </div>
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { initData, download } from '@/api/data';
import exceptionApi from '@/api/help/exception.js'
import columnEditor from '@/components/ColumnEditor'
import eHeader from './module/header'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import AdvancedForm from "@/components/AdvancedForm";
import { getToken } from '@/utils/auth';

export default {
  name: 'HelpException',
  components: {
    AdvancedForm
  },
  cruds() {
    return CRUD({
      title: '项目单据',
      url: '/base/exception'
    })
  },
  mixins: [presenter()],
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: '/base/exception',
      title: '项目单据',
      fileList: [],
      importLoading: false,
      configuration: [],
      tableConfiguration: [],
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
      tableColumn: [],
      unfold: [],
      permission: {
        add: ['admin', 'archive:add'],
        edit: ['admin', 'archive:edit'],
        del: ['admin', 'archive:del']
      },
      showForm: false,
      // 异常类型
      exceptionTypeEnum: [],
      // 异常单据类型
      exceptionForm: []
    }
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
    this.getTableColumn()
    this.getExceptionForm()
    this.getExceptionTypeEnum()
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
      const mockData = findConfig("1600");
      const mockData2 = findConfig("1601");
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
      //       fieldName: "code",
      //       label: "单据号",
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
      //       fieldName: "exceptionTypeDesc",
      //       label: "异常类型",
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
      //       fieldName: "exceptionFormDesc",
      //       label: "单据类型",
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
      //       fieldName: "gmtCreate",
      //       label: "时间",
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
      //       fieldName: "reason",
      //       label: "原因",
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
        this.formData = this.$refs["searchForm"].returnFormData();
      })
    },
    stateLoading(type, state = true) {
      this.buttonList.some((v) => {
        if (v.type == type) {
          v.btnLoading = state;
        }
      });
    },
    // 获取表格列配置数据
    async getTableColumn() {
      const res = await exceptionApi.getTable()
      if (res.success) {
        this.tableColumn = res.data.content
        // console.log(this.tableColumn)
      }
    },
    async getExceptionForm() {
      const res = await exceptionApi.getExceptionForm()
      if (res.success) {
        const arr = []
        Object.keys(res.data).forEach(key => {
          arr.push({
            label: res.data[key],
            value: key
          })
        })
        this.exceptionForm = arr
      }
    },
    async getExceptionTypeEnum() {
      const res = await exceptionApi.getExceptionTypeEnum()
      if (res.success) {
        const arr = []
        Object.keys(res.data).forEach(key => {
          arr.push({
            label: res.data[key],
            value: key
          })
        })
        this.exceptionTypeEnum = arr
      }
    }

  }
}
</script>

<style lang="scss" scoped>
.demo-table-expand > div {
  span {
    display: block;
    width: 80px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}
</style>

