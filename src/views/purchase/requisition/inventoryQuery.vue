<template>
  <div class="app-container">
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
        :tableHeight="550"
        minHeight="550"
        hidePage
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
import { iframeLocation } from "@/utils/index.js";
import ColumnConfig from "@/components/ColumnConfig";
import AdvancedForm from "@/components/AdvancedForm";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import * as requisitionApi from "@/api/purchase/requisition";
// import bus from "@/utils/bus"
export default {
  name: "BillReceiptCoverDud",
  components: {
    AdvancedForm
  },
  props: {
    //本弹窗的id
    layerid: {
      type: String,
      default: ""
    },
    dataId: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      id: "",
      formData: {},
      tableConfiguration: [],
      emptyColumn: {
        visible: true
      },
      tableData: {
        content: []
      },
      pager: {
        current: 1,
        size: 100
      },
      that: this,
      configurationArr: [],
      buttonData: [],
      selectData: []
    };
  },
  created() {
    this.id = this.dataId;
    this.hanleLayoutData();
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
        id: this.id
      });
      requisitionApi
        .requisitionState(params)
        .then(res => {
          if (res.success) {
            this.tableData.content = res.data.content;
          }
        })
        .catch(() => {});
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 获取查询表格配置数据
      let tableConfig = findConfig("701");
      //处理后数据(select数据+操作项添加)
      let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));
      tableConfigCopy.layoutDetailsDtos.push(this.emptyColumn);
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos;
      this.configurationArr = [tableConfig]
      this.getTableData(this.pager);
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
  }
};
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
