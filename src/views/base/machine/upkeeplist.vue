<template>
  <div style="width: 100%">
    <el-tabs
      v-model="activeName"
      @tab-click="handleClick"
      style="margin-left: 20px"
    >
      <el-tab-pane label="本周" name="周"></el-tab-pane>
      <el-tab-pane label="月度" name="月"></el-tab-pane>
      <el-tab-pane label="季度" name="季"></el-tab-pane>
      <el-tab-pane label="年度" name="年"></el-tab-pane>

      <div class="thiscenter">
        <el-button @click="add" type="primary"> 添加 </el-button>
        <el-button @click="getderive" type="warning">导 出</el-button>
        <div style="margin-left: 10px">
          <el-upload
            :action="baseUrl + '/erp/machine_upkeep/importExcel'"
            accept=".xlsx,.xls"
            :http-request="gettoLead"
            :show-file-list="false"
            :limit="1"
          >
            <el-button type="info">导 入</el-button>
          </el-upload>
        </div>
        <el-button @click="editRow" style="margin-left: 10px" type="primary"
          >编辑列</el-button
        >
      </div>
    </el-tabs>
    <!-- <el-table
      ref="table"
      :data="tableData"
      style="width: 95%; margin-left: 20px"
    >
    <el-table-column  prop="index"  label="序号"  />
      <template>
        <el-table-column  v-for="item in tableConfiguration" :key="item.label" prop="item.fieldName" :label="item.label" :width="item.width" />
      </template>
      <el-table-column align="center" width="160" fixed="right">
        <template slot="header">
          <span>操作</span>
        </template>
        <template slot-scope="scope">
          <el-button size="mini" type="primary" @click="edit(scope.row)">
            编辑
          </el-button>
          <el-button size="mini" type="danger" @click="drop(scope.row)">
            作废
          </el-button>
        </template>
      </el-table-column>
    </el-table> -->
    <div style="padding:0px 20px 20px 20px">
<AdvancedForm
      :configuration="tableConfiguration"
      :table-data="tableData"
      @queryTableData="tableDatas"
      @selection_change="selectionChange"
      @handleTableClick="handleTableClick"
      :statusShowBtn="true"
    >
      <template slot="selection">
        <el-table-column type="selection" width="55"/>
      </template>
    </AdvancedForm>
    </div>
    
    <!-- 分页 -->
    <!-- <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      current-page.sync="1"
      :page-sizes="[10, 20, 30, 40, 50, 100]"
      :page-size="10"
      layout="sizes, prev, pager, next"
      :total="sum">
    </el-pagination> -->
    <!-- 添加与修改 -->
    <!-- <el-dialog :title="openlist" :visible.sync="dialogVisible" append-to-body> -->
    <!-- <el-form :model="form" ref="form" :rules="rule">
        <el-form-item label="设备名称" label-width="120px" prop="machineName">
          <el-input
            v-model="form.machineName"
            placeholder="请输入名称"
            style="width: 80%"
            disabled
          />
        </el-form-item>
        <el-form-item label="类型" label-width="120px" prop="type">
          <el-select
            v-model="form.type"
            placeholder="请选择"
            style="width: 80%"
          >
            <el-option
              v-for="item in types"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="检查项目" label-width="120px" prop="project">
          <el-input
            v-model="form.project"
            placeholder="请输入名称"
            style="width: 80%"
            clearable
          />
        </el-form-item>
        <el-form-item label="说明" label-width="120px" prop="remark">
          <el-input
            v-model="form.remark"
            placeholder="请输入名称"
            style="width: 80%"
            type="textarea"
            autosize
          />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" @click="sureDisable">确 定</el-button>
      </span> -->

    <!-- <span slot="footer" class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" @click="sureDisable">确 定</el-button>
      </span>
    </el-dialog> -->
  </div>
</template>

<script>
import * as getjs from "@/api/base/upkeep";
import bus from "@/utils/bus";

// import crudmr from "@/api/base/machineR";
import { initData, download } from "@/api/data";
import { downloadFile } from "@/utils/index";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { iframeLocation } from "@/utils/index.js";
import AddForm from "./upkeepForm";
import AdvancedForm from "@/components/AdvancedForm";
import ColumnConfig from "@/components/ColumnConfig";

