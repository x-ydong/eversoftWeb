<template>
  <div class="body">
    <div style="padding-bottom: 20px">
      <el-tabs v-model="activeName" type="card">
        <el-tab-pane label="商机" name="chance">
          <div class="box" v-if="activeName == 'chance'">
            <el-form inline :model="page">
              <el-form-item label="业务员" v-if="allotShow">
                <el-select
                  clearable
                  size="mini"
                  v-model="page.salesmanId"
                  placeholder="请选择"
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

              <el-form-item label="客户">
                <el-select
                  clearable
                  filterable
                  size="mini"
                  v-model="page.blurry"
                  placeholder="请选择"
                >
                  <el-option
                    v-for="item in customers"
                    :key="item.value"
                    :label="item.label"
                    :value="item.label"
                  >
                  </el-option>
                </el-select>
              </el-form-item>

              <el-button
                size="mini"
                @click="search"
                type="success"
                icon="el-icon-search
"
                >搜索</el-button
              >
            </el-form>
          </div>
          <div class="buttons">
            <div v-if="activeName == 'chance'">
              <el-button
                @click="add"
                type="primary"
                size="mini"
                icon="el-icon-plus"
                >新建</el-button
              >
              <el-button
                size="mini"
                type="warning"
                icon="el-icon-check
"
                @click="change"
                >转订单</el-button
              >
              <el-button
                size="mini"
                @click="back"
                type="info"
                icon="el-icon-refresh-left
"
                >退回</el-button
              >
            </div>

            <div>
              <columnEditor
                class="editRow"
                :table-column="tableConfiguration"
              />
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
                    <span>{{ scope.row[scope.column.property] }}</span>
                  </template>
                </el-table-column>
              </template>
              <el-table-column
                fixed="right"
                label="操作"
                v-if="activeName == 'chance'"
                width="120"
              >
                <template slot-scope="scope">
                  <el-button
                    icon="el-icon-view"
                    size="mini"
                    type="primary"
                    @click="detail(scope.row)"
                  >
                    详情
                  </el-button>
                  <!-- <el-button
                    size="mini"
                    type="primary"
                    @click="Follow(scope.row)"
                  >
                    跟进
                  </el-button>
                  <el-button
                    size="mini"
                    type="primary"
                    @click="Case(scope.row)"
                  >
                    商机案情报告书
                  </el-button> -->
                  <!-- <el-button
                    size="mini"
                    type="warning"
                    @click="detail(scope.row)"
                  >
                    跟进记录
                  </el-button> -->
                  <!-- <el-button size="mini" type="danger" @click="del(scope.row.id)">
              删除
            </el-button> -->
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
        </el-tab-pane>
        <el-tab-pane label="公海" name="chancepool">
          <div class="box">
            <el-form :inline="true" :model="page">
              <el-form-item label="综合搜索">
                <el-input size="mini" v-model="page.blurry"></el-input>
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
          <div class="buttons">
            <!-- <div v-if="activeName == 'chance'">
              <el-button
                @click="add"
                type="primary"
                size="mini"
                icon="el-icon-plus"
                >新建</el-button
              >
              <el-button
                size="mini"
                type="warning"
                icon="el-icon-check
"
                @click="change"
                >转化</el-button
              >
              <el-button
                size="mini"
                @click="back"
                type="success"
                icon="el-icon-refresh-left
"
                >退回</el-button
              >
              <el-button
                size="mini"
                @click="search"
                type="info"
                icon="el-icon-search
