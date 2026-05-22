<template>
  <div v-loading="loading">
    <!-----------------------------------表头-------------------------------------------->
    <el-row>
      <el-form :model="headData" status-icon ref="headForm" size="mini">
        <el-row
          v-for="(itemRow, index) in headConfiguration"
          :key="index"
          :gutter="10"
        >
          <el-col
            v-for="(item, index2) in itemRow.cols"
            :key="item.fieldName + index2"
            :span="item.width"
          >
            <template v-if="item.inputType === 'operate'">
              <el-button-group>
                <el-button
                  type="success"
                  icon="el-icon-search"
                  size="mini"
                  @click="queryData()"
                  >查询</el-button
                >
                <!-- <el-button
                  type="primary"
                  icon="el-icon-notebook-1"
                  size="mini"
                  @click="preview()"
                >预览</el-button>-->
                <el-button
                  type="primary"
                  icon="el-icon-printer"
                  size="mini"
                  @click="printReport()"
                  >打印</el-button
                >
                <el-button
                  icon="el-icon-document-copy"
                  type="info"
                  size="mini"
                  @click="exportExcel(report.name)"
                  >导出</el-button
                >
                <el-button
                  icon="el-icon-tickets"
                  type="primary"
                  size="mini"
                  @click="exportExcelALL(report.name)"
                  >导出全部</el-button
                >
                <el-button
                  type="warning"
                  icon="el-icon-menu"
                  size="mini"
                  v-on:click="columnConfig()"
                  >栏目</el-button
                >
              </el-button-group>
            </template>

            <el-form-item v-else :prop="item.fieldName">
              <el-input
                v-if="item.inputType === 'input'"
                :placeholder="item.label"
                clearable
                v-model="headData[item.fieldName]"
                style="width: 100%"
              ></el-input>
              <el-date-picker
                v-else-if="item.inputType === 'date'"
                type="date"
                v-model="headData[item.fieldName]"
                :placeholder="item.label"
                format="yyyy-MM-dd"
                value-format="yyyy-MM-dd"
                style="width: 100%"
              ></el-date-picker>
              <el-date-picker
                v-else-if="item.inputType === 'daterange'"
                type="daterange"
                v-model="headData[item.fieldName]"
                :start-placeholder="item.label"
                end-placeholder="结束日期"
                format="yyyy-MM-dd"
                value-format="yyyy-MM-dd"
                style="width: 100%"
              ></el-date-picker>

              <el-select
                v-else-if="item.inputType === 'multi-select'"
                :placeholder="item.label"
                v-model="headData[item.fieldName]"
                v-on:visible-change="
                  (val) => handleVisibleChange(val, index, index2)
                "
                clearable
                :disabled="item.readonly"
                :filter-method="
                  (val) => {
                    filter(val, index, index2);
                  }
                "
                filterable
                size="mini"
                style="width: 100%"
                multiple
              >
                <el-option
                  v-for="opt in item.opts"
                  :key="opt.id"
                  :value="opt.value"
                  :label="opt.label"
                ></el-option>
              </el-select>

              <el-select
                v-else-if="item.inputType === 'select'"
                :placeholder="item.label"
                v-model="headData[item.fieldName]"
                v-on:visible-change="
                  (val) => handleVisibleChange(val, index, index2)
                "
                clearable
                :disabled="item.readonly"
                :filter-method="
                  (val) => {
                    filter(val, index, index2);
                  }
                "
                filterable
                size="mini"
                style="width: 100%"
              >
                <el-option
                  v-for="opt in item.opts"
                  :key="opt.id"
                  :value="opt.value"
                  :label="opt.label"
                ></el-option>
              </el-select>
              <el-checkbox
                v-else-if="item.inputType === 'checkbox'"
                size="mini"
                v-model="headData[item.fieldName]"
              ></el-checkbox>
              <el-input
                v-else-if="item.inputType === 'dialog'"
                :placeholder="item.label"
                suffix-icon="el-icon-search"
                :readonly="true"
                v-model="headData[item.fieldName]"
                v-on:click.native="handleFormClick(item.fieldName)"
                style="width: 100%"
              ></el-input>
              <el-button
                v-else-if="item.inputType === 'button'"
                type="primary"
                suffix-icon="el-icon-search"
                v-on:click.native="handleFormClick(item.fieldName)"
                >{{ item.fieldName }}</el-button
              >
              <template v-else>
                <el-checkbox
                  v-if="item.inputType === 'checkbox'"
                  v-model="headData[item.fieldName]"
                  v-on:click.native.prevent
                ></el-checkbox>
                <el-input
                  v-else
                  :readonly="true"
                  v-model="headData[item.fieldName]"
                ></el-input>
              </template>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-row>
    <!----------------------- 表体 ---------------------------------------->
    <el-row style="margin-top: 20px">
      <el-table
        id="printJS-form"
        :data="bodyData"
        size="mini"
        border
        stripe
        highlight-current-row
        :height="tableHeight"
        ref="report-table"
        :key="itemKey"
        show-summary
        :summary-method="getSummaries"
        @current-change="handleTableCurrentChange"
      >
        <el-table-column type="index" label="序号" width="50">
        </el-table-column>
        <el-table-column
          v-for="item in tableConfiguration"
          :key="item.id"
          :label="item.label"
          :prop="item.fieldName"
          :width="item.width"
          :sortable="item.sortable"
        >
          <template v-slot="scope">
            <el-input
              v-if="item.inputType === 'input' && isEdit"
              v-model="scope.row[item.fieldName]"
              placeholder="请输入内容"
              size="mini"
            ></el-input>
            <el-button
              v-else-if="item.inputType === 'link' && isEdit"
              v-model="scope.row[item.fieldName]"
              type="text"
              v-on:click.native="
                handleCellClick(item.id, item.fieldName, scope.row)
              "
              size="mini"
            ></el-button>
            <!-- <el-date-picker
              v-else-if="item.inputType === 'date' && isEdit"
              v-model="scope.row[item.fieldName]"
              type="date"
              placeholder="选择日期"
              format="yyyy-MM-dd"
              value-format="yyyy-MM-dd"
              style="width: 100%"
              size="mini"
            ></el-date-picker> -->
            <span v-else-if="item.inputType === 'date'">
              {{ formatDateTime(scope.row[item.fieldName], "YYYY-MM-DD") }}
            </span>
            <span v-else-if="item.inputType === 'datetime'">
              {{
                formatDateTime(scope.row[item.fieldName], "YYYY-MM-DD HH:mm:ss")
              }}
            </span>
            <el-checkbox
              v-else-if="item.inputType === 'checkbox' && isEdit"
              v-model="scope.row[item.fieldName]"
              size="mini"
            ></el-checkbox>
            <el-input
              v-else-if="item.inputType === 'dialog' && isEdit"
              v-model="scope.row[item.fieldName]"
              suffix-icon="el-icon-search"
              :readonly="true"
              v-on:click.native="
                handleCellClick(item.id, item.fieldName, scope.row)
              "
              size="mini"
            ></el-input>
            <el-select
              v-else-if="item.inputType === 'select' && isEdit"
              placeholder="item.options"
              v-model="scope.row[item.fieldName]"
              clearable
              size="mini"
            >
              <el-option
                v-for="opt in JSON.parse(item.options)"
                :key="opt.key"
                :value="opt.value"
                clearable
              ></el-option>
            </el-select>
            <span v-else-if="item.inputType === 'text' && isEdit">{{
              scope.row[item.fieldName]
            }}</span>
            <template v-else>
              <el-checkbox
                v-if="item.inputType === 'checkbox' && !isEdit"
                v-model="scope.row[item.fieldName]"
                v-on:click.native.prevent
                size="mini"
              ></el-checkbox>
              <span
                v-else-if="
                  !isEdit &&
                  !item.inputType !== 'checkbox' &&
                  !item.inputType !== 'date' &&
                  !item.inputType !== 'datetime'
                "
                >{{ scope.row[item.fieldName] }}</span
              >
            </template>
          </template>
        </el-table-column>
      </el-table>
    </el-row>
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="pageIndex"
      :page-sizes="[100, 200, 500, 1000, 2000, 5000, 10000, 20000]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next"
      :total="totalCount"
      :hide-on-single-page="false"
      style="margin-top: 10px"
    >
    </el-pagination>
  </div>