export default {
  components: {
    AdvancedForm,
  },
  data() {
    return {
      selectData: [],
      // query: {
      //   // blurry: "",
      //   // gmtCreate: "",
      //   // sort: ["id,desc"],
      //   current: 1,
      //   size: 10,
      // },
      columnData: [],
      tableConfiguration: [],
      configuration: [],
      // 表格列数据
      tableColumn: [],
      tableData: {},
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      index: 0,
      dialogVisible: false,
      activeName: "周",
      machineName: "",
      openlist: "",
      sum: 10,
      form: {
        machineName: "",
      },

      query: {
        blurry: "",
        gmtCreate: "",
        sort: ["id,desc"],
        current: 1,
        size: 10,
        type: "周",
      },
      rule: {
        // machineName: [
        //   { required: true, message: "请输入设备名称", trigger: "blur" },
        // ],
        // project: [
        //   { required: true, message: "请输入检查项目", trigger: "blur" },
        // ],
        // //remark: [{ required: true, message: "请输入说明", trigger: "blur" }],
        // type: [{ required: true, message: "请选择类型", trigger: "blur" }],
      },
    };
  },
  props: {
    pageType: {
      type: String,
      default: "",
    },
    formData: {
      type: Object, //接收的数据以object的形式接收
      default: "",
    },
    layerid: {
      type: String,
      default: "",
    },
  },

  methods: {
   
    //操作按钮返回
    handleTableClick(val, val2, index) {},
    selectionChange(val) {
      this.selectData = val;
      console.log(this.selectData, "val");
    },
    editRow() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: [this.columnData],
          },
        },
        area: ["900px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650),
      });
    },
    // 获取表格配置数据
    hanleLayoutData() {
      const tableConfig = findConfig("986");
      this.columnData = tableConfig;
      console.log(tableConfig, "tableConfig");
      const tableConfigCopy = JSON.parse(JSON.stringify(tableConfig));
      this.tableConfiguration = tableConfigCopy.layoutDetailsDtos;
      this.tableDatas();
    },
    // handleSizeChange(val) {
    //   this.query.size=val
    //   this.tableDatas()
    // },
    // handleCurrentChange(val) {
    //   this.query.current=val
    //   this.tableDatas()
    // },
    // 导入
    gettoLead(item) {
      const form = new FormData();
      form.append("file", item.file);
      getjs
        .toLead(form)
        .then((res) => {
          this.tableDatas(); //导入成功刷新列表
        })
        .catch(() => {});
    },
    //导出
    getderive() {
      download("/erp/machine_upkeep/download", this.query)
        .then((result) => {
          downloadFile(result, "数据", "xlsx");
        })
        .catch(() => {});
    },
    //tab切换
    handleClick() {
      this.query.type = this.activeName;
      this.tableDatas();
    },
    // // 表格列
    // tableColumns() {
    //   crudmr.tableColumn().then((res) => {
    //     if (res.success) {
    //       this.tableColumn = res.data.content;
    //     }
    //   });
    // },
    //表格数据
    tableDatas(val) {
      if (val) {
        this.query = val;
      }
      this.query.machineId = this.formData.id;
      const url = "/erp/machine_upkeep/queryAll";
      initData(url, this.query).then((res) => {
        if (res.success) {
          this.tableData = res.data;
          this.sum = res.data.content.length;
          res.data.content.forEach((res, index) => {
            res.short = index + 1;
          });
        }
      });
    },
    //删除
    drop(row) {
      getjs
        .drop(row.id)
        .then((res) => {
          this.tableDatas(); //导入成功刷新列表
        })
        .catch(() => {});
    },
    // 修改
    edit(row) {
      delete row.gmtCreate;
      delete row.index;
      this.form = row;
      this.openlist = "修改";
      this.dialogVisible = true;
    },
    // 添加
    add() {
      this.$layer.iframe({
        content: {
          content: AddForm,
          parent: this,
          data: {
            formData:this.formData,
            machineId: this.formData.id,
            form: this.form,
            activeName:this.activeName
          },
        },
        area: ["900px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650),
        end: () => {
          this.hanleLayoutData();
        },
      });
    },
    //取消
    cancel() {
      this.form = {};
      this.$refs["form"].resetFields();
      this.dialogVisible = false;
    },
    //确定
    sureDisable() {
      let param = this.form;
      getjs
        .add(param)
        .then((res) => {
          if (res.success) {
            this.form = {};
            this.tableDatas(); //导入成功刷新列表
            this.dialogVisible = false;
          }
        })
        .catch(() => {});
    },
  },
  destroyed() {
    bus.$off("refresh");
  },
  created() {
    bus.$on("refresh", this.hanleLayoutData);
    this.hanleLayoutData();
  },
  mounted() {
    // this.tableColumns();
    getSelectData(this.configuration);
    this.tableDatas();
  },
};
</script>


<style lang="scss" scoped>
// .app-container{
//   background-color: #eeeeee;
// }
.btbox {
  height: 40px;
  line-height: 40px;
}

.documents-title {
  text-align: center;
  font-size: 24px;
  padding-bottom: 20px;
  font-weight: bold;
}
.app-container ::v-deep .el-divider--horizontal {
  margin: 10px 0;
}
.thiscenter {
  display: flex;
  justify-content: flex-start;
  // align-items: flex-end;
  margin-left: 10px;
}
</style>