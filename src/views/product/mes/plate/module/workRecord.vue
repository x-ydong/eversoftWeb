<template>
  <div class="plate-workrecord">
    <!-- 标题 -->
    <div class="workrecord-title">
      <span :class="checked==1?'active':''" @click="checked=1">印前报工记录</span>
      /
      <span :class="checked==2?'active':''" @click="checked=2">其他工作量报工记录</span>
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
      </AdvancedForm>
    </div>
    <!-- 编辑报工数量 -->
    <workRecordForm
      :show-record-form.sync="showRecordForm"
      :record-form-obj="recordFormObj"
      group-type="plate"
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
      type="plate"
      @refresh="doSearch"
    />
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import AdvancedForm from "@/components/AdvancedForm";
import { buttonDataPermission } from "@/utils/permission";
import { getToken } from '@/utils/auth';
import request from '@/utils/request';
import { initData, download } from "@/api/data";
import { queryOptioner, getTableColumn, getOtherTableColumn } from '@/api/production/mes-plate'
import { downloadFile, parseTime, handleDisabled } from '@/utils/index'
import { queryAll } from '@/api/base/workModel'
import { getPlateType } from '@/api/base/dict'
import eHeader from './header'
import CRUD, { presenter, header, crud } from '@crud/crud'
// import crudOperation from '@crud/CRUD.operation'
// import columnEditor from '@/components/ColumnEditor'
import pagination from '@crud/Pagination'
import workRecordForm from '@/views/product/mes/components/workRecordForm'
import handOverForm from '@/views/product/mes/components/handoverForm'
import recordBackForm from '@/views/product/mes/components/recordBackForm'

