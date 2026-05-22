<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        :configuration="tableConfiguration"
        :tableData="tableData"
        @queryTableData="getTableData"
        :pager.sync="pager"
        :tableHeight="550"
        minHeight="550"
      >
        <!-- 选择checkbox根据需要添加 -->
        <!-- <template slot="selection">
          <el-table-column type="selection" width="55" />
        </template>-->
      </AdvancedForm>
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm"
import { findConfig } from "@/utils/configuration.js"
import * as orderApi from "@/api/order"
export default {
  components: {
    AdvancedForm,
  },
  props: {
    //本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
    dataId: {
      type: String,
      default: "",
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
            this.tableData.content = res.data.content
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
      this.getTableData(this.pager)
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
</style>
