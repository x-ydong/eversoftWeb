<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        ref="formUpper"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        fun-type="search"
        @tableBtnClick="tableBtnClick"
        @doSearch="doSearch"
        @doReset="doReset"
      />
      <div class="buttons">
        <el-dropdown placement="bottom-start" @command="handleCommand">
          <el-button v-permission="['admin', 'qc:add']" type="primary" size="mini">
            新增
            <i class="el-icon-arrow-down el-icon--right" />
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item v-for="(item, index) in headButtonList" :key="index" :command="item">{{item.label}}</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
      <AdvancedForm
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager="pager"
        :status-show-btn="true"
        fun-type="search"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
      />
    </div>
  </div>
</template>

<script>
import AdvancedForm from '@/components/AdvancedForm'
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'
import {
  formatDatetime,
  findConfig,
  getSelectData
} from '@/utils/configuration.js'
import {
  buttonDataPermission,
  isAdmin,
  _filterBtnPermission
} from '@/utils/permission'
import * as qcExceptionApi from '@/api/qc/qcException.js'
import AddEditReview from './AddEditReview'
import bus from '@/utils/bus'
export default {
  name: 'Quality',
  components: {
    AdvancedForm,
    AddEditReview
  },
  data() {
    return {
      layerid: '',
      formData: { states: ['SAVED'] },
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: '操作',
        fieldName: '',
        inputType: 'operate',
        width: 200,
        visible: true,
        type: 'statusShowDisa',
        buttonData: [
          {
            type: 'primary',
            icon: 'el-icon-view',
            handleType: 'review',
            text: '查看',
            status: ['SAVED', 'DELETED', 'REVIEWED', 'FINISHED']
          },
          {
            type: 'danger',
            icon: 'el-icon-delete',
            handleType: 'invalid',
            text: '作废',
            status: ['SAVED']
          }
        ]
      },
      emptyColumn: {
        visible: true
      },
      tableData: {},
      pager: {
        current: 1,
        size: 10
      },
      // 自定义按钮
      buttonList: [
        {
          col: 'primary',
          type: 'dialog',
          text: '新增',
          btnPermissionSingle: 'qc:add'
        }
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      headButtonList: [
        {
          index: 1,
          title: '来料',
          label: '来料异常'
          // btnPermissionSingle: 'outStorage:prodAdd'
        },
        {
          index: 2,
          title: '制程',
          label: '制程异常'
          // btnPermissionSingle: 'outStorage:saleAdd'
        },
        {
          index: 3,
          title: '客诉',
          label: '客诉异常'
          // btnPermissionSingle: 'outStorage:saleAdd'
        }
      ]
    }
  },
  created() {
    this.hanleLayoutData()
    bus.$on('refresh', this.hanleLayoutData)
    bus.$on('refreshTableData', this.getTableData)
    // this.headButtonList = buttonDataPermission(
    //   this.headButtonList,
    //   'btnPermissionSingle'
    // )
  },
  destroyed() {
    bus.$off('refresh')
    bus.$off('refreshTableData')
  },
  mounted() {
    this.$refs['formUpper'].copyFromData({ states: ['SAVED'] })
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = formData
      this.pager.current = 1
      this.getTableData(this.pager)
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.pager.current = 1
      this.getTableData(this.pager)
    },
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      switch (handleType) {
        case 'review':
          // 打开查看出库单dialog
          this.showOutstorageShell(row)
          break;
        case 'invalid':
          // 作废
          this.invalidTables(row)
          break;
      }
    },
    /**
     * 作废表单
     */
     invalidTables(val) {
      const params = { id: val.id, reason: '' }
      this.$prompt('请输入作废原因', '作废单据', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /^[\s\S]*.*[^\s][\s\S]*$/,
        inputErrorMessage: '请您输入作废的原因',
        type: 'warning'
      })
        .then(({ value }) => {
          params.reason = value
          qcExceptionApi.invalid(params).then((res) => {
            if (res.success || res.code == 20000) {
              this.$message({
                type: 'success',
                message: `操作成功！`
              })
              this.getTableData(this.pager)
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '取消操作'
          })
        })
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      const params = Object.assign({}, pager, this.formData)
      qcExceptionApi
        .queryTable(params)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data
          }
        })
        .catch(() => { })
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig('1110')
      const mockData2 = findConfig('1111')
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData))
      const data2 = JSON.parse(JSON.stringify(mockData2))
      // 操作按钮添加
      data2.layoutDetailsDtos.push(this.emptyColumn)
      data2.layoutDetailsDtos.push(this.tableOperate)
      this.configuration = data1.layoutDetailsDtos
      this.tableConfiguration = data2.layoutDetailsDtos
      this.configurationArr = [mockData, mockData2]
      this.getTableData(this.pager)
      getSelectData(this.configuration)
    },
    /**
     *新增出库事件，弹出dialog
     */
    handleCommand(row) {
      this.addEditReview({
        id: null,
        titleName: row.title
      })
    },
    addEditReview(query) {
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == 'QcexceptionReceipt'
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
                  this.$router.push({ name: "QcexceptionReceipt", query });
                });
            }) .catch(() => {
              //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        }else{
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "QcexceptionReceipt", query });
            });
        }
      }else{
        this.$router.push({ name: "QcexceptionReceipt", query });
      }

    },
    /**
     * 查看检验单事件，弹出dialog
     */
    showOutstorageShell(row) {
      // 拿对应的dialog数据
      this.addEditReview({
        id: row.id,
        titleName: row.type
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  margin-top: 10px;
}

.head-button {
  background-color: red;
}
</style>
