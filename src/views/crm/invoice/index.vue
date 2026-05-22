<!-- 活动 -->
<template>
  <div class="body">
    <div class="box">
      <!-- <div>
        <span>场景:</span>
        <el-select size="mini" v-model="value" placeholder="待我跟进的">
          <el-option
            v-for="item in salesmans"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </div> -->
      <div>
        <el-form :inline="true" :model="form" class="demo-form-inline">
          <!-- <el-form-item label="区域">
            <el-select size="mini" v-model="form.region" placeholder="请选择">
              <el-option
                v-for="item in regions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item> -->
          <el-form-item v-if="salemsShow" label="业务员">
            <el-select
              clearable
              size="mini"
              v-model="salesmanId"
              placeholder="请选择"
              @change="hadleSalesman"
            >
              <el-option
                v-for="item in salesmans"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select
              clearable
              size="mini"
              v-model="form.states"
              placeholder="请选择"
            >
              <el-option
                v-for="item in states"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="开票日期">
            <el-date-picker
              size="mini"
              v-model="times"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="yyyy-MM-dd HH:mm:ss"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item>
            <el-button
              size="mini"
              @click="search"
              type="success"
              icon="el-icon-search"
              >搜索</el-button
            >
          </el-form-item>
        </el-form>
      </div>
    </div>
    <div class="buttons">
      <div>
        <el-button @click="add" type="primary" size="mini" icon="el-icon-plus"
          >新建</el-button
        >
      </div>

      <div>
        <columnEditor class="editRow" :table-column="tableConfiguration" />
      </div>
    </div>
    <div>
      <el-table
        v-loading="loading"
        @selection-change="handleSelectionChange"
        :data="tableData"
        style="width: 100%"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column type="index" width="50" label="序号">
        </el-table-column>
        <template v-for="item in tableConfiguration">
          <el-table-column
            v-if="item.display"
            :key="item.id"
            :prop="item.field"
            :label="item.title"
            :width="item.width"
            align="center"
            :show-overflow-tooltip="item.field !== 'enabled'"
          >
            <template slot-scope="scope">
              <span>{{ scope.row[scope.column.property] }}</span>
            </template>
          </el-table-column>
        </template>
        <el-table-column fixed="right" label="操作" width="200">
          <template slot-scope="scope">
            <el-button
              icon="el-icon-edit"
              :disabled="scope.row.state == '完成'"
              size="mini"
              type="primary"
              @click="edit(scope.row)"
            >
              编辑
            </el-button>
            <el-button icon="el-icon-circle-check"
              :disabled="scope.row.state == '完成'"
              size="mini"
              type="warning"
              @click="finish(scope.row)"
            >
              完成
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        style="margin-top: 15px"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="form.current"
        :page-sizes="[5, 10, 15, 20]"
        :page-size="form.size"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      >
      </el-pagination>
    </div>
    <template v-if="dialogVisible">
      <el-dialog title="详情" :visible.sync="dialogVisible" width="60%">
        <Detail :formData="formData"></Detail>
      </el-dialog>
    </template>
    <template v-if="dialogVisibleAdd">
      <el-dialog title="新增" :visible.sync="dialogVisibleAdd" width="60%">
        <Form
          @handleAddTrue="addsuccess"
          :backdata="backdata"
          :activeName="activeName"
          :formData="formData"
        ></Form>
      </el-dialog>
    </template>
    <template v-if="dialogInfo">
      <el-dialog title="发票信息" :visible.sync="dialogInfo" width="30%">
        <el-form style="padding: 30px" label-width="80px" :model="finishForm">
          <el-form-item label="发票号">
            <el-input v-model="finishForm.code"></el-input>
          </el-form-item>
          <el-form-item label="开票日期">
            <el-date-picker
              style="width: 100%"
              v-model="finishForm.date"
              type="datetime"
              placeholder="选择日期"
              value-format="yyyy-MM-dd HH:mm:ss"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item label="开票人">
            <el-select
              filterable
              v-model="finishForm.drawer"
              placeholder="请选择"
            >
              <el-option
                v-for="item in users"
                :key="item.value"
                :label="item.label"
                :value="item.label"
              >
              </el-option>
            </el-select>
            <!-- <el-input v-model="finishForm.drawer"></el-input> -->
          </el-form-item>
          <el-form-item style="text-align: right">
            <el-button type="primary" @click="handleFinish">完成</el-button>
          </el-form-item>
        </el-form>
      </el-dialog>
    </template>
  </div>
</template>

<script>
import {
  getconfig,
  query,
  inquireid,
  salesman,
  region,
  invalid,
  finish,
  getid,
  getuser,
} from "@/api/crm/invoice";
import Detail from "./module/details";
import Form from "./module/form";
import Integration from "./module/Integration";

