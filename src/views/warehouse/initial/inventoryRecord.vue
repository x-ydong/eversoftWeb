<template>
  <div class="app-container">
    <div class="dynamicForm">
      <div class="buttons">
        <Import
          v-if="isValid"
          icon="el-icon-download"
          :api="api"
          @success="getTableData"
        />
        <el-button
          style="margin: 5px"
          size="mini"
          icon="el-icon-document-checked"
          type="primary"
          @click="handleButtonClick"
          v-if="isValid"
          >期初录入完毕</el-button
        >

        <el-button
          style="margin: 5px"
          size="mini"
          type="primary"
          @click="exportTemplate"
          :loading="loading"
          icon="el-icon-upload2"
          >导出模板</el-button
        >
      </div>
      <AdvancedForm
        :configuration="tableConfiguration"
        :tableData="tableData"
        :pager="pager"
        @queryTableData="getTableData"
        :statusShowBtn="true"
        funType="search"
      ></AdvancedForm>
    </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import Import from "./components/import";
import * as initialApi from "@/api/warehouse/initial.js";
import { downloadFile } from "@/utils";
import { download } from "@/api/data";
export default {
  name: "InitialRecord",
  components: {
    AdvancedForm,
    Import,
  },
  data() {
    return {
      tableConfiguration: [
        {
          dataSource: "",
          fieldName: "beginningDate",
          gmtCreate: "2021-04-13 16:08:02",
          gmtModified: "2021-04-27 16:40:03",
          id: "111002001",
          inputType: "text",
          label: "期初日期",
          layoutId: "111",
          layoutType: "table",
          readonly: true,
          sort: 1,
          userId: "1",
          validateRules: null,
          visible: true,
          width: 200,
        },
        {
          dataSource: "",
          fieldName: "warehouseCode",
          gmtCreate: "2021-04-13 16:08:02",
          gmtModified: "2021-04-27 16:40:03",
          id: "111002002",
          inputType: "text",
          label: "仓库编码",
          layoutId: "111",
          layoutType: "table",
          readonly: true,
          sort: 1,
          userId: "1",
          validateRules: null,
          visible: true,
          // width: 200
        },
        {
          dataSource: "",
          fieldName: "materialCode",
          gmtCreate: "2021-04-13 16:08:02",
          gmtModified: "2021-04-27 16:40:03",
          id: "111002003",
          inputType: "text",
          label: "物料编码",
          layoutId: "111",
          layoutType: "table",
          readonly: true,
          sort: 1,
          userId: "1",
          validateRules: null,
          visible: true,
          // width: 200
        },
        {
          dataSource: "",
          fieldName: "materialName",
          gmtCreate: "2021-04-13 16:08:02",
          gmtModified: "2021-04-27 16:40:03",
          id: "111002004",
          inputType: "text",
          label: "物料名称",
          layoutId: "111",
          layoutType: "table",
          readonly: true,
          sort: 1,
          userId: "1",
          validateRules: null,
          visible: true,
          width: 200,
        },
        {
          dataSource: "",
          fieldName: "price",
          gmtCreate: "2021-04-13 16:08:02",
          gmtModified: "2021-04-27 16:40:03",
          id: "111002005",
          inputType: "text",
          label: "单价",
          layoutId: "111",
          layoutType: "table",
          readonly: true,
          sort: 1,
          userId: "1",
          validateRules: null,
          visible: true,
          // width: 200
        },
        {
          dataSource: "",
          fieldName: "number",
          gmtCreate: "2021-04-13 16:08:02",
          gmtModified: "2021-04-27 16:40:03",
          id: "111002006",
          inputType: "text",
          label: "数量",
          layoutId: "111",
          layoutType: "table",
          readonly: true,
          sort: 1,
          userId: "1",
          validateRules: null,
          visible: true,
          // width: 200
        },
        {
          dataSource: "",
          fieldName: "locationCode",
          gmtCreate: "2021-04-13 16:08:02",
          gmtModified: "2021-04-27 16:40:03",
          id: "111002007",
          inputType: "text",
          label: "库位编码",
          layoutId: "111",
          layoutType: "table",
          readonly: true,
          sort: 1,
          userId: "1",
          validateRules: null,
          visible: true,
          // width: 200
        },
        {
          dataSource: "",
          fieldName: "batchNumber",
          gmtCreate: "2021-04-13 16:08:02",
          gmtModified: "2021-04-27 16:40:03",
          id: "111002008",
          inputType: "text",
          label: "批号",
          layoutId: "111",
          layoutType: "table",
          readonly: true,
          sort: 1,
          userId: "1",
          validateRules: null,
          visible: true,
          // width: 200
        },
      ],
      tableOperate: {
        label: "操作",
        fieldName: "",
        inputType: "operate",
        width: 130,
        visible: true,
        buttonData: [],
      },
      tableData: {},
      pager: {
        current: 1,
        size: 10,
      },
      // 自定义按钮
      that: this,
      api: "/erp/beginningBalance/importExcel",
      isValid: true,
      loading: false,
    };
  },
  created() {
    this.getBalance();
    this.getTableData();
  },
  mounted() {},
  methods: {
    async exportTemplate() {
      this.loading = true;
      download(initialApi.download)
        .then((result) => {
          downloadFile(result, "导出期初模板", "xlsx");
          this.loading = false;
        })
        .catch(() => {
          this.loading = false;
        });
    },
    /**
     * 获取table数据
     */
    getTableData(pager = {}) {
      // debugger;
      let params = Object.assign({}, pager);
      initialApi
        .inventoryQuery(params)
        .then((res) => {
          if (res.success) {
            let mock = Object.assign(
              {},
              {
                content: res.data.content,
                totalElements: res.data.totalElements,
              }
            );
            this.tableData = mock;
            console.log(res);
          }
        })
        .catch((err) => {
          this.$message.error("发生未知错误或服务器未连接，请稍后重试");
        });
    },
    //录入完毕
    handleButtonClick() {
      this.$confirm("确定录入完毕吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        initialApi
          .storageBalance()
          .then((res) => {
            if (res.success) {
              // console.log(res);
              this.isValid = false;
              this.$message.success("操作成功。");
            }
          })
          .catch((err) => {
            this.$message.error("发生未知错误或服务器未连接，请稍后重试");
          });
      });
    },
    //初始化
    getBalance() {
      let params = Object.assign({}, { key: "ST_QC" });
      initialApi
        .configValue(params)
        .then((res) => {
          if (res.success) {
            this.isValid = !res.data.content;
          }
        })
        .catch((err) => {
          this.$message.error("发生未知错误或服务器未连接，请稍后重试");
        });
    },
    //导入错误提示
    handleError() {},
  },
};
</script>
<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}
.head-button {
  background-color: red;
}
</style>
