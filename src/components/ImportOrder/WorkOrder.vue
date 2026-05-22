<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        @doSearch="doSearch"
        @doReset="doReset"
        :configuration="configuration"
        :configurationArr="configurationArr"
        :deliveryButtonData="buttonData"
      />
      <AdvancedForm
        @tableBtnClick="tableBtnClick"
        :configuration="tableConfiguration"
        :tableData="tableData"
        @queryTableData="getTableData"
      ></AdvancedForm>
    </div>
  </div>
</template>

<script>
import AdvancedForm from '@/components/AdvancedForm'
import { findConfig, getSelectData } from '@/utils/configuration.js'
import * as commonApi from '@/api/common'
import bus from '@/utils/bus'
export default {
  name: 'Purchase',
  components: {
    AdvancedForm,
  },
  props: {
    layerid: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      formData: {},
      configuration: [],
      tableConfiguration: [],
      tableData: {},
      that: this,
      configurationArr: [],
      buttonData: [],
      tableOperate: {
        label: '操作',
        fieldName: '',
        inputType: 'operate',
        width: 80,
        visible: true,
        buttonData: [
          {
            type: 'text',
            icon: 'el-icon-check',
            handleType: 'choose',
            text: '选择',
          },
        ],
      },
    }
  },
  created() {
    this.hanleLayoutData()
    bus.$on('refresh', this.hanleLayoutData)
  },
  mounted() {
    //得到configuration后再请求
    // getSelectData(this.configuration)
  },
  methods: {
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      bus.$emit('selectedWorkOrder', row)
      this.$layer.close(this.layerid)
    },
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = formData
      this.getTableData({})
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.getTableData({
        current: 1,
        size: 10,
      })
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      let params = Object.assign({}, pager, this.formData)
      commonApi
        .getMesWork(params)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data
          }
        })
        .catch(() => {})
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表单配置数据
      let searchFromConfig = findConfig('1')
      // 获取查询表格配置数据
      let tableConfig = findConfig('2')
      //处理后数据(select数据+操作项添加)
      let searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig))
      let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig))
      tableConfigCopy.layoutDetailsDtos.push(this.tableOperate)
      this.configuration = searchFromCopy.layoutDetailsDtos
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos
      this.configurationArr = [searchFromConfig, tableConfig]
      this.getTableData({})
      getSelectData(this.configuration)
    },
  },
}
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
}
</style>