import columnEditor from "@/components/ColumnEditor";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
export default {
  name: "Active",
  components: {
    Detail,
    Form,
    columnEditor,
  },
  data() {
    return {
      loading: true,
      salemsShow: true,
      finishForm: {},
      salesmanId: "",
      backdata: {},
      activeName: "",
      regions: [],
      salesmans: [],
      states: [
        {
          label: "保存",
          value: "SAVED",
        },
        {
          label: "审核",
          value: "REVIEWD",
        },
        {
          label: "完成",
          value: "FINISHED",
        },
        {
          label: "作废",
          value: "DELETED",
        },
      ],
      form: {
        date: [],
        size: 10,
        current: 1,
      },
      dialogInfo: false,
      obj: {
        chanceId: "",
        userId: "",
      },
      times: "",
      // 转化id
      dialogVisible: false,
      dialogVisibleAdd: false,
      dialogCluePool: false,
      searchName: "",
      select: "活动名称",
      total: null,
      salesmanId: "",
      page: {
        size: 10,
        current: 1,
      },
      value: "",
      tableData: [],
      configuration: [],
      configurationArr: [],
      tableConfiguration: [],
      buttonData: [],
      formData: {},
      salesmans: [],
      users: [],
    };
  },
  methods: {
    async edit(row) {
      let res = await getid(row.id);
      if (res.success) {
        // this.formData  = res.data.content
        this.$layer.iframe({
          content: {
            content: Integration, //组件Form
            parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
            data: {
              ordeId: row.orderId,
              formData: res.data.content,
            },
          },
          area: ["1000px", "550px"],
          title: "详情",
          shade: true,
          shadeClose: false,
          scrollbar: true,
          offset: iframeLocation(),
          maxmin: true, // 开启最大化最小化
          minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显
          cancel: () => {
            this.getdatas();
          },
        });
        //  this.dialogVisibleAdd = true;
      }
    },
    async handleFinish() {
      this.finishForm.modifiedPeopleId = this.$store.state.user.user.id;
      if (this.finishForm.drawer == "") {
        this.$message.error("填写开票人");
        return;
      }
      let res = await finish(this.finishForm);
      if (res.success) {
        this.$message.success("已完成");
        this.dialogInfo = false;
        this.getdatas();
      }
    },
    async finish(row) {
      let res = await getid(row.id);
      if (res.success) {
        this.finishForm = res.data.content;
      }
      console.log(this.finishForm);
      this.dialogInfo = true;
    },
    hadleSalesman() {
      this.form.leaderId = this.salesmanId;
    },
    add() {
      this.activeName = "order";
      this.formData = {};
      this.$layer.iframe({
        content: {
          content: Form, //组件
          parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
          data: {
            activeName: this.activeName,
            formData: this.formData,
          },
        },
        area: ["1000px", "550px"],
        title: "添加",
        shade: true,
        shadeClose: false,
        scrollbar: true,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显
        cancel: () => {
          this.getdatas();
        },
      });
      // this.dialogVisibleAdd = true;
    },

    dialogshow(id) {
      this.obj.chanceId = id;
      this.dialogInfo = true;
    },
    //删除
    async del(id) {
      let res = await invalid(id);
      if (res.success) {
        this.$message.success("作废成功");
        this.getdatas();
      }
    },
    //表格多选
    handleSelectionChange(val) {
      this.ids = val;
    },
    //点击搜索
    search() {
      this.form.date = [];
      this.form.date.push(this.times);
      this.getdatas();
    },
    addsuccess(v) {
      this.dialogVisibleAdd = false;
      this.getdatas();
    },
    handleSizeChange(val) {
      this.form.size = val;
      this.getdatas();
    },
    handleCurrentChange(val) {
      this.form.current = val;
      this.getdatas();
    },
    filters(data) {
      let datas = data;
      datas.forEach((element) => {
        switch (element.state) {
          case "FINISHED":
            element.state = "完成";
            break;
          case "SAVED":
            element.state = "保存";
            break;
          case "OVER":
            element.state = "终止";
            break;
        }
      });

      this.tableData = datas;
    },
    async getdatas() {
      if (this.salemsShow) {
        if (this.form.leaderId == "") {
          delete this.form.leaderId;
        }
      } else {
        this.form.leaderId = this.$store.state.user.user.id;
      }
      let resdata = await query(this.form);
      if (resdata.success) {
        this.filters(resdata.data.content);
        this.total = resdata.data.totalElements;
      }
      this.loading = false;
    },

    //表格布局
    async init() {
      const userid = this.$store.state.user.user.id;
      let users = await getuser();
      let resconfig = await getconfig();
      let regions = await region();
      let salesmans = await salesman();

      this.users = users.data.content;
      this.salesmans = salesmans.data.content;
      this.regions = regions.data.content;
      this.tableConfiguration = resconfig.data.content;
      for (let item of salesmans.data.content) {
        if (item.key == userid) {
          this.salemsShow = false;
          this.form.leaderId = userid;
          break;
        }
      }
      this.getdatas();
    },

    async detail(row) {
      if (this.activeName == "chance") {
        let res = await inquireid(row.id);
        if (res.success) {
          this.formData = res.data.content;
          this.dialogVisible = true;
        }
      } else {
        let res = await inquireid(row.id);
        if (res.success) {
          this.formData = res.data.content;
          this.dialogVisible = true;
        }
      }
    },
  },
  created() {
    if (this.form.leaderId == "") {
      this.form["leaderId"] = leaderId = this.$store.state.user.user.id;
    }
    this.init();
  },
};
</script>

<style lang="scss" scoped>
.box {
  display: flex;
  align-items: center;
  > div {
    padding-right: 20px;
  }
}
.buttons {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
  margin-bottom: 20px;
}
.body {
  padding: 20px;
}
.input-with-select .el-select {
  width: 100px;
}
>>> .el-dialog__body {
  padding: 20px 10px;
}
>>> .editRow .el-button {
  top: 0px !important;
}
.el-select {
  width: 100%;
}
.el-dialog {
  box-sizing: border-box;
}
</style>
