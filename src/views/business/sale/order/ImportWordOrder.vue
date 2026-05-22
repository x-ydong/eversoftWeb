<template>
  <div class="app-container">
    <div class="dynamicForm">
      <!-- form -->
      <AdvancedForm
        @doSearch="doSearch"
        :configuration="config.formConfiguration"
        :deliveryButtonData="config.buttonData"
        :configurationArr="configurationArr"
        funType="search"
      />
      <!-- table -->
      <AdvancedForm
        :configuration="config.tableConfiguration"
        :tableData="tableData"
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
      <el-button @click="() => this.$layer.close(layerid)">取 消</el-button>
      <el-button type="primary" @click="ChooseConfirm">确 定</el-button>
    </span>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import bus from "@/utils/bus";
import { getWorkVo } from "@/api/sale/order";
export default {
  components: {
    AdvancedForm,
  },
  props: {
    funcType: {
      type: String,
      default: "client",
    },
    //本弹窗的id
    layerid: {
      type: String,
      default: "",
    },
    customerId: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      config: {
        formConfiguration: [],
        tableConfiguration: [],
        buttonData: [],
      },
      tableData: { content: [], totalElements: 0 },
      formData: {},
    };
  },
  created() {
    this.hanleLayoutData();
    bus.$on("updateTableData", this.updateTableData);
    bus.$on("refresh", this.hanleLayoutData);
  },
  mounted() {},
  methods: {
    // 确定
    ChooseConfirm() {
      // 支持单选
      if (this.selectData.length == 0) {
        this.$message.warning("未选中数据!");
      } else {
        bus.$emit("ImportWordOrder", this.selectData);
        this.$layer.close(this.layerid);
      }
    },
    // 搜索
    doSearch(valid, formData) {
      this.formData = formData;
      this.getTableData({});
    },
    /**
     * selectionChange
     */
    selectionChange(val) {
      this.selectData = val;
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据
      let mockData = findConfig("11"); // 上部
      let mockData2 = findConfig("3"); // 下部
      console.log("mockData2mockData2", mockData2);
      //处理后数据(select数据+操作项添加)
      let data1 = JSON.parse(JSON.stringify(mockData));
      let data2 = JSON.parse(JSON.stringify(mockData2));
      console.log(data1, data2);
      this.config.formConfiguration = data1.layoutDetailsDtos;
      this.config.tableConfiguration = data2.layoutDetailsDtos;
      getSelectData(data1.layoutDetailsDtos);
      getSelectData(data2.layoutDetailsDtos);
      this.configurationArr = [mockData, mockData2];
      this.getTableData({});
    },
    // 获取工单明细数据
    gettableData(query) {
      let params = Object.assign(
        {},
        {
          current: 1,
          size: 10,
        },
        query
      );
      getWorkVo(params).then((res) => {
        if (res.success) {
          this.tableData = res.data;
        }
      });
    },
    /**
     * 获取table数据
     */
    getTableData(pager) {
      let params;
      if (this.customerId) {
        params = Object.assign({}, pager, this.formData, {
          customerId: this.customerId,
        });
      } else {
        params = Object.assign({}, pager, this.formData);
      }
      this.gettableData(params);
    },
  },
};
</script>

<style  lang="scss" scoped>
.dialog-footer {
  float: right;
}
</style>
