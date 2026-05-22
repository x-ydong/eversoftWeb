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
      <AdvancedForm
        :configuration="tableConfiguration"
        :table-data="tableData"
        :table-height="550"
        min-height="550"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <el-table-column type="selection" width="55"/>
        </template>
      </AdvancedForm>
    </div>
    <span class="dialog-footer">
      <el-button size="mini" @click="() => this.$layer.close(layerid)">取 消</el-button>
      <el-button type="primary" size="mini" @click="ChooseConfirm">确 定</el-button>
    </span>
  </div>
</template>

<script>
import * as qcExceptionApi from '@/api/qc/qcException.js'
import AdvancedForm from '@/components/AdvancedForm'
import { findConfig, getSelectData } from '@/utils/configuration.js'
import bus from '@/utils/bus'
export default {
  name: 'Purchase',
  components: {
    AdvancedForm
  },
  props: {
    // 本弹窗的id
    layerid: {
      type: String,
      default: ''
    },
    // 类型
    type: {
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
      formData: {},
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
            icon: 'el-icon-view',
            handleType: 'review',
            text: '查看',
            status: ['SAVED', 'REVIEWED']
          }
        ]
      },
      emptyColumn: {
        visible: true
      },
      tableData: {},
      pager: {
        current: 1,
        size: 10,
        states: ['REVIEWED']
      },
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
        },
        {
          type: 'primary',
          icon: 'el-icon-edit',
          text: '编辑列'
        }
      ],
      selectData: []
    }
  },
  created() {
    this.hanleLayoutData()
    bus.$on('refresh', this.layoutRefresh)
  },
  destroyed() {
    bus.$off('refresh')
  },
  mounted() {
    // 得到configuration后再请求
    getSelectData(this.configuration)
  },
  methods: {
    /**
     * selectionChange
     */
    selectionChange(val) {
      this.selectData = val
    },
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
    tableBtnClick(row, handleType) { },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      if (this.type == '客诉') {
        const params = Object.assign({}, pager, this.formData, { customerId: this.customerId || null })
        // 出入库导入单据使用的同一个后端接口
        qcExceptionApi.orderQuery(params)
          .then(res => {
            if (res.success) {
              this.tableData = res.data
            }
          })
          .catch(() => { })
        return
      }
      const params = Object.assign({}, pager, this.formData, {
        type: this.type,
        result: '不合格'
      })
      // 出入库导入单据使用的同一个后端接口
      qcExceptionApi.getImportList(params)
        .then(res => {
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
      let searchFromConfig = null
      let tableConfig = null
      if (this.type == '客诉') {
        searchFromConfig = findConfig('833')
        tableConfig = findConfig('1124')
      } else {
        searchFromConfig = findConfig('1092')
        tableConfig = findConfig('1091')
      }

      // 处理后数据(select数据+操作项添加)
      const searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig))
      const tableConfigCopy = JSON.parse(JSON.stringify(tableConfig))
      // 添加空列填充，必须放在操作列上面
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn)
      // tableConfigCopy.layoutDetailsDtos.push(this.tableOperate)
      this.configuration = searchFromCopy.layoutDetailsDtos
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos
      this.configurationArr = [searchFromConfig, tableConfig]
      this.getTableData(this.pager)
    },
    /**
     * 选择确定
     */
    ChooseConfirm() {
      if (this.selectData.length !== 1) {
        this.$message({
          message: '请导入单条单据',
          type: 'warning'
        })
      } else {
        bus.$emit('selectReceiptData', this.selectData)
        this.$layer.close(this.layerid)
      }
    },
    layoutRefresh() {
      this.hanleLayoutData()
    }
  }
}
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
}

.dialog-footer {
  float: right;
}
</style>
