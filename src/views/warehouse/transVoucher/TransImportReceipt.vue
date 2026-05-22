<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        @doSearch="doSearch"
        @doReset="doReset"
        :configuration="configuration"
        :configurationArr="configurationArr"
        :deliveryButtonData="buttonData"
        funType="search"
        ref="searchForm"
      />
      <!-- <AdvancedForm
        :configuration="tableConfiguration"
        :tableData="tableData"
        :pager.sync="pager"
        @queryTableData="getTableData"
        @selection_change="selectionChange"
        :tableHeight="400"
        minHeight="400"
      >
        <template slot="selection">
          <el-table-column type="selection" width="55" />
        </template>
      </AdvancedForm> -->
      <AdvancedTable
        :configuration="tableConfiguration"
        :tableData="tableData"
        @queryTableData="getTableData"
        :tableHeight="550"
        :minHeight="550"
        :pager.sync="pager"
        @selection_change="selectionChange"
        ref="tabelRef"
      >
        <!-- 选择checkbox根据需要添加 -->
        <template slot="selection">
          <u-table-column type="selection" width="55"/>
        </template>
      </AdvancedTable>
    </div>
    <span class="dialog-footer">
      <el-button @click="() => this.$layer.close(layerid)">取 消</el-button>
      <el-button type="primary" @click="ChooseConfirm">确 定</el-button>
    </span>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { currentStockQueryAll } from "@/api/warehouse/transVoucher";
import bus from "@/utils/bus";
import AdvancedTable from "@/components/AdvancedTable";
export default {
  name: "TransImportReceipt",
  components: {
    AdvancedForm,
    AdvancedTable
  },
  props: {
    layerid: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      formData: {},
      configuration: [],
      tableConfiguration: [],
      tableData: {},
      pager: {
        current: 1,
        size: 10
      },
      that: this,
      configurationArr: [],
      buttonData: [
        {
          type: "success",
          icon: "el-icon-search",
          text: "搜索"
        },
        {
          type: "warning",
          icon: "el-icon-refresh-right",
          text: "重置"
        },
        {
          type: "primary",
          icon: "el-icon-edit",
          text: "编辑列"
        }
      ],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 80,
        visible: true,
        buttonData: [
          {
            type: "text",
            icon: "el-icon-check",
            handleType: "choose",
            text: "选择"
          }
        ]
      }
    };
  },
  created() {
    this.hanleLayoutData();
    bus.$on("refresh", this.hanleLayoutData);
  },
  mounted() {
    this.$refs["searchForm"].copyFromData(this.formData);
    this.getTableData({});
    // this.$refs['searchForm'].
    //得到configuration后再请求
  },
  methods: {
    /**
     * selectionChange
     */
    selectionChange(val) {
      this.selectData = val;
    },
    /**
     * 选择确定
     */
    ChooseConfirm() {
      //判断是否选中
      if (this.selectData.length == 0) {
        this.$message.warning("未选中数据!");
      } else {
        bus.$emit("selectReceipt", this.selectData);
        this.$layer.close(this.layerid);
      }
    },
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      this.formData = formData;
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    /**
     * 获取table数据
     */
    async getTableData(pager) {
      let params = Object.assign({}, this.formData, pager);
      const res = await currentStockQueryAll(params);
      this.tableData = res.data;
      console.log(res, 2222222);
    },
    /**
     * 自定义布局数据处理
     */
    async hanleLayoutData() {
      // 获取查询表单配置数据
      let searchFromConfig = findConfig("1154");
      // 获取查询表格配置数据
      let tableConfig = findConfig("1155");
      //处理后数据(select数据+操作项添加)
      let searchFromCopy = JSON.parse(JSON.stringify(searchFromConfig));
      let tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));
      // tableConfigCopy.layoutDetailsDtos.push(this.tableOperate)
      this.configuration = searchFromCopy.layoutDetailsDtos;
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos;
      this.configurationArr = [searchFromConfig, tableConfig];
      await getSelectData(this.configuration);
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
</style>
