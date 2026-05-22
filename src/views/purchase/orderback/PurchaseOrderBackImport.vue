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
        :configuration="tableConfiguration"
        :tableData="tableData"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
        :tableHeight="550"
        minHeight="550"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <el-table-column type="selection" width="55"/>
        </template>
      </AdvancedForm>
    </div>
    <span class="dialog-footer">
      <el-button @click="()=>this.$layer.close(layerid)">取 消</el-button>
      <el-button type="primary" @click="ChooseConfirm">确 定</el-button>
    </span>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm"
import { findConfig, getSelectData } from "@/utils/configuration.js"
import * as purchaseOrderBackApi from "@/api/purchase/orderback"
import bus from "@/utils/bus"
export default {
  name: "Purchase",
  components: {
    AdvancedForm,
  },
  props: {
    //本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
    supplierId:{
      type:String,
      default: "",
    }
  },
  data() {
    return {
      formData: {},
      configuration: [],
      tableConfiguration: [],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 220,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "el-icon-view",
            handleType: "review",
            text: "查看",
            status: ["SAVED", "REVIEWED"],
          },
        ],
      },
      emptyColumn: {
        visible: true,
      },
      tableData: {},
      pager: {
        current: 1,
        size: 10,
      },
      that: this,
      configurationArr: [],
      buttonData: [],
      selectData: [],
    }
  },
  created() {
    this.hanleLayoutData()
  },
  destroyed() {},
  mounted() {
    //得到configuration后再请求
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
    tableBtnClick(row, handleType) {},
    /**
     * 获取table数据
     */
    getTableData(pager) {
      let params = Object.assign({supplierId:this.supplierId}, pager, this.formData)
      purchaseOrderBackApi
        .purchaseOrderBackImportVo(params)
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
      let searchFromConfig = findConfig("30")
      // 获取查询表格配置数据
      let tableConfig = findConfig("31")
      //处理后数据(select数据+操作项添加)
      let searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig))
      let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig))
      // tableConfigCopy.layoutDetailsDtos.push(this.tableOperate)
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn)
      this.configuration = searchFromCopy.layoutDetailsDtos
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos
      this.configurationArr = [searchFromConfig, tableConfig]
      this.getTableData(this.pager)
    },
    /**
     * 选择确定
     */
    ChooseConfirm() {
      //判断是否选中
      if (this.selectData.length == 0) {
        this.$message.warning("未选中数据!")
      } else {
        let purchaseOrderCodeList = []
        this.selectData.forEach((item) => {
          if (!purchaseOrderCodeList.includes(item.purchaseOrderCode)) {
            purchaseOrderCodeList.push(item.purchaseOrderCode)
          }
        })
        if (purchaseOrderCodeList.length > 1) {
          this.$message.warning("选中数据不属于同一单据!")
          return
        }
        bus.$emit("selectPurchaseOrderBackData", this.selectData)
        this.$layer.close(this.layerid)
      }
    },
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
