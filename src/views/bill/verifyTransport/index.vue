<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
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
          :icon="item.type == 'verify' ? 'el-icon-circle-check' : 'el-icon-delete'"
          @click="handleClick(item.type)"
        >{{ item.text }}</el-button>
      </div>
      <AdvancedForm
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager="pager"
        :status-show-btn="false"
        fun-type="search"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <el-table-column type="selection" width="55"/>
        </template>
      </AdvancedForm>
    </div>
  </div>
</template>

<script>
import AdvancedForm from '@/components/AdvancedForm'
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'
import { findConfig, getSelectData } from '@/utils/configuration.js'
import * as verifyApi from '@/api/verify/verifyTransport'
import AddReviewOrder from '../../logistics/manage/AddEditReview.vue'
import bus from '@/utils/bus'
export default {
  name: 'VerifyTransport',
  components: {
    AdvancedForm
  },
  data() {
    return {
      formData: {},
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: '操作',
        fieldName: '',
        inputType: 'operate',
        width: 150,
        visible: true,
        buttonData: [
          {
            type: 'primary',
            icon: 'el-icon-view',
            handleType: 'review',
            text: '详情',
            status: []
          }
        ]
      },
      tableData: {},
      selectData: [],
      pager: {
        current: 1,
        size: 10
      },
      // 自定义按钮
      buttonList: [
        {
          col: 'success',
          type: 'verify',
          text: '对账'
        },
        {
          col: 'danger',
          type: 'unverify',
          text: '取消对账'
        }
      ],
      that: this,
      configurationArr: [],
      buttonData: [],
      emptyColumn: {
        visible: true
      }
    }
  },
  created() {
    this.hanleLayoutData()
    bus.$on('refresh', this.hanleLayoutData)
    bus.$on('refreshTableData', this.getTableData)
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off('refresh')
    bus.$off('refreshTableData')
  },
  mounted() {
    // 得到configuration后再请求
    // getSelectData(this.configuration);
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
      // 查看
      if (handleType == 'review') {
        this.handleReview(row)
        return
      }
    },
    /**
     * 运输单查看
     */
    handleReview(row) {
      this.addEditReview('查看运输单', {
        pageType: 'review',
        dataId: row.id,
        state: 'REVIEWED'
      })
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      const params = Object.assign({}, pager, this.formData)
      verifyApi
        .findSupplier(params)
        .then(res => {
          if (res.success) {
            this.tableData = res.data
            console.log(res.data, 13)
          }
        })
        .catch(() => {})
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表单配置数据
      const searchFromConfig = findConfig('945')
      // 获取查询表格配置数据
      const tableConfig = findConfig('946')
      // 处理后数据(select数据+操作项添加)
      const searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig))
      const tableConfigCopy = JSON.parse(JSON.stringify(tableConfig))
      // 添加空列填充，必须放在操作列上面
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn)
      tableConfigCopy.layoutDetailsDtos.push(this.tableOperate)
      this.configuration = searchFromCopy.layoutDetailsDtos
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos
      this.configurationArr = [searchFromConfig, tableConfig]
      this.getTableData(this.pager)
      getSelectData(this.configuration)
    },
    /**
     *新增销售订单弹窗
     */
    handleClick(val) {
      // debugger
      let params
      switch (val) {
        case 'verify':
          // 对账
          params = { ids: [], page: this.pager }
          this.selectData.forEach(item => {
            // console.log(item)
            params.ids.push(item.invoiceDetailId)
          })
          verifyApi
            .supplierVerify(params)
            .then(res => {
              if (res.success) {
                this.tableData = res.data
                this.getTableData()
              }
            })
            .catch(() => {})
          break
        case 'unverify':
          // 取消对账
          params = { ids: [], page: this.pager }
          this.selectData.forEach(item => {
            params.ids.push(item.invoiceDetailId)
          })
          verifyApi
            .unSupplierVerify(params)
            .then(res => {
              if (res.success) {
                this.tableData = res.data
                this.getTableData()
              }
            })
            .catch(() => {})
          break
      }
    },
    addEditReview(title, params) {
      this.$layer.iframe({
        content: {
          content: AddReviewOrder,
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
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type
      })
    },
    selectionChange(val) {
      this.selectData = val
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