"
                >搜索</el-button
              >
            </div> -->
            <div>
              <el-button
                @click="add"
                type="primary"
                size="mini"
                icon="el-icon-plus"
                >新建</el-button
              >
            </div>

            <div>
              <columnEditor
                class="editRow"
                :table-column="tableConfiguration"
              />
            </div>
          </div>
          <div>
            <el-table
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
              <el-table-column
                fixed="right"
                label="操作"
                :width="allotShow ? '290' : '180'"
              >
                <template slot-scope="scope">
                  <el-button
                    icon="el-icon-view"
                    size="mini"
                    type="primary"
                    @click="editPool(scope.row)"
                  >
                    详情
                  </el-button>
                  <el-button
                    v-if="allotShow"
                    size="mini"
                    type="info"
                    @click="dialogshow(scope.row.id)"
                    v-permission="['admin', 'chance:allocation']"
                  >
                    分配
                  </el-button>
                  <!-- <el-button
                    size="mini"
                    type="success"
                    @click="allot(scope.row.id)"
                  >
                    领取
                  </el-button> -->
                  <el-button
                    icon="el-icon-delete"
                    size="mini"
                    type="danger"
                    v-if="allotShow"
                    @click="del(scope.row.id)"
                  >
                    删除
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
        </el-tab-pane>
      </el-tabs>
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
          :activeName="activeName"
          :formData="formData"
        ></Form>
      </el-dialog>
    </template>
    <template v-if="dialogName">
      <el-dialog title="选择分配人" :visible.sync="dialogName" width="30%">
        <el-select
          size="mini"
          filterable
          v-model="obj.userId"
          placeholder="请选择"
        >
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
  getuser,
  inquireid,
  queryPool,
  changes,
  change,
  back,
  backs,
  allot,
  customer,
  seaDel,
} from "@/api/crm/chance";
import Detail from "./module/details";
import Form from "./module/form";
import Chance from "./module/Chance";
import columnEditor from "@/components/ColumnEditor";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import FollowUp from "./module/followUp.vue";
import CaseReportVue from "./module/CaseReport.vue";
import bus from "@/utils/bus";