export default {
  name: 'PlateWorkRecord',
  components: {
    pagination,
    eHeader,
    workRecordForm,
    handOverForm,
    recordBackForm,
    AdvancedForm
  },
  props: {
    show: {
      type: Boolean,
      required: true,
      default: false,
    },
    machineId: {
      type: String,
      required: true
    }
  },
  // cruds() {
  //   // const date = new Date()
  //   // const y = date.getFullYear()
  //   // const m = date.getMonth()
  //   // const firstDay = new Date(y, m, 1)
  //   // const lastDay = new Date(y, m + 1, 0)
  //   // const arr = [parseTime(firstDay), parseTime(lastDay)]
  //   return CRUD({
  //     title: '印前报工记录',
  //     url: '/mes/work-record',
  //     params: {
  //       workGroup: 'PREPRESS',
  //       isPress: false
  //     },
  //     crudMethod: {}
  //   })
  // },
  // mixins: [presenter(), header(), crud()],
  data() {
    return {
      // 列
      tableColumn: [],
      // 权限
      permission: {
        add: ['admin', 'archive:add'],
        edit: ['admin', 'archive:edit'],
        del: ['admin', 'archive:del']
      },
      // 成品类型
      workmodelTypes: [],
      // 报工人
      platePeople: [],
      // 制版方式
      plateTypeOptions: [],
      // 表格勾选
      selected: [],
      showRecordForm: false,
      recordFormObj: {},
      showHandOverForm: false,
      handOverFormObj: {},
      showBackForm: false,
      backFormObj: {},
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
        width: 250,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "",
            handleType: "Over",
            text: "交接",
            btnPermissionSingle: "platehistory:handovert",
          },
          {
            type: "text",
            icon: "el-icon-document-remove",
            handleType: "back",
            text: "驳回",
            btnPermissionSingle: "platehistory:reject",
          },
          {
            type: "text",
            icon: "el-icon-edit",
            handleType: "review",
            text: "编辑",
            btnPermissionSingle: "platehistory:update",
          },
        ],
      },
      buttonList: [
        {
          col: "primary",
          type: "download",
          text: "导出",
          btnPermissionSingle: "platehistory:download",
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
  watch: {
    show(val) {
      if (val) this.hanleLayoutData();
    },
    checked(val) {
      this.getTableDatas(this.pager);
    }
  },
  created() {
  },
  mounted() {
    this.getCutPeoples()
    this.getWorkModel()
    // this.getTableColumn()
    this.getPlateType()
    this.tableOperate.buttonData = buttonDataPermission(
      this.tableOperate.buttonData,
      "btnPermissionSingle"
    );
  },
  methods: {
    openDialog() {
      this.hanleLayoutData();
    },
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
      this.formData.gmtCreate = this.getCurrentMonth();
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
      params.workGroup = "PREPRESS";
      // params.isPress =  false;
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
      const mockData = findConfig("1720");
      const mockData2 = findConfig("1721");
      const mockData3 = findConfig("1722");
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
        this.formData.gmtCreate = this.getCurrentMonth();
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

    // 导出
    outPort(val) {
      this.stateLoading(val)
      // this.downLoad = true;
      const url = "/mes/work-record/download";
      this.formData = this.$refs["searchForm"].returnFormData();
      this.formData.workGroup = "PREPRESS";
      download(url, this.formData)
        .then((result) => {
          downloadFile(result, "印前报工数据", "xlsx");
          this.stateLoading(val, false)
        })
        .catch(() => {
          this.stateLoading(val, false)
        });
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
        default:
          break;
      }
    },
    /**
     * 修改table单元格
     */
    handleTableChange(val, tableData) {},
    // 刷新前重新设置顶级参数
    // [CRUD.HOOK.beforeRefresh](crud) {
    //   crud.params.workGroup = 'PREPRESS'
    // },
    // 获取报工人
    async getCutPeoples() {
      const res = await queryOptioner(this.machineId)
      if (res.success) {
        this.platePeople = res.data.content
      }
    },
    // 获取所有成品类型
    async getWorkModel() {
      const res = await queryAll()
      if (res.success) {
        this.workmodelTypes = res.data.content
      }
    },
    // 获取列配置
    async getTableColumn() {
      const res = await getTableColumn()
      if (res.success) {
        console.log(res)
        this.tableColumn = res.data.content
      }
    },
    // 获取制版方式
    async getPlateType() {
      const res = await getPlateType()
      if (res.success) {
        this.plateTypeOptions = res.data.content
      }
    },
    // 初始数据默认为当月数据
    getCurrentMonth() {
      const date = new Date()
      const y = date.getFullYear()
      const m = date.getMonth()
      const firstDay = new Date(y, m, 1)
      const lastDay = new Date(y, m + 1, 0)
      const arr = [parseTime(firstDay), parseTime(lastDay)]
      return arr
    },
    tableSelected(val) {
      this.selected = val
    },
    // 驳回
    async back(row) {
      this.backFormObj = row
      this.showBackForm = true
    },
    handleDisabled,
    edit(row) {
      this.recordFormObj = row
      this.showRecordForm = true
    },
    handOver(row) {
      this.handOverFormObj = row
      this.showHandOverForm = true
    },
    // 获取其他工作量列配置
    async getOtherTableColumn() {
      const res = await getOtherTableColumn()
      if (res.success) {
        this.tableColumn = res.data.content
      }
    },
  }
}
</script>

<style scoped>
/deep/.tabBeyond .el-table__fixed-right {
  right: 15px !important;
}
/deep/.tableBody .el-table__fixed-right {
  height: calc(100% - 15px) !important;
}
/deep/ .el-table__header-wrapper>table{
  margin-right: 15px !important;
}
/deep/.tableBody .el-table__fixed-right-patch{
  width: 15px !important;
}
/deep/.tableBody .el-table__body-wrapper::-webkit-scrollbar {
  width: 15px;
  height: 15px;
}
/deep/.tableBody .el-table__fixed-right .el-table__fixed-body-wrapper .el-table__body{
  margin-bottom: 9px !important;
}
.plate-workrecord .workrecord-title {
  padding: 0.15rem 0;
  font-size: 0.16rem;
  font-weight: bold;
}
.workrecord-title span {
  cursor: pointer;
}
.active {
  color: #66b1ff;
}
</style>