</template>

<script>
import ColumnConfig from "./ColumnConfig";
import axios from "axios";
import XLSX from "xlsx";
import FileSaver from "file-saver";
import PinyinMatch from "pinyin-match";
import moment from "moment";
import print from "print-js";
import { getToken } from "@/utils/auth";
import { buttonPermission } from "@/utils/permission";
export default {
  props: {
    templateId: {
      type: String,
      default: "",
    },
    title: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      isEdit: false,
      headConfiguration: [],
      tableConfiguration: [],
      headData: {},
      bodyData: [],
      pageIndex: 1,
      pageSize: 100,
      totalCount: 0,
      tableHeight: window.innerHeight - 300,
      report: {},
      factoryId: sessionStorage.getItem("factoryId"),
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_PRINT_REPORT_API
          : window.PRINT_REPORT_API,
      loading: false,
      itemKey: Math.random(),
      currentRow: null,
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
      Authorization: getToken(),
    };
  },
  updated() {
    this.$nextTick(() => {
      this.$refs["report-table"].doLayout();
    });
  },
  methods: {
    formatDateTime(datetime, val) {
      if (
        datetime === null ||
        datetime === "" ||
        datetime === undefined ||
        datetime === NaN
      ) {
        return "";
      }
      const date = moment(datetime).format(val);
      return date;
    },
    getSummaries(param) {
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = "合计";
          return;
        }
        let dum = 2;
        if (column.label.includes("数")) {
          dum = this.numberDecimal;
        }
        if (
          column.label.includes("金额") ||
          column.label.includes("结余") ||
          column.label.includes("暂估") ||
          column.label.includes("结存")
        ) {
          dum = this.amountDecimal;
        }
        if (
          column.label.includes("数") ||
          column.label.includes("金额") ||
          column.label.includes("结余") ||
          column.label.includes("暂估") ||
          column.label.includes("结存")
        ) {
          const values = data.map((item) => Number(item[column.property]));
          if (!values.every((value) => isNaN(value))) {
            sums[index] = values.reduce((prev, curr) => {
              const value = Number(curr);
              if (!isNaN(value)) {
                return prev + curr;
              } else {
                return prev;
              }
            }, 0);
          }
          sums[index] = Number(sums[index]).toFixed(dum);
          if (isNaN(sums[index])) {
            sums[index] = 0;
          }
        }
      });

      return sums;
    },
    columnConfig() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          //shade: true, //是否显示遮罩
          //shadeClose: false, //点击遮罩是否关闭
          data: {
            headname: this.report.headLayoutId,
            bodyname: this.report.bodyLayoutId,
          },
        },
        area: ["1000px", "780px"],
        title: "栏目设置",
        //maxmin: true,
        shade: false,
        shadeClose: false,
        //弹窗关闭/取消
        end: () => {
          //
        },
      });
    },
    getColumnConfiguration() {
      let params = new FormData();
      params.append("id", this.report.headLayoutId);
      params.append("factoryId", this.factoryId);
      axios
        .post(this.baseUrl + "/Reporting/GetFormatFormConfig", params)
        .then((response) => {
          if (response.data.code === 0) {
            //设置属性
            let list = response.data.data;
            for (let i = 0; i < list.length; i++) {
              for (let j = 0; j < list[i].cols.length; j++) {
                this.$set(this.headData, list[i].cols[j].fieldName, null);
                if (
                  list[i].cols[j].inputType === "select" ||
                  list[i].cols[j].inputType === "multi-select"
                ) {
                  list[i].cols[j].opts = JSON.parse(list[i].cols[j].options);
                  list[i].cols[j].optsCopy = JSON.parse(
                    list[i].cols[j].options
                  );
                }
              }
            }
            //设置操作列
            let lastindex = list.length - 1;
            let lastrow = list[lastindex];
            let sum = 0;
            for (let i = 0; i < lastrow.cols.length; i++) {
              sum = sum + lastrow.cols[i].width;
            }
            if (sum + 7 > 24) {
              list.push({
                row: lastindex + 1,
                id: "99999999999",
                cols: [{ inputType: "operate", width: 8 }],
              });
            } else {
              list[lastindex].cols.push({
                inputType: "operate",
                width: 8,
              });
            }
            this.$nextTick(() => {
              this.headConfiguration = list;
              this.loading = false;
              //设置默认年份
              const date = new Date();
              this.$set(this.headData, "year1", date.getFullYear());
              this.$set(this.headData, "year", date.getFullYear());
            });
          } else {
            this.$message.error(response.data.msg);
            this.loading = false;
          }
        })
        .catch(() => {
          this.$message.error("表头栏目配置获取失败");
          this.loading = false;
        });

      let params2 = new FormData();
      params2.append("id", this.report.bodyLayoutId);
      params2.append("factoryId", this.factoryId);
      axios
        .post(this.baseUrl + "/Reporting/GetFormatTableConfig", params2)
        .then((response) => {
          if (response.data.code === 0) {
            this.$nextTick(() => {
              this.tableConfiguration = response.data.data;
              this.itemKey = Math.random();
            });
            /*for (let i = 0; i < this.tableColumnConfiguration.length; i++) {
              let opt = this.tableColumnConfiguration[i].options;
              if (opt !== undefined && opt !== null) {
                this.tableColumnConfiguration[i].options = JSON.parse(opt);
              }
            }*/
          } else {
            this.$message.error(response.data.msg);
          }
        })
        .catch(() => {
          this.$message.error("表体栏目配置获取失败");
        });
    },
    queryData() {
      this.loading = true;
      let formData = new FormData();
      let headDataCopy = JSON.parse(JSON.stringify(this.headData));
      for (let i = 0; i < this.headConfiguration.length; i++) {
        const row = this.headConfiguration[i];
        for (let j = 0; j < row.cols.length; j++) {
          const col = row.cols[j];
          if (col.inputType === "daterange") {
            const dateValue = headDataCopy[col.fieldName];
            if (Array.isArray(dateValue)) {
              headDataCopy["begin" + col.fieldName] = dateValue[0];
              headDataCopy["end" + col.fieldName] = dateValue[1] + " 23:59:59";
              delete headDataCopy[col.fieldName];
            } else {
              headDataCopy["begin" + col.fieldName] = "";
              headDataCopy["end" + col.fieldName] = "";
              delete headDataCopy[col.fieldName];
            }
          } else if (col.inputType === "multi-select") {
            const dateValue = headDataCopy[col.fieldName];
            if (Array.isArray(dateValue)) {
              headDataCopy[col.fieldName] = dateValue.join(",");
            }
          }
        }
      }
      formData.append("json", JSON.stringify(headDataCopy));
      formData.append("factoryId", this.factoryId);
      formData.append("templateId", this.templateId);
      formData.append("pageIndex", this.pageIndex);
      formData.append("pageSize", this.pageSize);
      formData.append("token", this.Authorization);
      formData.append("dbName", sessionStorage.getItem("dbName"));
      axios
        .post(this.baseUrl + "/Reporting/QueryReport", formData)
        .then((response) => {
          if (response.data.code == 0) {
            this.bodyData = response.data.data;
            this.bodyData.forEach((item) => {
              for (let key in item) {
                if (key.includes("数") && !isNaN(item[key])) {
                  item[key] = Number(item[key]).toFixed(this.numberDecimal);
                }
                if (key.includes("单价") && !isNaN(item[key])) {
                  item[key] = Number(item[key]).toFixed(this.priceDecimal);
                }
                if (
                  (key.includes("额") || key.includes("总")) &&
                  !isNaN(item[key])
                ) {
                  item[key] = Number(item[key]).toFixed(this.amountDecimal);
                }
                /* if (key.indexOf("freight") != -1&&!isNaN(item[key])) {
                  item[key] =item[key].toFixed(localStorage.getItem("amountDecimal"));
                } */
              }
            });
            this.totalCount = Number(response.data.totalCount);
            this.loading = false;
            if (
              this.pageIndex > 1 &&
              Math.ceil(this.totalCount / this.pageSize) < this.pageIndex
            ) {
              this.pageIndex = 1;
              this.queryData();
            }
          } else {
            this.$message.error(response.data.msg);
            this.loading = false;
          }
        })
        .catch(() => {
          this.$message.error("网络或其他错误");
          this.loading = false;
        });
    },
    handleSizeChange(val) {
      this.pageSize = val;
      this.queryData();
    },
    handleCurrentChange(val) {
      this.pageIndex = val;
      this.queryData();
    },
    printReport() {
      const html = document.querySelector("#printJS-form").innerHTML;
      // 新建一个 DOM
      const div = document.createElement("div");
      const printDOMID = "printDOMElement";
      div.id = printDOMID;
      div.innerHTML = html;

      // 提取第一个表格的内容 即表头
      const ths = div.querySelectorAll(".el-table__header-wrapper th");
      const ThsTextArry = [];
      for (let i = 0, len = ths.length; i < len; i++) {
        if (ths[i].innerText !== "") ThsTextArry.push(ths[i].innerText);
      }

      // 删除多余的表头
      div.querySelector(".hidden-columns").remove();
      // 第一个表格的内容提取出来后已经没用了 删掉
      div.querySelector(".el-table__header-wrapper").remove();

      // 将第一个表格的内容插入到第二个表格
      let newHTML = "<tr>";
      for (let i = 0, len = ThsTextArry.length; i < len; i++) {
        newHTML +=
          '<td style="text-align: center; font-weight: bold">' +
          ThsTextArry[i] +
          "</td>";
      }

      newHTML += "</tr>";
      div
        .querySelector(".el-table__body-wrapper table")
        .insertAdjacentHTML("afterbegin", newHTML);

      // 获取合计行
      const copyElement = div.querySelector(
        ".el-table__footer-wrapper tbody tr"
      );
      // 获取表体部分
      const refNode = div.querySelectorAll(
        ".el-table__body-wrapper table tbody"
      )[1];
      refNode.insertAdjacentHTML("beforeend", copyElement.innerHTML);
      // 移除 在中间显示 合并行元素
      div.querySelector(".el-table__footer-wrapper tbody tr").remove();
      // 将新的 DIV 添加到页面 打印后再删掉
      document.querySelector("body").appendChild(div);
      printJS({
        printable: printDOMID,
        type: "html",
        header: this.title,
        headerStyle: "text-align:center;color:#000000;width:100%;",
        // targetStyles: ['border', 'padding: 15px'],
        scanStyles: false,
        style:
          "table tr td,th { border-collapse: collapse;border:1px #000 solid; }", // 表格样式
      });
      div.remove();
    },
    handleFormSelectChange(val, item) {
      //console.log(val);
      //console.log(item);
    },
    exportExcel(excelName) {
      if (this.bodyData.length === 0) {
        this.$message.warning("报表数据为空");
        return;
      }
      //excelName --设置导出的excel名称
      //report-table --对应的要导出的el-table的ref名称
      try {
        const $e = this.$refs["report-table"].$el;
        // 如果表格加了fixed属性，则导出的文件会生产两份一样的数据，所以可在这里判断一下
        let $table = $e.querySelector(".el-table__fixed");
        if (!$table) {
          $table = $e;
        }
        // 为了返回单元格原始字符串，设置{ raw: true }
        const wb = XLSX.utils.table_to_book($table, { raw: true });
        const wbout = XLSX.write(wb, {
          bookType: "xlsx",
          bookSST: true,
          type: "array",
        });
        FileSaver.saveAs(
          new Blob([wbout], { type: "application/octet-stream" }),
          excelName + ".xlsx"
        );
      } catch (e) {
        if (typeof console !== "undefined") console.error(e);
      }
    },
    preview() {},
    getReportTemplate() {
      this.loading = true;
      axios
        .get(this.baseUrl + "/Reporting/GetTemplateById", {
          params: { id: this.templateId },
        })
        .then((response) => {
          if (response.data.code === 0) {
            this.report = response.data.data;
            this.getColumnConfiguration();
          } else {
            this.$message.error(response.data.msg);
            this.loading = false;
          }
        })
        .catch(() => {
          this.$message.error("没有获取相关模板信息");
          this.loading = false;
        });
    },
    exportExcelALL(){
      this.loading = true;
      let formData = new FormData();
      let headDataCopy = JSON.parse(JSON.stringify(this.headData));
      for (let i = 0; i < this.headConfiguration.length; i++) {
        const row = this.headConfiguration[i];
        for (let j = 0; j < row.cols.length; j++) {
          const col = row.cols[j];
          if (col.inputType === "daterange") {
            const dateValue = headDataCopy[col.fieldName];
            if (Array.isArray(dateValue)) {
              headDataCopy["begin" + col.fieldName] = dateValue[0];
              headDataCopy["end" + col.fieldName] = dateValue[1] + " 23:59:59";
              delete headDataCopy[col.fieldName];
            } else {
              headDataCopy["begin" + col.fieldName] = "";
              headDataCopy["end" + col.fieldName] = "";
              delete headDataCopy[col.fieldName];
            }
          } else if (col.inputType === "multi-select") {
            const dateValue = headDataCopy[col.fieldName];
            if (Array.isArray(dateValue)) {
              headDataCopy[col.fieldName] = dateValue.join(",");
            }
          }
        }
      }
      let params = {};
      params.json = JSON.stringify(headDataCopy);
      params.factoryId = this.factoryId;
      params.templateId = this.templateId;
      params.pageIndex = this.pageIndex;
      params.pageSize = this.pageSize;
      params.token = this.Authorization;
      params.dbName = sessionStorage.getItem("dbName");
      params.pageIndex = 1;
      params.pageSize = 10000000;
      axios
        .get(this.baseUrl + "/Reporting/ExportReport", {
          params: params,
        })
        .then((response) => {
          if (response.data.code === 0) {
            let excelName = response.data.data;
            let excelUrl = this.baseUrl + "/pdf/" + excelName;
            window.open(excelUrl);
            this.loading = false;
          } else {
            this.$message.error(response.data.msg);
            this.loading = false;
          }
        })
        .catch(() => {
          this.$message.error("Excel导出失败");
          this.loading = false;
        });
    },
    /**
     * 表头 select 自定义过滤
     */
    filter(v, index, index2) {
      if (v === null || v === "") {
        this.headConfiguration[index].cols[index2].opts =
          this.headConfiguration[index].cols[index2].optsCopy;
        return;
      }
      const options = this.headConfiguration[index].cols[index2].opts;
      if (Array.isArray(options)) {
        let copy = JSON.parse(
          JSON.stringify(this.headConfiguration[index].cols[index2].optsCopy)
        );
        this.headConfiguration[index].cols[index2].opts = copy.filter(
          (item) => {
            if (item.label) {
              if (item.label.toUpperCase().indexOf(v.toUpperCase()) != -1) {
                return true;
              }
              // 输入值拼音d
              return PinyinMatch.match(item.label, v);
            }
          }
        );
      }
    },
    /**
     * 表头select下拉框隐藏时恢复数据
     */
    handleVisibleChange(v, index, index2) {
      if (
        !v &&
        Array.isArray(this.headConfiguration[index].cols[index2].opts)
      ) {
        setTimeout(() => {
          this.headConfiguration[index].cols[index2].opts =
            this.headConfiguration[index].cols[index2].optsCopy;
        }, 500);
      }
    },
    handleTableCurrentChange(val) {
      this.currentRow = val;
    },
  },
  mounted: function () {
    this.getReportTemplate();
  },
};
</script>

<style lang="scss" scoped></style>
>
