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
          <el-form-item label="区域">
            <el-select
              clearable
              size="mini"
              v-model="form.regionId"
              placeholder="请选择"
            >
              <el-option
                v-for="item in regions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item v-if="salsmanShow" label="业务员">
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
          <el-form-item label="日期">
            <el-date-picker
              size="mini"
              v-model="times"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="yyyy-MM-dd"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item label="开票状态">
            <el-select
              clearable
              size="mini"
              v-model="form.receiptState"
              placeholder="请选择"
            >
              <el-option
                v-for="item in receiptStates"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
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
          >新建订单</el-button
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
        <!-- <el-table-column type="selection" width="50" /> -->
        <el-table-column type="index" width="50" label="序号">
        </el-table-column>
        <template v-for="(item, index) in tableConfiguration">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            :width="item.width"
            align="center"
            :show-overflow-tooltip="item.field !== 'enabled'"
          >
            <template slot-scope="scope">
              <span v-if="item.field === 'state'">
                {{ scope.row.state | filterState(scope.row.state) }}
              </span>
              <span v-else>{{ scope.row[scope.column.property] }}</span>
            </template>
          </el-table-column>
        </template>
        <el-table-column
          fixed="right"
          label="操作"
          :width="adminWidth ? '300' : '390'"
        >
          <template slot-scope="scope">
            <el-button
              icon="el-icon-edit"
              :disabled="scope.row.state == 'DELETED'"
              @click="edit(scope.row)"
              size="mini"
              type="primary"
              >编辑</el-button
            >
            <el-button
              :disabled="
                scope.row.state == 'DELETED' ||
                scope.row.orderAmount == 0 ||
                scope.row.state == 'SAVED' ||
                scope.row.receiptState == '已开票'
              "
              @click="bill(scope.row.id)"
              type="success"
              size="mini"
              >申请开票</el-button
            >

            <!-- <el-button
              :disabled="
                scope.row.state == 'DELETED' ||
                scope.row.receiptState == '未开票' ||
                scope.row.paymentAmount != 0
              "
              size="mini"
              type="primary"
              @click="back(scope.row)"
            >
              回款
            </el-button> -->
            <el-button
              icon="el-icon-delete"
              :disabled="scope.row.state == 'DELETED'"
              size="mini"
              type="danger"
              @click="del(scope.row.id)"
            >
              作废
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
    <!-- <template v-if="dialogVisible">
      <el-dialog title="详情" :visible.sync="dialogVisible" width="60%">
        <Detail :formData="formData"></Detail>
      </el-dialog>
    </template> -->
    <template v-if="dialogVisibleAdd">
      <el-dialog
        :title="showTitle ? '新增' : '编辑'"
        :visible.sync="dialogVisibleAdd"
        width="60%"
      >
        <Form
          @handleAddTrue="addsuccess"
          :backdata="backdata"
          :activeName="activeName"
          :formData="formData"
        ></Form>
      </el-dialog>
    </template>

    <template v-if="dialogName">
      <el-dialog title="选择分配人" :visible.sync="dialogName" width="30%">
        <el-select size="mini" v-model="obj.userId" placeholder="请选择">
          <el-option
            v-for="item in salesmans"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
        <span slot="footer" class="dialog-footer">
          <el-button type="primary" @click="distribute">确 定</el-button>
        </span>
      </el-dialog>
    </template>
  </div>
</template>

<script>
import {
  getconfig,
  query,
  salesman,
  region,
  invalid,
  applyReceipt,
} from "@/api/crm/order";
import Form from "./module/form";
import Integration from "./module/Integration";
import columnEditor from "@/components/ColumnEditor";
import UploadFile from "./module/uploadFile";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";

