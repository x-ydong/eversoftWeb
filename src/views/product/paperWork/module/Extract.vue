<template>
  <div class="app-container">
    <div class="head">
      <div>
        <el-input
          v-model="query.blurry"
          clearable
          size="small"
          placeholder="请输入你要搜索的内容"
          style="width: 200px"
          class="filter-item"
        />
        <el-button
          class="filter-item"
          size="mini"
          type="success"
          icon="el-icon-search"
          @click="getdata"
        >搜索</el-button>
        <el-button
          class="filter-item"
          size="mini"
          type="warning"
          icon="el-icon-refresh-right"
          @click="reset"
        >重置</el-button>

        <el-button
          size="mini"
          type="primary"
          icon="el-icon-edit
"
          @click="editRow"
        >编辑列</el-button>

      </div>
    </div>
    <div class="dynamicForm">
    <AdvancedForm
      :configuration="tableConfiguration"
      :table-data="tableData"
      @queryTableData="getTableData"
      @selection_change="selectionChange"
    >
      <template slot="selection">
        <el-table-column type="selection" width="55"/>
      </template>
    </AdvancedForm>
    </div>
    <span class="dialog-footer">
      <el-button @click="toggleSelection">取 消</el-button>
      <el-button type="primary" @click="okChange">确 定</el-button>
    </span>
  </div>
</template>

<script>
import bus from '@/utils/bus'
import * as crudMat from '@/api/paperWork/rollCut'
import AdvancedForm from '@/components/AdvancedForm'
import ColumnConfig from '@/components/ColumnConfig'
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'

import { findConfig, getSelectData } from '@/utils/configuration.js'
const defaultQuery = {
  blurry: '',
  gmtCreate: '',
  sort: ['id,desc'],
  current: 1,
  size: 10
}
export default {
  components: {
    AdvancedForm
  },
  props: {
    pageType: {
      type: String,
      default: ''
    },
    id: {
      type: String,
      default: ''
    },
    layerid: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      columnData: [],
      formData: {},

      tableConfiguration: [],
      configuration: [],
      selectData: [],
      query: {
        // blurry: "",
        // gmtCreate: "",
        // sort: ["id,desc"],
        current: 1,
        size: 10
      },
      total: 0,
      tableData: {},
      multipleSelection: [],

      configurationArr: []

    }
  },
  destroyed() {
    bus.$off('refresh')
  },
  mounted() {
    // this.getdata()
    getSelectData(this.configuration)
  },
  created() {
    bus.$on('refresh', this.layoutRefresh)
    this.hanleLayoutData()
  },

  methods: {
    getdata() {
      // return;
      crudMat
        .getResource(this.query)
        .then((res) => {
          if (res.success) {
            this.tableData = res.data.content
            this.total = res.data.totalElements
          }
        })
        .catch(() => { })
    },
    toggleSelection() {
      this.$layer.close(this.layerid)
    },
    handleSelectionChange(val) {
      // this.multipleSelection=val
      bus.$emit('selectHistroyData', val)
      this.$layer.close(this.layerid)
    },
    okChange() {
      bus.$emit('selectHistroyData', this.selectData)
      this.$layer.close(this.layerid)
    },
    // 重置
    reset() {
      this.query = defaultQuery
      this.getdata()
    },

    handleCurrentChange(val) {
      this.query.current = val
      this.getdata()
    },

    handleSizeChange(val) {
      this.query.size = val
      this.getdata()
    },
    // 自定义布局数据处理
    hanleLayoutData() {
      // 获取查询表格配置数据
      const tableConfig = findConfig('983')
      this.columnData = tableConfig
      const tableConfigCopy = JSON.parse(JSON.stringify(tableConfig))
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos
      this.getTableData(this.query)
    },
    getTableData(pager) {
      const params = Object.assign({}, pager)
      crudMat
        .getResource(params)
        .then(res => {
          if (res.success) {
            this.tableData = res.data
          }
        })
        .catch(() => { })
      console.log(this.tableData, 'getTableData')
    },
    // gettableData(query) {
    //   let params = Object.assign(
    //     {},
    //     this.query,
    //     query
    //   );
    //   crudMat.getResource(params).then((res) => {
    //     if (res.success) {
    //       this.tableData = res.data
    //     }
    //   });
    // },
    tableBtnClick(row, handleType) {
      console.log(row)
      bus.$emit('selectedWorkOrder', row) // 外界监听selectedWorkOrder事件，获取选中的数据
      this.$layer.close(this.layerid)
    },
    selectionChange(val) {
      this.selectData = val
      console.log(this.selectData, 'val')
    },
    editRow() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: [this.columnData]
          }
        },
        area: ['900px', '650px'],
        title: '栏目设置',
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650)
      })
    },
    layoutRefresh() {
      this.hanleLayoutData()
    }
  }

}
</script>

<style lang="scss" scoped>
.head {
  margin: 10px 0 0 10px;
}
.center {
  position: absolute;
  bottom: 20px;
  widows: 100%;
  margin-left: 45%;
}
.dialog-footer {
  float: right;
}
</style>>
