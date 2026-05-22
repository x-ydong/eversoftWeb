<template>
  <div class="app-container" style="width:100%;">
    <el-button
      type="primary"
      icon="el-icon-edit"
      size="mini"
      @click="columnConfig"
      >编辑列</el-button
    >
    <div class="dynamicForm">
      <AdvancedForm
        :configuration="tableConfiguration"
        :tableData="tableData"
        @queryTableData="getTableData"
        :pager.sync="pager"
        :tableHeight="500"
        :minHeight="500"
        hidePage
      />
    </div>
  </div>
</template>

<script>
import { iframeLocation } from "@/utils/index.js";
import ColumnConfig from "@/components/ColumnConfig";
import AdvancedForm from "@/components/AdvancedForm"
import { findConfig } from "@/utils/configuration.js"
import * as orderApi from "@/api/order"
export default {
  components: {
    AdvancedForm,
    ColumnConfig
  },
  props: {
    dataId: {
      type: String,
      default: "",
    },
    visible: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      id: "",
      formData: {},
      tableConfiguration: [],
      emptyColumn: {
        visible: true,
      },
      tableData: {
        content: [],
      },
      pager: {
        current: 1,
        size: 100,
      },
      that: this,
      configurationArr: [],
      buttonData: [],
      selectData: [],
    }
  },
  watch:{
    visible: {
      handler() {
        this.id=this.dataId
        this.hanleLayoutData()
      },
      immediate: false
    },
  },
  created() {
    this.id = this.dataId
    this.hanleLayoutData()
  },
  destroyed() {},
  mounted() {},
  methods: {
    /**
     * tableBtnClick（点击table操作按钮）
     */
    tableBtnClick(row, handleType) {},
    /**
     * 获取table数据
     */
    getTableData(pager) {
      let params = Object.assign({}, pager, this.formData, {
        materialId: this.id,
      })
      orderApi
        .productQuery(params)
        .then((res) => {
          if (res.success) {
            // console.log("执行",res.data.content[0]?res.data.content:[])
            this.tableData.content = (res.data.content[0]?res.data.content:[])
          }
        })
        .catch(() => {})
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表格配置数据
      let tableConfig = findConfig("900")
      //处理后数据(select数据+操作项添加)
      let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig))
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn)
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos
      this.configurationArr = [tableConfig]
      this.getTableData(this.pager)
    },
    columnConfig(){
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.configurationArr
          },
        },
        area: ["1000px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(1000, 650),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    }
  },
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
.dynamicForm{
  ::v-deep .table-th .el-table thead th {
    background-color: #fff !important;
    color: #686a6c !important;
    padding: 6px !important;
  }
}
</style>
