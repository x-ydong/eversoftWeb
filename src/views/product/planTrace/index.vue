<template>
  <div class="app-container">
    <div class="dynamicForm">
      <AdvancedForm
        ref="formUpper"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        :delivery-button-data="buttonData"
        fun-type="search"
        @doSearch="doSearch"
        @doReset="doReset"
        @inputChange2="inputChange"
      />
      <AdvancedForm
        :loading="searchLoading"
        :configuration="tableConfiguration"
        :table-data="tableData"
        :pager="pager"
        isHtml
        :status-show-btn="true"
        fun-type="search"
        @queryTableData="getTableData"
      />
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { getTableData } from "@/api/production/planTrace";
import log from "loglevel";
export default {
  name: "planTrace",
  components: {
    AdvancedForm,
  },
  data() {
    return {
      formData: {},
      configuration: [],
      tableConfiguration: [],
      emptyColumn: {
        visible: true,
      },
      tableData: {},
      pager: {
        current: 1,
        size: 10,
      },
      configurationArr: [],
      buttonData: [],
      searchLoading: true,
    };
  },
  created() {
    this.hanleLayoutData();
  },
  methods: {
    /**
     * doSearch（点击表单搜索按钮）
     */
    doSearch(valid, formData) {
      // console.log(valid, formData)
      this.searchLoading = true;
      this.formData = formData;
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    /**
     * doReset（重置表单）
     */
    doReset() {
      this.searchLoading = true;
      this.pager.current = 1;
      this.getTableData(this.pager);
    },
    /**
     * 获取table数据
     */
    getTableData(pager = this.pager) {
      const params = Object.assign({}, pager, this.formData);
      getTableData(params)
        .then((res) => {
          if (res.success) {
            res.data.content.forEach((item) => {
              if (item.processFlow) {
                item.processFlow = item.processFlow
                  .split(",")
                  .map((el) => el)
                  .join("<br/>");
              }
            });
            this.tableData = res.data;
          }
        })
        .catch(() => {})
        .finally(() => {
          this.searchLoading = false;
        });
    },
    /**
     * 自定义布局数据处理
     */
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig("1207");
      const mockData2 = findConfig("1208");
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      // 操作按钮添加
      data2.layoutDetailsDtos.push(this.emptyColumn);
      this.configuration = data1.layoutDetailsDtos;
      this.tableConfiguration = data2.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      this.getTableData(this.pager);
      getSelectData(this.configuration);
    },
    inputChange(val, item) {},
  },
};
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  margin-top: 10px;
}
.head-button {
  background-color: red;
}
</style>
