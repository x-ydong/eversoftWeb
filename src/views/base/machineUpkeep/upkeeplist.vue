<template>
  <div style="width: 100%">
    <div class="thiscenter" style="padding: 20px 0px 0px 10px">
      <!-- <el-button @click="add" type="primary"> 添加 </el-button>
       -->
      <el-button @click="save" type="success">保存</el-button>
      <el-button @click="check" type="danger" v-if="checkState">审核</el-button>
      <el-button @click="Recheck" type="danger" v-else>反审核</el-button>
      <el-button @click="getderive" type="warning">导 出</el-button>
      <el-button @click="editRow" style="margin-left: 10px" type="primary"
        >编辑列</el-button
      >
    </div>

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
    <div style="padding: 0px 20px 20px 20px" id="table">
      <AdvancedForm
        :configuration="tableConfiguration"
        :table-data="tableData"
        @queryTableData="tableDatas"
        @selection_change="selectionChange"
        @handleTableClick="handleTableClick"
        @row_change="hadleCheckbox"
        @cell_click="handelDialog"
        :statusShowBtn="true"
        :loading="loading"
        :hidePage="true"
      >
        <!-- <template slot="selection">
          <el-table-column type="selection" width="55" />
        </template> -->
      </AdvancedForm>
      <div class="print">
        <template-print
          :moduleName="'UPKEEP'"
          :printTemplate="printTemplate"
        ></template-print>
      </div>
    </div>
  </div>
</template>

<script>
import * as getjs from "@/api/base/upkeep";
import bus from "@/utils/bus";

// import crudmr from "@/api/base/machineR";
import { initData, download } from "@/api/data";
import { downloadFile } from "@/utils/index";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import { iframeLocation, defaultWindowSize } from "@/utils/index.js";
import AddForm from "./upkeepForm";
import ChoosePeople from "@/components/ChoosePeople";
import TemplatePrint from "@/components/TemplatePrint";

import AdvancedForm from "@/components/AdvancedForm";
import ColumnConfig from "@/components/ColumnConfig";
import crudmr from "@/api/base/machineUpKeep";

