/* eslint-disable no-undef */
<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="dynamicForm">
      <AdvancedForm
        ref="searchForm"
        form-name="'searchForm'"
        :configuration="configuration"
        :configuration-arr="configurationArr"
        fun-type="search"
        @doSearch="doSearch"
        @doReset="doReset"
      />
      <el-button
        slot="left"
        icon="el-icon-plus"
        v-permission="['admin', 'out:add']"
        size="mini"
        type="primary"
        @click="addOut"
      >
        新建
      </el-button>
    </div>
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      :data="crud.data"
      row-key="id"
      border
      stripe
      size="mini"
      style="margin-top: 10px;"
      @select="crud.selectChange"
      @select-all="crud.selectAllChange"
      @selection-change="crud.selectionChangeHandler"
    >
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.visible"
          :key="index"
          :label="item.label"
          :prop="item.fieldName"
          :show-overflow-tooltip="true"
          :width="item.width"
          :sortable="item.sortable"
          align="center"
        >
          <template slot-scope="scope">
            <span>{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
      </template>
      <el-table-column min-width="10px" />
      <el-table-column
        v-permission="['admin']"
        label="操作"
        width="400px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <btns
            :data="scope.row"
            :permission="permission"
            edit-txt="查看"
            del-txt="作废"
            :disabled-fin="
              ExamineBtn
                ? true
                : scope.row.state === 'REVIEWED' ||
                  scope.row.state === 'APPROVED'
                ? false
                : true
            "
            :disabled-dle="
              scope.row.state === 'APPROVED' ||
              scope.row.state === 'REVIEWED' ||
              scope.row.state === 'DELETED' ||
              scope.row.state === 'FINISHED'
            "
            :disabled-back="
              scope.row.rejectEnabled === false ||
              scope.row.state === 'APPROVED' ||
              scope.row.state === 'REVIEWED' ||
              scope.row.state === 'FINISHED' ||
              scope.row.state === 'DELETED'
            "
            @toggleEdit="toggleEdit"
          >
            <el-button
              v-permission="permission.receive"
              :disabled="
                (ExamineBtn === false && scope.row.state === 'APPROVED') ||
                scope.row.state === 'SAVED' || scope.row.state === 'DELETED' || scope.row.state === 'FINISHED'
              "
              icon="el-icon-s-order"
              type="success"
              size="mini"
              @click="toShowBackBills(scope.row, scope.row.state)"
              style="margin: 2px;padding: 7px 15px;border-radius: 3px;"
            >
              回单</el-button
            >
          </btns>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <pagination />
    <!-- 回单列表 -->
    <el-dialog
      v-if="showBackBills"
      class="backbills-dialog"
      append-to-body
      :visible.sync="showBackBills"
      width="80%"
      :close-on-click-modal="false"
    >
      <backbills :out-id="outId" :thisstate="thisstate" />
    </el-dialog>
  </div>
</template>

<script>
import { findConfig, getSelectData } from "@/utils/configuration.js";
import AdvancedForm from "@/components/AdvancedForm";
import columnEditor from "@/components/ColumnEditor";
import btns from "./components/buttons";
import { parseArr } from "@/utils/parsearr";
import bus from "@/utils/bus";
import crudOut, {
  getOutState,
  tableColumn,
  getOutDetail,
  getExamine,
  getExamineBtn,
} from "@/api/out/out/index.js";
import CRUD, { presenter, header, crud } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import crudOperation from "@crud/CRUD.operation";
import DateRangePicker from "@/components/DateRangePicker";
import pagination from "@crud/Pagination";
import backbills from "./modul/backBills";
export default {
  name: "Out",
  components: {
    columnEditor,
    crudOperation,
    rrOperation,
    DateRangePicker,
    btns,
    pagination,
    backbills,
    AdvancedForm,
  },
  cruds() {
    return CRUD({
      title: "外协回单列表",
      url: "mes/out/outList",
      crudMethod: { ...crudOut },
      query: {
        states: ["SAVED", "REVIEWED"],
      },
    });
  },
  mixins: [presenter(), header(), crud()],
  data() {
    return {
      configuration: [],
      tableColumn: [],
      // 外协任务条数
      permission: {
        add: ["admin", "out:add"],
        edit: ["admin", "out:edit"],
        del: ["admin", "out:delete"],
        finish: ["admin", "out:finish"],
        unreview: ["admin", "out:unreview"],
        receive: ["admin", "out:receive"],
      },
      // 下拉选项
      options: {
        // 外协单状态选项
        outState: [],
      },
      // 显示回单列表
      showBackBills: false,
      // 回单id
      outId: "",
      // 回单状态获取
      thisstate: null,
      rejectEnabled: false,
      // 外协按钮开关判断
      ExamineBtn: null,
      buttJointArr: [],
      configurationArr: []
    };
  },
  watch: {
    "crud.data"() {
      getExamineBtn().then((res) => {
        this.ExamineBtn = res.data.content;
      });
    },
    showBackBills(val) {
      if (!val) {
        this.crud.toQuery();
      }
    },
  },
  created() {
    bus.$on("refresh", this.hanleLayoutData);
    this.getOutState();
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true,
    };
  },
  mounted() {
    this.hanleLayoutData();
  },
  destroyed() {
    bus.$off("refresh");
  },
  methods: {
    // 获取列配置
    async hanleLayoutData() {
      // 原始数据
      const mockData = findConfig("1451");
      const mockData2 = findConfig("1452");
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      const data2 = JSON.parse(JSON.stringify(mockData2));
      this.tableColumn = data2.layoutDetailsDtos;
      this.configuration = data1.layoutDetailsDtos;
      this.configurationArr = [mockData, mockData2];
      getSelectData(this.configuration);
      this.$nextTick(() => {
        const formData = this.$refs.searchForm.returnFormData();
        this.$set(formData, "states", this.crud.query.states);
      });
    },
    doSearch(valid,params) {
      this.crud.query = {...params}
      this.crud.toQuery();
    },
    doReset(valid,params) {
      this.crud.query = {}
      this.crud.toQuery();
    },
    // 获取单据状态
    async getOutState() {
      const res = await getOutState();
      if (res.success) {
        this.options.outState = parseArr(res.data);
      }
    },
    // 显示回单列表
    async toShowBackBills(val, thisstate) {
      this.outId = val.id;
      this.thisstate = thisstate;
      this.showBackBills = true;
    },
    // 显示查看
    async toggleEdit(data) {
      this.addEditReview({id:data.id})
    },
    addOut() {
      this.addEditReview({id:''})
    },
    addEditReview(query){
      const route = this.$store.state.tagsView.visitedViews.find(
        (item) => item.name == 'OutReceipt'
      );
      if(route){
        if (route.title.indexOf('编辑') !== -1) {
          this.$confirm("已打开的单据正在编辑中，是否放弃保存？", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
          })
            .then(() => {
              this.$store
                .dispatch("tagsView/delView", route)
                .then(({ visitedViews }) => {
                  this.$router.push({ name: "OutReceipt", query });
                });
            }) .catch(() => {
              //取消就跳转到已经打开的单据
              this.$router.push(route);
            });
        }else{
          this.$store
            .dispatch("tagsView/delView", route)
            .then(({ visitedViews }) => {
              this.$router.push({ name: "OutReceipt", query });
            });
        }
      }else{
        this.$router.push({ name: "OutReceipt", query });
      }
    }
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-dialog {
  height: 80%;
}
::v-deep .comp .comp_btn {
  top: -48px;
}

.backbills-dialog {
  ::v-deep .el-dialog__header {
    padding: 0;

    ::v-deep .el-dialog__headerbtn {
      top: 9px;
    }
  }

  ::v-deep .el-dialog__body {
    padding: 5px 20px;
  }
}
</style>
