<template>
  <div class="app-container">
    <div class="dynamicForm">
      <!-- form -->
      <AdvancedForm
        :configuration="config.formConfiguration"
        :delivery-button-data="config.buttonData"
        :configuration-arr="configurationArr"
        fun-type="search"
        @doReset="doReset"
        @doSearch="doSearch"
      />
      <!-- table -->
      <AdvancedForm
        :configuration="config.tableConfiguration"
        :tableData="tableData"
        :pager="pager"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
        :statusShowBtn="false"
        funType="search"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <el-table-column type="selection" width="55"/>
        </template>
      </AdvancedForm>
    </div>
    <span class="dialog-footer">
      <el-button @click="() => this.$layer.close(layerid)">取 消</el-button>
      <el-button type="primary" @click="ChooseConfirm">确 定</el-button>
    </span>
  </div>
</template>

<script>
import AdvancedForm from '@/components/AdvancedForm'
import { findConfig, getSelectData } from '@/utils/configuration.js'
import bus from '@/utils/bus'
import { getImportOutOrder } from '@/api/order'
export default {
  components: {
    AdvancedForm
  },
  props: {
    funcType: {
      type: String,
      default: 'client'
    },
    // 本弹窗的id
    layerid: {
      type: String,
      default: ''
    },
    customerId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      config: {
        formConfiguration: [],
        tableConfiguration: [],
        buttonData: []
      },
      formData: {},
      tableData:{},
      pager: { current: 1, size: 10 },
      
    }
  },
  created() {
    this.hanleLayoutData()
    bus.$on('updateTableData', this.updateTableData)
    bus.$on('refresh', this.hanleLayoutData)
  },
  mounted() {},
  methods: {
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.getTableData({})
    },
    // 确定
    ChooseConfirm() {
      // 支持单选
      if (this.selectData.length == 0) {
        this.$message.warning('未选中数据!')
      } else {
        bus.$emit('ImportOutOrder', this.selectData)
        this.$layer.close(this.layerid)
      }
    },
    // 搜索
    doSearch(valid, formData) {
      this.formData = formData
      this.getTableData(this.formData)
    },
    /**
     * selectionChange
     */
    selectionChange(val) {
      this.selectData = val
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig('992') // 上部
      const mockData2 = findConfig('993') // 下部
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData))
      const data2 = JSON.parse(JSON.stringify(mockData2))
      this.config.formConfiguration = data1.layoutDetailsDtos
      this.config.tableConfiguration = data2.layoutDetailsDtos
      getSelectData(data1.layoutDetailsDtos)
      getSelectData(data2.layoutDetailsDtos)
      this.configurationArr = [mockData, mockData2]
      this.getTableData({})
    },
    // 获取工单明细数据
    gettableData(query) {
      const params = Object.assign(
        {},
        {
          current: 1,
          size: 10
        },
        query
      )
      getImportOutOrder(params).then((res) => {
        if (res.success) {
          this.tableData = res.data
        }
      })
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      let params
      if (this.customerId) {
        params = Object.assign({}, pager, this.formData, {
          customerId: this.customerId
        })
      } else {
        params = Object.assign({}, pager, this.formData)
      }
      this.gettableData(params)
    }
  }
}
</script>

<style  lang="scss" scoped>
.dialog-footer {
  float: right;
}
</style>