export default {
  components: {
    AdvancedForm,
    TemplatePrint,
  },
  data() {
    return {
      printTemplate: {
        main: [],
        details: [],
      },
      loading: true,
      checkState: true,
      selectData: [],
      query: {
        // blurry: "",
        // gmtCreate: "",
        // sort: ["id,desc"],
        current: 1,
        size: 10,
      },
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
    //打印模板编辑

    print() {
      let printmain = JSON.parse(JSON.stringify(this.formData));
      delete printmain.upkeepDetailsDtoList;
      let printdetails = JSON.parse(
        JSON.stringify(this.tableData.content || "")
      );
      this.printTemplate.main.push(printmain);
      this.printTemplate.details = printdetails;
    },
    //审核
    async check() {
      if (this.tableData.content.length === 0) {
        return;
      }
      for (let item of this.tableData.content) {
        if (!item.confirm) {
          this.$message({
            message: "存在未确认完成的值",
            type: "warning",
          });
          return;
        }
      }
       let checkData = {
        id: this.formData.id,
        machineId: this.formData.machineId,
        machineName: this.formData.machineName,
        type: this.formData.type,
        upkeepDetailsDtoList: this.tableData.content,
      };
      let reviewPeople = this.$store.state.user.user.username;
      checkData["reviewPeople"] = reviewPeople;
      let res = await getjs.check(checkData);
      if (res.success) {
        this.$message({
          message: "审核成功！",
          type: "success",
        });
        this.tableConfiguration.forEach((v) => {
          v.readonly = true;
        });
        this.checkState = false;
      }
    },
    //保存操作
    async save() {
      for (let item of this.tableData.content) {
        if (!item.confirm) {
          this.$message({
            message: "存在未确认完成的值",
            type: "warning",
          });
          return;
        }
      }
      let obj = {
        id: this.formData.id,
        machineId: this.formData.machineId,
        machineName: this.formData.machineName,
        type: this.formData.type,
        upkeepDetailsDtoList: this.tableData.content,
      };
      let res = await crudmr.save(obj);
      if (res.success) {
        this.$message({
          message: "保存成功！",
          type: "success",
        });
      }
    },
    //保养人选择
    handelDialog(row) {
      this.getReceivePerpole(row);
    },
    getReceivePerpole(row) {
      console.log(row, "获取保养人");
      let id = row.id;
      if (!row.confirm) {
        this.$layer.iframe({
          content: {
            content: ChoosePeople,
            parent: this,
            data: {
              fieldName: id,
              multiple: true,
              methodName: "shebeiweihu",
            },
          },
          area: ["700px", "650px"],
          title: "选择员工",
          shade: true,
          shadeClose: false,
          offset: iframeLocation(700, 650),
          maxmin: false, // 开启最大化最小化
          resize: true, // 允许拉伸
        });
        bus.$on("shebeiweihu", (v) => {
          row.upkeepPeople = v.data.map((item) => item.name).join(" ");
          bus.$off("shebeiweihu");
        });
      }
    },
    //确认完成按钮
    async hadleCheckbox(row, name, index) {
      if (name == "upkeepDate" || name == "upkeepPeople"  || name == "confirm") {
        if (!row.upkeepDate || !row.upkeepPeople) {
          this.$message({
            message: "未选择保养时间或保养人",
            type: "warning",
          });
          row.confirm = false;
          return;
        }
      }
    },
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
        title: "编辑列",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650),
      });
    },
    // 获取表格配置数据
    hanleLayoutData() {
      const tableConfig = findConfig("989");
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
    //反审
    async Recheck() {
      console.log(this.formData,"formData.asd")
      let id = this.formData.id;
      let res = await getjs.recheck(id);
      if (res.success) {
         this.$message({
            message: "反审核成功！",
            type: "success",
          });
        this.tableConfiguration.forEach((v) => {
          v.readonly = false;
        });
        this.checkState = true;
      }
    },
    //导出
    getderive() {
        let pid = {
          pid:this.formData.upkeepDetailsDtoList[0].pid
        }
      download("/erp/upkeepDetails/download", pid)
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

    async tableDatas(val) {
      // if (val) {
      //   this.query = val;

      //成功回调函数停止加载
      console.log(this.formData, "this.formData");
      let dataArr = await crudmr.queryById(this.formData.id);
      if (dataArr.success) {
        // dataArr.data.content.upkeepDetailsDtoList.forEach((v) => {
        //   v["readonly"] = false;
        // });
        this.$set(
          this.tableData,
          "content",
          dataArr.data.content.upkeepDetailsDtoList
        );

        this.loading = false;
      }

      // this.tableData.content =  this.formData.upkeepDetailsDtoList
      // console.log(this.formData.upkeepDetailsDtoList,'this.formData.upkeepDetailsDtoList')
      // console.log( this.tableData,"resdata")
      // console.log(this.query.machineId,'表格machineId')
      // initData(url, this.query).then((res) => {
      //   if (res.success) {
      //     this.tableData = res.data;
      //     this.sum = res.data.content.length;
      //     res.data.content.forEach((res, index) => {
      //       res.short = index + 1;
      //     });
      //   }
      // });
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
            machineId: this.formData.id,
            form: this.form,
            formData1: this.formData,
          },
        },
        area: ["900px", "650px"],
        title: "添加",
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
    // this.tableDatas();
  },
  mounted() {
   
    if(this.formData.state =="审核"){
        this.checkState =  false
        this.tableConfiguration.forEach((v) => {
          v.readonly = true;
        });
    }
    //打印模板编辑
    this.print();
    this.query.type = this.formData.type;
    // this.tableColumns();
    getSelectData(this.configuration);
  },
};
</script>


<style lang="scss" scoped>
// .app-container{
//   background-color: #eeeeee;
// }
// >>> .el-table__body{
//   height: 500px;
// }
// >>> .el-table__body-wrapper {
//   height: 519px;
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
.print > #app {
  text-align: left;
}
</style>