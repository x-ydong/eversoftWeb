<template>
  <!-- 工艺选择 -->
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
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
        @cell_change="handleTableChange"
      >
      </AdvancedForm>
    </div>
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { initData } from '@/api/data';
import CRUD, { presenter, header, crud } from '@crud/crud'
import rrOperation from '@crud/RR.operation'
import pagination from '@crud/Pagination'
import DateRangePicker from '@/components/DateRangePicker'
import { plate } from '@/api/product/paperjob.js'
import columnEditor from '@/components/ColumnEditor'
import AdvancedForm from "@/components/AdvancedForm";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
export default {
  name: 'ProcessSelector4',
  components: {
    rrOperation,
    pagination,
    DateRangePicker,
    columnEditor,
    AdvancedForm
  },
  cruds() {
    return CRUD({
      url: '/mes/work/getWorkPlate'
      /* query: {
        states: ['SUBMITTED', 'FINISHED']
      } */
    })
  },
  mixins: [presenter(), header(), crud()],
  data() {
    return {
      baseUrl:
        process.env.NODE_ENV === 'development'
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      url: '/mes/work/getWorkPlate',
      fileList: [],
      importLoading: false,
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "选择",
        fieldName: "",
        inputType: "operate",
        width: 150,
        visible: true,
        buttonData: [
          {
            type: "primary",
            icon: "",
            handleType: "select",
            text: "选择",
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
      formData: {},
      tableColumn: [],
      permission: {
        add: ['admin'],
        edit: [''],
        del: ['admin']
      },
      options: {
        types: [
          {
            value: false,
            label: '开单时间'
          }
          /* {
            value: true,
            label: '交货时间'
          } */
        ]
      }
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
    // this.getPlate()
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
      params.sort = ['id,desc'];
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
      const mockData = findConfig("1666");
      const mockData2 = findConfig("1667");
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
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      console.log(row, handleType);
      switch (handleType) {
        case 'select':
          this.select(row);
          break;
        default:
          break;
      }
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableData) {},
    async getPlate() {
      const res = await plate()
      if (res.success) {
        this.tableColumn = res.data.content
      }
    },
    // 点击选择
    select(row) {
      console.log('row', row);
      this.$emit('dblprocessChanges', row)
    }
  }
}
</script>
<style  lang="scss" scoped>
>>> .test {
  button {
      top: -10px !important;
    right: -47px !important;
  }
}
</style>
