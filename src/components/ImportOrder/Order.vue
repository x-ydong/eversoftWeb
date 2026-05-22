<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        @doSearch="doSearch"
        @doReset="doReset"
      />
      <AdvancedForm
        :configuration="tableConfiguration"
        :table-data="tableData"
        @tableBtnClick="tableBtnClick"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
      />
    </div>
  </div>
</template>

<script>
import AdvancedForm from '@/components/AdvancedForm'
import { findConfig, getSelectData } from '@/utils/configuration.js'
import { tableData } from '@/api/order'
import bus from '@/utils/bus'
export default {
  name: 'Purchase',
  components: {
    AdvancedForm
  },
  props: {
    layerid: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      formData: {},
      configuration: [],
      tableConfiguration: [],
      tableData: {},
      that: this,
      configurationArr: [],
      buttonData: [
        {
          type: 'success',
          icon: 'el-icon-search',
          text: '搜索'
        },
        {
          type: 'warning',
          icon: 'el-icon-refresh-right',
          text: '重置'
        }
      ],
      selectData: []
      // tableOperate: {
      //   label: "操作",
      //   fieldName: "",
      //   inputType: "operate",
      //   width: 80,
      //   visible: true,
      //   buttonData: [
      //     {
      //       type: "text",
      //       icon: "el-icon-check",
      //       handleType: "choose",
      //       text: "选择",
      //     },
      //   ],
      // },
    }
  },
  created() {
    this.hanleLayoutData()
    bus.$on('refresh', this.hanleLayoutData)
  },
  mounted() {
    // 得到configuration后再请求
    // getSelectData(this.configuration)
  },
  methods: {
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {
      console.log(row)
      bus.$emit('selectedWorkOrder', row) // 外界监听selectedWorkOrder事件，获取选中的数据
      this.$layer.close(this.layerid)
    },
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      console.log('search')

      this.formData = formData
      this.getTableData({})
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.getTableData({
        current: 1,
        size: 10
      })
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      const params = Object.assign({}, pager, this.formData)
      tableData(params)
        .then(res => {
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
      const searchFromConfig = findConfig('300')
      // 获取查询表格配置数据
      const tableConfig = findConfig('301')
      // 处理后数据(select数据+操作项添加)
      const searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig))
      const tableConfigCopy = JSON.parse(JSON.stringify(tableConfig))
      // tableConfigCopy.layoutDetailsDtos.push(this.tableOperate)
      this.configuration = searchFromCopy.layoutDetailsDtos
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos
      this.configurationArr = [searchFromConfig, tableConfig]
      this.getTableData({})
      getSelectData(this.configuration)
    },
    /**
     * selectionChange
     */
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