export default {
  name: "Active",
  components: {
    // Detail,
    Form,
    columnEditor,
    UploadFile,
  },
  filters: {
    filterState(val) {
      let state = null;
      switch (val) {
        case "SAVED":
          state = "保存";
          break;
        case "SUBMITTED":
          state = "提交";
          break;
        case "REVIEWED":
          state = "审核";
          break;
        case "FINISHED":
          state = "完成";
          break;
        case "DELETED":
          state = "作废";
          break;
        case "OVER":
          state = "结束";
          break;
        case "APPROVED":
          state = "审批";
          break;
      }
      return state;
    },
  },
  data() {
    return {
      loading: true,
      adminWidth: true,
      showTitle: true,
      salsmanShow: true,
      resourceId: "",
      receiptStates: [
        {
          value: "已开票",
          label: "已开票",
        },
        {
          value: "未开票",
          label: "未开票",
        },
      ],
      salesmanId: "",
      backdata: {},
      activeName: "order",
      regions: [],
      salesmans: [],
      states: [
        {
          label: "保存",
          value: "SAVED",
        },
        {
          label: "审核",
          value: "REVIEWED",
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
        // region: "",
        // salesmanId: "",
        // states: "",
        // gmtCreate: [],
        size: 10,
        current: 1,
      },
      dialogName: false,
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
        salesmanId: "",
      },
      value: "",
      tableData: [],
      configuration: [],
      configurationArr: [],
      tableConfiguration: [],
      buttonData: [],
      formData: {},
      salesmans: [],
    };
  },
  methods: {
    edit(row) {
      this.activeName = "order";
      this.formData = row;
      this.showTitle = false;
      this.$layer.iframe({
        content: {
          content: Integration, //组件 Form
          parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
          data: {
            activeTypeName: this.activeName,
            formData: this.formData,
            resourceId: row.id,
          },
        },
        area: defaultWindowSize(),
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
    },
    async bill(id) {
      let res = await applyReceipt(id);
      if (res.success) {
        this.$message.success("已申请");
        this.getdatas();
      }
    },
    hadleSalesman() {
      this.form.salesmanId = this.salesmanId;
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
        area: defaultWindowSize(),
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
    },
    dialogshow(id) {
      this.obj.chanceId = id;
      this.dialogName = true;
    },
    //删除
    async del(id) {
      let res = await invalid(id);
      if (res.success) {
        this.$message.success("作废成功");
        this.getdatas();
      }
    },
    //回款
    async back(data) {
      this.backdata = {
        customerId: data.customerId,
        leaderId: data.salesmanId,
        customerName: data.customerName,
        orderId: data.id,
      };
      this.activeName = "orderback";
      this.dialogVisibleAdd = true;
    },

    //表格多选
    handleSelectionChange(val) {
      this.ids = val;
    },
    //点击搜索
    search() {
      if (this.times != "") {
        this.form.gmtCreate = [];
        this.times.forEach((v) => {
          this.form.gmtCreate.push(v);
        });
      }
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
    async getdatas() {
      if (this.allotShow) {
        if (this.form.salesmanId == "") {
          delete this.form.salesmanId;
        }
      }
      let form = {
        regionId: this.form.regionId || null,
        salesmanId: this.form.salesmanId || null,
        states: this.form.states || null,
        gmtCreate: this.form.gmtCreate || null,
        receiptState: this.form.receiptState || null,
        size: this.form.size,
        current: this.form.current,
      };
      let resdata = await query(form);
      if (resdata.success) {
        this.tableData = resdata.data.content;
        this.total = resdata.data.totalElements;
      }
      this.loading = false;
    },
    handleName() {
      this.form.salesmanId = this.salesmanId;
      this.getdatas();
    },
    deleteRow() {},
    //表格布局
    async init() {
      const userid = this.$store.state.user.user.id;
      let resconfig = await getconfig();
      let regions = await region();
      let salesmans = await salesman();

      // let states = await state();
      // this.states = states.data.content;
      for (let item of salesmans.data.content) {
        if (item.key == userid) {
          this.salsmanShow = false;
          this.form["salesmanId"] = userid;
          console.log(this.form);
          break;
        }
      }
      this.salesmans = salesmans.data.content;
      this.regions = regions.data.content;
      this.tableConfiguration = resconfig.data.content;
      this.getdatas();
    },

    // async detail(row) {
    //   if (this.activeName == "chance") {
    //     let res = await inquireid(row.id);
    //     if (res.success) {
    //       this.formData = res.data.content;
    //       this.dialogVisible = true;
    //     }
    //   } else {
    //     let res = await inquireid(row.id);
    //     if (res.success) {
    //       this.formData = res.data.content;
    //       this.dialogVisible = true;
    //     }
    //   }
    // },
  },
  created() {
    this.init();

    if (sessionStorage.getItem("isAdmin") == "true") {
      this.adminWidth = true;
    } else {
      let flag = sessionStorage.getItem("permission").indexOf("crmOrder:check");
      if (flag == -1) {
        this.adminWidth = false;
      } else {
        this.adminWidth = true;
      }
    }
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
</style>
