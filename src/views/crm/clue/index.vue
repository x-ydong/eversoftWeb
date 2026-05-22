<!-- 活动 -->
<template>
  <div class="body">
    <div style="padding-bottom: 20px">
      <el-tabs v-model="activeName" type="card">
        <el-tab-pane label="线索" name="clue">
          <div class="box">
            <el-form :inline="true" :model="page">
              <!-- <el-form-item label="客户区域">
                <el-select size="mini" v-model="value" placeholder="请选择">
                  <el-option
                    v-for="item in options"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  >
                  </el-option>
                </el-select>
              </el-form-item> -->
              <el-form-item v-if="allotShow" label="业务员">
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
            <div>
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
                >转商机</el-button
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
          <div v-if="activeName == 'clue'">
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
                v-if="activeName == 'clue'"
                label="操作"
                width="200"
              >
                <template slot-scope="scope">
                  <el-button icon="el-icon-view"
                    size="mini"
                    type="primary"
                    @click="detail(scope.row)"
                  >
                    详情
                  </el-button>
                  <el-button icon="el-icon-delete"
                    size="mini"
                    type="danger"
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
        <el-tab-pane label="线索池" name="cluepool">
          <div class="box">
            <el-form :inline="true" :model="page">
              <el-form-item label="线索获取时间">
                <el-date-picker
                  size="mini"
                  v-model="page.catchTime"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="yyyy-MM-dd"
                >
                </el-date-picker>
              </el-form-item>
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
            <div style="display: flex">
              <el-button
                @click="add"
                type="primary"
                size="mini"
                icon="el-icon-plus"
                >新建</el-button
              >
              <el-upload
                style="margin: 0px 20px 0px 20px"
                class="upload-demo"
                :show-file-list="false"
                :http-request="impin"
                size="mini"
                :headers="headers"
              >
                <el-button size="mini" icon="el-icon-upload2" type="warning"
                  >导入</el-button
                >
              </el-upload>
              <el-button
                icon="el-icon-download"
                @click="impend"
                size="mini"
                type="info"
                >导出</el-button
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
                v-if="activeName != 'clue'"
                label="操作"
                :width="allotShow ? '290' : '150'"
              >
                <template slot-scope="scope">
                  <el-button icon="el-icon-view"
                    v-if="allotShow"
                    size="mini"
                    type="primary"
                    @click="editPool(scope.row)"
                  >
                    详情
                  </el-button>
                  <el-button
                    v-if="allotShow"
                    size="mini"
                    type="warning"
                    @click="dialogshow(scope.row.id)"
                  >
                    分配
                  </el-button>
                  <el-button
                    size="mini"
                    type="success"
                    @click="allot(scope.row.id)"
                  >
                    领取
                  </el-button>
                  <el-button icon="el-icon-delete"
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
        <Detail
          :formData="formData"
          @handleAddTrue="addsuccess"
          :activeName="activeName"
        ></Detail>
      </el-dialog>
    </template>
    <template v-if="dialogVisibleAdd">
      <el-dialog title="新增" :visible.sync="dialogVisibleAdd" width="60%">
        <Form
          @handleAddTrue="addsuccess"
          :formData="formData"
          :activeName="activeName"
        ></Form>
      </el-dialog>
    </template>
    <template v-if="dialogName">
      <el-dialog title="选择分配人" :visible.sync="dialogName" width="30%">
        <el-select
          style="width: 100%"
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
  getdata,
  getid,
  over,
  query,
  queryPool,
  getuser,
  change,
  changes,
  back,
  backs,
  deletes,
  cluePool,
  cluePoolDdelete,
  allot,
  saveCluePool,
  querypools,
  impIn,
  impEnd,
} from "@/api/crm/clue";
import Detail from "./module/details";
import Form from "./module/form";
import columnEditor from "@/components/ColumnEditor";
import { getToken } from "@/utils/auth";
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
      baseUrl:
        process.env.NODE_ENV === "development"
          ? process.env.VUE_APP_BASE_API
          : window.BASE_URL,
      allotShow: true,
      states: [
        {
          label: "已转化",
          value: "FINISHED",
        },
        {
          label: "未转化",
          value: "SAVED",
        },
      ],
      dialogName: false,
      obj: {
        clueId: "",
        userId: "",
      },
      cluePoolName: {
        id: "",
        name: "",
      },
      tableDataPool: [],
      // 转化id
      ids: [],
      activeName: "clue",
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
  destroyed() {
    bus.$off("refresh");
  },
  methods: {
    add() {
      this.formData = {};
      this.$layer.iframe({
        title: "添加",
        content: {
          content: Form, //组件
          parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
          data: {
            activeName: this.activeName,
          },
        },
        area: ["800px", "500px"],
        shade: true,
        shadeClose: false,
        scrollbar: true,
        offset: iframeLocation(800, 500),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显
        cancel: () => {
          this.getdatas();
        },
      });
      // this.dialogVisibleAdd = true;
    },
    editPool(row) {
      row.clueSourceId = "";
      this.formData = row;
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
      // this.dialogVisibleAdd = true;
    },
    async impin(content) {
      const params = new FormData();
      params.append("file", content.file);
      let res = await impIn(params);
      if (res.success) {
        this.$message.success("导入成功");
        this.getdatas();
      }
    },
    impend() {
      impEnd().then((res) => {
        const url = window.URL.createObjectURL(
          new Blob([res], { type: "application/vnd.ms-excel" }),
          {
            type: "application/json",
          }
        );
        const link = document.createElement("a");
        link.style.display = "none";
        link.href = url;
        // const fileName =
        //   "线索" + parseTime(new Date(), "{y}-{m}") + "." + "xlsx";
        link.setAttribute("download", "线索");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });

      // const link = document.createElement("a");
      // link.style.display = "none";
      // link.href = this.baseUrl + `/crm/clue/download`;
      // link.target  ="_blank"
      // document.body.appendChild(link);
      // link.click();
      // document.body.removeChild(link);
    },

    async allot(id) {
      this.obj.clueId = id;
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
      }
      let res = await allot(this.obj);
      if (res.success) {
        this.$message.success("分配成功");
        this.dialogName = false;
        this.getdatas();
      }
    },
    dialogshow(id) {
      this.obj.clueId = id;
      this.dialogName = true;
    },
    //删除
    async del(id) {
      let res = await deletes(id);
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
      // this.page.salesmanId = "";
      this.getdatas();
    },
    addsuccess(v) {
      this.dialogVisible = false;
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
      if (this.activeName != "clue") {
        this.tableData = datas;
        return;
      }
      this.tableData = datas;
    },
    async getdatas() {
      if (this.activeName == "clue") {
        delete this.page.catchTime;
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
        let resdata = await querypools(this.page);
        if (resdata.success) {
          this.filters(resdata.data.content);
          this.total = resdata.data.totalElements;
        }
      }
      this.loading = false;
    },
    handleName() {
      this.page.salesmanId = this.salesmanId;
      this.getdatas();
    },
    deleteRow() {},
    //表格布局
    async init() {
      let resconfig = await getconfig();
      let salesmans = await getuser();

      this.salesmans = salesmans.data.content;
      const userid = this.$store.state.user.user.id;
      this.tableConfiguration = resconfig.data.content;
      this.getdatas();
      for (let item of salesmans.data.content) {
        if (item.key == userid) {
          this.allotShow = false;
          this.page.salesmanId = userid;
          break;
        }
      }
    },

    async detail(row) {
      let res = await getid(row.id);
      if (res.success) {
        this.$layer.iframe({
          title: "详情",
          content: {
            content: Detail, //组件
            parent: this, //vue实例 传入实例 弹窗组件内才能获取laydata
            data: {
              formData: res.data.content,
            },
          },
          area: defaultWindowSize(),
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
        // this.formData = res.data.content;
        // this.dialogVisible = true;
      }
    },
  },
  created() {
    // if (this.page.salesmanId == "") {
    //   let salesmanId = this.$store.state.user.user.id;
    //   this.page["salesmanId"] = salesmanId;
    // }
    this.init();
  },
  computed: {
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem("dbName"),
      };
    },
  },
  watch: {
    activeName() {
      this.getdatas();
    },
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
