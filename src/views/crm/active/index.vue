  <!-- 活动 -->
<template>
  <div class="body">
    <div class="box">
      <el-form ref="form" inline :model="page" label-width="80px">
        <el-form-item>
          <el-date-picker
            size="mini"
            v-model="page.activityTime"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd HH:mm:ss"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-select
            size="mini"
            clearable
            placeholder="状态"
            v-model="page['states']"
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
        <el-form-item>
          <el-input
            v-model="page.blurry"
            size="mini"
            placeholder="综合搜索"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button
            size="mini"
            @click="searchs"
            type="success"
            icon="el-icon-search"
            >搜索</el-button
          >
        </el-form-item>
      </el-form>
    </div>
    <div class="buttons">
      <div>
        <el-button @click="add" type="primary" size="mini" icon="el-icon-plus"
          >新增</el-button
        >
        <!-- <el-button size="mini" type="warning" icon="el-icon-refresh-right"
          >重置</el-button
        > -->
      </div>
      <div>
        <columnEditor class="editRow" :table-column="tableConfiguration" />
      </div>
    </div>
    <div>
      <el-table :data="tableData" style="width: 100%">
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
        <el-table-column fixed="right" label="操作" width="280">
          <template slot-scope="scope">
            <el-button icon="el-icon-view" size="mini" type="primary" @click="detail(scope.row)">
              详情
            </el-button>
            <el-button icon="el-icon-circle-check"
              :disabled="scope.row.state == '完成' || scope.row.state == '终止'"
              size="mini"
              type="warning"
              @click="finish(scope.row)"
            >
              完成
            </el-button>
            <el-button icon="el-icon-delete"
              :disabled="scope.row.state == '终止' || scope.row.state == '完成'"
              size="mini"
              type="danger"
              @click="over(scope.row)"
            >
              终止
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        style="margin-top: 15px"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="page.current"
        :page-sizes="[5, 10, 15, 20]"
        :page-size="page.size"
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
        <Form @handleAddTrue="addsuccess"></Form>
      </el-dialog>
    </template>
    <el-dialog title="完成情况" :visible.sync="dialogFinish" width="30%">
      <el-form
        style="padding: 20px 30px 20px 30px"
        ref="form"
        :model="finishs"
        label-width="80px"
      >
        <el-form-item label="实际成本:">
          <el-input v-model="finishs.actualCost"></el-input>
        </el-form-item>
        <el-form-item label="实际收入:">
          <el-input v-model="finishs.actualIncome"></el-input>
        </el-form-item>
        <!-- <el-form-item label="线索:">
          <el-input v-model="finishs.actualIncome"></el-input>
        </el-form-item>
        <el-form-item label="商机:">
          <el-input v-model="finishs.actualIncome"></el-input>
        </el-form-item>
        <el-form-item label="成交:">
          <el-input v-model="finishs.actualIncome"></el-input>
        </el-form-item> -->
        <div style="text-align: right">
          <el-button type="primary" @click="finishEnd">完成</el-button>
        </div>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import bus from "@/utils/bus";
import {
  getconfig,
  getdata,
  getid,
  over,
  finish,
  save,
} from "@/api/crm/activity";
import Detail from "./module/details";
import Form from "./module/form";
import columnEditor from "@/components/ColumnEditor";
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'

export default {
  name: "Active",
  components: {
    Detail,
    Form,
    columnEditor,
  },
  data() {
    return {
      finishs: {
        actualIncome: "",
        actualCost: "",
        id: "",
      },
      dialogFinish: false,
      states: [
        {
          value: "FINISHED",
          label: "完成",
        },
        {
          value: "SAVED",
          label: "保存",
        },
        {
          value: "OVER",
          label: "作废",
        },
      ],
      dialogVisible: false,
      dialogVisibleAdd: false,

      select: "活动名称",
      total: null,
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
    };
  },
  methods: {
    add() {
    this.$layer.iframe({
        content: {
          content: Form, //组件
          parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
          data: {},
        },
        area:defaultWindowSize(),
        title: '添加',
        shade: true,
        shadeClose: false,
        scrollbar: true,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显
        cancel: () => {
          this.getdatas()
        },
        end:()=>{
          this.getdatas()

        }
      });
      //  this.dialogVisibleAdd   =  true
    },
    //点击搜索
    async searchs() {
      let res = await getdata(this.page);
      if (res.success) {
        this.filters(res.data.content);
        this.total = res.data.totalElements;
        // this.page.current = resdata.data.totalPages;
      }
    },
    addsuccess(v) {
      this.dialogVisibleAdd = false;
      this.getdatas();
    },
    handleSizeChange(val) {
      this.page.size = val;
      this.getdatas();
    },
    handleCurrentChange(val) {
      this.page.current = val;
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
      let resdata = await getdata(this.page);
      if (resdata.success) {
        this.filters(resdata.data.content);
        this.total = resdata.data.totalElements;
        // this.page.current = resdata.data.totalPages;
      }
    },
    deleteRow() {},
    //表格布局
    async init() {
      let resconfig = await getconfig();
      if (resconfig.success) {
        this.tableConfiguration = resconfig.data.content;
      }
    },
    async detail(row) {
      let res = await getid(row.id);
      if (res.success) {
        // this.formData = res.data.content;
        
         this.$layer.iframe({
        content: {
          content: Detail, //组件
          parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
          data: {
            formData :res.data.content
          },
        },
        area:defaultWindowSize(),
        title: '详情',
        shade: true,
        shadeClose: false,
        scrollbar: true,
        offset: iframeLocation(),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显
        cancel: () => {
          this.getdatas()
        }
      });
        // this.dialogVisible = true;
      }
    },
    async over(row) {
      let res = await over(row);
      if (res.success) {
        this.$message({
          message: "已终止",
          type: "success",
        });
        this.getdatas();
      }
    },
    async finish(row) {
      let res = await getid(row.id);
      if (res.success) {
        this.finishs = res.data.content;
      }
      this.dialogFinish = true;
    },
    async finishEnd() {
      let res = await finish(this.finishs);
      if (res.success) {
        this.$message.success("已完成");
        this.dialogFinish = false;
      }
    },
  },
   destroyed() {
    bus.$off("refresh");
  },
  created() {
    this.init();
    this.getdatas();
  },
};
</script>

<style lang='scss'  scoped>
.search {
  display: flex;
}

.buttons {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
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
</style>