export default {
  name: "Active",
  components: {
    Detail,
    Form,
    columnEditor,
    FollowUp,
    CaseReportVue,
  },
  data() {
    return {
      loading: true,
      allotShow: true,

      customers: [],
      dialogName: false,
      obj: {
        chanceId: "",
        userId: "",
      },
      cluePoolName: {
        id: "",
        name: "",
      },
      tableDataPool: [],
      // 转化id
      ids: [],
      activeName: "chance",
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
        // salesmanId:""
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
  watch: {
    activeName() {
      this.getdatas();
    },
  },
  created() {
    this.init();
  },
  mounted() {
    console.log(this.allotShow, "this.allow");
    if (!this.allotShow) {
      this.page.salesmanId = "";
    }
  },
  destroyed() {
    bus.$off("refresh");
  },
  methods: {
    add() {
      this.formData = {};
      this.$layer.iframe({
        content: {
          content: Form, //组件
          parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
          data: {
            activeName: this.activeName,
          },
        },
        area: ["800px", "386px"],
        title: "添加",
        shade: true,
        shadeClose: false,
        scrollbar: true,
        offset: iframeLocation(800, 386),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显
        cancel: () => {
          this.getdatas();
        },
      });
    },
    editPool(row) {
      this.detail(row);
    },
    async allot(id) {
      this.obj.chanceId = id;
      this.obj.userId = this.$store.state.user.user.id;
      let res = await allot(this.obj);
      if (res.success) {
        this.$message.success("领取成功");
        this.getdatas();
      }
    },
    async distribute() {
      if (this.obj.userId == "") {
        this.$message.error("未选择分配人");
        return;
      }
      let res = await allot(this.obj);
      if (res.success) {
        this.$message.success("分配成功");
        this.dialogName = false;
        this.getdatas();
      }
    },
    dialogshow(id) {
      this.obj.chanceId = id;
      this.dialogName = true;
    },
    //删除
    async del(id) {
      let res = await seaDel(id);
      if (res.success) {
        this.$message.success("删除成功");
        this.getdatas();
      }
    },
    //退回
    async back() {
      let length = this.ids.length;
      if (length == 0) {
        this.$message.error("未选中数据");
        return;
      }
      if (length == 1) {
        let res = await back(this.ids[0].id);
        if (res.success) {
          this.$message.success("退回成功");
          this.getdatas();
        }
      } else {
        let arr = [];
        this.ids.forEach((v) => {
          arr.push(v.id);
        });
        let res = await backs(arr);
        if (res.success) {
          this.$message.success("退回成功");
          this.getdatas();
        }
      }
    },
    //转化
    async change() {
      let length = this.ids.length;
      if (length == 0) {
        this.$message.error("未选中数据");
        return;
      }
      if (length == 1) {
        let res = await change(this.ids[0].id);
        if (res.success) {
          this.$message.success("转化成功");
          this.getdatas();
        }
      } else {
        let arr = [];
        this.ids.forEach((v) => {
          arr.push(v.id);
        });
        let res = await changes(arr);
        if (res.success) {
          this.$message.success("转化成功");
          this.getdatas();
        }
      }
    },
    //表格多选
    handleSelectionChange(val) {
      this.ids = val;
    },
    //点击搜索
    search() {
      this.getdatas();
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
      if (this.activeName != "chance") {
        this.tableData = datas;
        return;
      }
      this.tableData = datas;
    },
    async getdatas() {
      if (this.activeName == "chance") {
        if (this.allotShow) {
          if (this.page.salesmanId == "") {
            delete this.page.salesmanId;
          }
        } else {
          this.page.salesmanId = this.$store.state.user.user.id;
        }
        let resdata = await query(this.page);
        if (resdata.success) {
          this.filters(resdata.data.content);
          this.total = resdata.data.totalElements;
        }
      } else {
        delete this.page.salesmanId;
        delete this.page.states;
        let resdata = await queryPool(this.page);
        if (resdata.success) {
          this.filters(resdata.data.content);
          this.total = resdata.data.totalElements;
        }
      }
      this.loading = false;
    },

    deleteRow() {},
    //表格布局
    async init() {
      const userid = this.$store.state.user.user.id;
      let resconfig = await getconfig();
      let salesmans = await getuser();
      let customers = await customer();
      this.customers = customers.data.content;
      this.tableConfiguration = resconfig.data.content;
      this.salesmans = salesmans.data.content;
      for (let item of salesmans.data.content) {
        if (item.key == userid) {
          this.allotShow = false;
          this.page.salesmanId = userid;
          break;
        }
      }
      this.getdatas();
    },
    async detail(row) {
      if (this.activeName == "chance") {
        let res = await inquireid(row.id);
        if (res.success) {
          this.$layer.iframe({
            content: {
              content: Chance, //组件Form
              parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
              data: {
                rowData: row,
                detailId: row.id,
                formData: res.data.content,
                activeName: this.activeName,
              },
            },
            area: defaultWindowSize(),
            title: "",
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
        }
      } else {
        let res = await inquireid(row.id);
        if (res.success) {
          this.$layer.iframe({
            content: {
              content: Form, //组件
              parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
              data: {
                formData: res.data.content,
                activeName: this.activeName,
              },
            },
            area: ["800px", "386px"],
            title: "详情",
            shade: true,
            shadeClose: false,
            scrollbar: true,
            offset: iframeLocation(800, 386),
            maxmin: true, // 开启最大化最小化
            minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显
            cancel: () => {
              this.getdatas();
            },
          });
        }
      }
    },
    /**
     * 跟进
     */
    Follow(row) {
      this.$layer.iframe({
        content: {
          content: FollowUp, //组件
          parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
          data: {
            formId: row.id,
          },
        },
        area: defaultWindowSize(),
        title: "商机跟进情况",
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
    /**
     * 商机案情报告书
     */
    Case(row) {
      this.$layer.iframe({
        content: {
          content: CaseReportVue, //组件
          parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
          data: {
            formId: row.id,
            rowData: row,
          },
        },
        area: defaultWindowSize(),
        title: "商机案情报告书",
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
  },
};
</script>

<style lang="scss" scoped>
.el-form-item--small.el-form-item {
  margin-bottom: 0px !important;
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
.el-select {
  width: 100%;
}
</style>
