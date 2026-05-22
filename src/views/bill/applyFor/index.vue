<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        ref="upperForm"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        fun-type="search"
        @doSearch="doSearch"
        @doReset="doReset"
      />
      <div class="buttons">
        <el-button
          v-for="(item, index) in buttonList"
          :key="index"
          style="margin: 5px 5px 5px 0"
          :type="item.col"
          size="mini"
          :icon="item.type == 'add' ? 'el-icon-plus' : ''"
          @click="handleClick(item.type)"
        >{{ item.text }}</el-button>
      </div>
      <AdvancedForm
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager.sync="pager"
        :status-show-btn="true"
        :loading="loading"
        fun-type="search"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
      />
    </div>
  </div>
</template>

<script>
import AdvancedForm from '@/components/AdvancedForm'
import {
  findConfig,
  getSelectData
} from '@/utils/configuration.js'
import { buttonDataPermission } from '@/utils/permission'
import * as applyFor from '@/api/bill/applyFor.js'
import AddEditReview from './AddEditReview'
import bus from '@/utils/bus'
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'
export default {
  name: 'ApplyFor',
  components: {
    AdvancedForm
  },
  data() {
    return {
      formData: { states: ['SAVED'] },
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: '操作',
        fieldName: '',
        inputType: 'operate',
        width: 220,
        visible: true,
        buttonData: [
          {
            type: 'primary',
            icon: "el-icon-view",
            handleType: 'review',
            text: '查看',
            status: ['SAVED', 'REVIEWED', 'DELETED']
          },
          {
            type: 'danger',
            icon: "el-icon-delete",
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
          type: 'add',
          text: '新增',
          btnPermissionSingle: 'invoice:add'
        }
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      loading: true,
      //  发票来源权限
      Invoices: [
        {
          key: '0',
          label: '采购入库单',
          value: '采购入库单',
          name: null,
          enableLocation: false,
          btnPermissionSingle: 'invoice:inStorage'
        },
        {
          key: '1',
          label: '销售出库单',
          value: '销售出库单',
          name: null,
          enableLocation: false,
          btnPermissionSingle: 'invoice:sell'
        },
        {
          key: '2',
          label: '物流单',
          value: '物流单',
          name: null,
          enableLocation: false,
          btnPermissionSingle: 'invoice:manage'
        },
        {
          key: '3',
          label: '订单',
          value: '订单',
          name: null,
          enableLocation: false,
          btnPermissionSingle: 'invoice:order'
        },
        {
          key: '4',
          label: '外协回单',
          value: '外协回单',
          name: null,
          enableLocation: false,
          btnPermissionSingle: 'invoice:out'
        }
      ]
    }
  },
  created() {
    //  发票来源权限
    this.Invoices = buttonDataPermission(this.Invoices, 'btnPermissionSingle')
    this.formData.invoiceResource = this.Invoices.map((item) => item.value)
    console.log(this.formData)
    this.getTableData(this.pager)

    this.hanleLayoutData()
    bus.$on('refresh', this.hanleLayoutData)
    // 权限按钮
    this.buttonList = buttonDataPermission(this.buttonList, 'btnPermissionSingle')
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off('refresh')
  },
  mounted() {
    this.$refs['upperForm'].copyFromData({ states: ['SAVED'] })
    // 得到configuration后再请求
    // getSelectData(this.configuration);
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.Invoices = buttonDataPermission(this.Invoices, 'btnPermissionSingle')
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
      // 查看
      if (handleType == 'review') {
        this.handleReview(row)
        return
      }
      // 作废
      if (handleType == 'invalid') {
        this.handleInvalid(row)
        return
      }
    },
    /**
     * 发票申请查看
     */
    handleReview(row) {
      this.addEditReview('发票申请', {
        pageType: 'review',
        id: row.id,
        state: row.state
      })
    },
    /**
     * 作废
     */
    handleInvalid(row) {
      if (row.state != 'SAVED') {
        this.$notify({
          title: '警告',
          message: '该状态不可作废',
          type: 'warning'
        })
        return
      }
      this.$confirm('此操作将永久作废该数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          const params = { id: row.id }
          applyFor
            .invoiceApplyInvalid(params)
            .then((res) => {
              if (res.success) {
                this.$message({
                  type: 'success',
                  message: '作废成功!'
                })
                this.doSearch()
              }
            })
            .catch(() => {})
        })
        .catch(() => {})
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      const params = Object.assign({}, pager, this.formData)
      applyFor
        .invoiceApplyQuery(params)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data
          }
        })
        .catch(() => {})
        .finally(() => {
          this.loading = false
        })
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表单配置数据m
      const searchFromConfig = findConfig('1070')
      // 获取查询表格配置数据
      const tableConfig = findConfig('1071')
      // 处理后数据(select数据+操作项添加)
      const searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig))
      const tableConfigCopy = JSON.parse(JSON.stringify(tableConfig))
      tableConfigCopy.layoutDetailsDtos.push(this.tableOperate)
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn)
      this.configuration = searchFromCopy.layoutDetailsDtos
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos
      this.configurationArr = [searchFromConfig, tableConfig]
      this.getTableData(this.pager)
      getSelectData(this.configuration)
    },
    /**
     *新增发票弹窗
     */
    handleClick(val) {
      switch (val) {
        case 'add':
          this.addEditReview('发票申请', {
            pageType: 'add',
            id: null,
            tate: ''
          })
          return
      }
    },
    addEditReview(title, params) {
      this.$layer.iframe({
        content: {
          content: AddEditReview,
          parent: this,
          data: params
        },
        area: defaultWindowSize(),
        title: title,
        shade: true,
        shadeClose: false,
        offset: iframeLocation(),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
        backgroundColor: '#eee',
        end: () => {
          this.getTableData(this.pager)
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
}
</style>
