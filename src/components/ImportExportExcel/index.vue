<!--
前端控制导入导出
-->
<template>
  <span>
    <el-button
      @click="importExcel"
      v-if="isImport"
      :size="size"
      :type="btnType"
      :icon="btnIcon"
      >{{ inBtnName }}
    </el-button>
    <el-button
      @click="exportExcel"
      :size="size"
      :type="btnType"
      :icon="btnIcon"
      >{{ outBtnName }}</el-button
    >

    <input
      ref="excelUploadInput"
      class="excel-upload-input"
      type="file"
      accept=".xlsx, .xls"
      @change="handleChange"
    />
  </span>
</template>

<script>
import { export_json_to_excel, getHeaderRow } from "./ImportExportExcel";
import { formatJson } from "./utils";
import * as XLSX from "xlsx";
export default {
  name: "ExportExcelBtn",
  props: {
    btnIcon: {
      type: String,
      default: ""
    },
    btnType: {
      type: String,
      default: "primary"
    },
    inBtnName: {
      type: String,
      default: "导入"
    },
    outBtnName: {
      type: String,
      default: "导出"
    },
    isImport: {
      type: Boolean,
      default: true
    },
    tableData: {
      type: Array
    },
    /* 示例
      {
        故障类型名称 :'name' // 中文字段名: 后端字段名
      }
      excel表头
     */
    excelHeader: {
      type: Object
    },
    excelName: {
      type: String,
      default: ""
    },
    size: {
      type: String,
      default: "mini"
    }
  },
  computed: {},
  methods: {
    // 导入
    importExcel() {
      const event = new Event("change", {
        bubbles: true,
        cancelable: true
      });
      this.$refs["excelUploadInput"].click(event);
    },
    handleChange(file) {
      const files = file.target.files[0];
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = e => {
          // 1 获取解析到的数据
          const data = e.target.result;
          // 利用 XLSX 对数据进行解析
          const workbook = XLSX.read(data, {
            type: "array"
          });
          //  获取第一张表格(工作簿)名称
          const firstSheetName = workbook.SheetNames[0];
          // 只读取第一张表格
          const worksheet = workbook.Sheets[firstSheetName];
          // 解析数据表头
          const header = getHeaderRow(worksheet);
          // 解析数据体
          const results = XLSX.utils.sheet_to_json(worksheet);
          // 传入解析之后的数据
          this.$emit("importData", {
            header,
            results
          });
          //  异步完成
          resolve();
        };
        // 启动读取指定的 Blob 或 File 内容
        reader.readAsArrayBuffer(files);
        file.target.value = null;
      });
    },
    // 导出
    exportExcel() {
      if (this.tableData.length <= 0) {
        this.$message({
          message: "请选择需要导出的数据",
          type: "warning"
        });
        return;
      }
      const data = formatJson(this.excelHeader, this.tableData);
      export_json_to_excel({
        header: Object.keys(this.excelHeader),
        data,
        filename: this.excelName || new Date().getTime()
      });
    }
  }
};
</script>

<style scoped>
.excel-upload-input {
  display: none;
  z-index: -9999;
}
</style>
