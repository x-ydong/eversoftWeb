<template>
  <div class="app-container">
    <div class="head-container">
      <div>
        <!-- 部门选择 -->
        <!-- 设备选择 -->
        <bl-select
          v-model="query.machineId"
          :options="machines"
          :props="{ label: 'name', value: 'id' }"
          clearable
          class="filter-item"
          filterable
          placeholder="设备"
          style="width: 150px"
          @visible-change="getMachines"
        />
        <!-- <treeselect
          v-model="query.deptId"
          class="filter-item"
          :options="depts"
          style="width: 215px; font-size: 13px"
          placeholder="选择部门"
        /> -->
        <date-range-picker
          v-model="query.gmtCreate"
          class="date-item"
        />
        <el-select
          v-model="query.states"
          multiple
          style="width: 260px"
          placeholder="请选择"
          clearable
          class="filter-item"
          @change="fetchData"
          @visible-change="selectChange"
        >
          <el-option
            v-for="item in sheetState"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <!-- <el-input
          v-model="query.blurry"
          clearable
          size="small"
          placeholder="请输入你要搜索的内容"
          style="width: 200px"
          class="filter-item"
        /> -->
        <el-button
          class="filter-item"
          size="mini"
          type="success"
          icon="el-icon-search"
          @click="fetchData"
        >搜索</el-button>
        <el-button
          class="filter-item"
          size="mini"
          type="warning"
          icon="el-icon-refresh-right"
          @click="reset"
        >重置</el-button>
      </div>

      <div class="udOperation">
        <div>
          <!-- 设备选择 -->
          <bl-select
            v-model="query.creatMachId"
            :options="machines"
            :props="{ label: 'name', value: 'id' }"
            clearable
            class="filter-item"
            filterable
            placeholder="设备"
            style="width: 150px"
            @visible-change="getMachines"
          />
          <el-dropdown
            placement="bottom-start"
            style="top: -5px"
            @command="openAddDialog"
          >
            <el-button
              v-permission="['admin','upkeep:add']"
              type="primary"
              size="mini"
            >
              新增
              <i class="el-icon-arrow-down el-icon--right" />
            </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                v-for="(item, index) in headButtonList"
                :key="index"
                :command="item"
                v-text="item.label"
              >生产领料出库</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
        <!-- <el-button
          v-permission="['admin','repair:add']"
          type="primary"
          icon="el-icon-plus"
          size="mini"
          @click="openAddDialog"
        >
          新增
        </el-button> -->
        <el-button
          size="mini"
          icon="el-icon-refresh"
          @click="fetchData"
        />
      </div>
      <columnEditor
        :table-column="tableColumn"
        flag="test"
      />
    </div>
    <!-- 表格列组件 -->
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="loading"
      :data="tableData"
      style="width: 100%"
    >
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          :show-overflow-tooltip="true"
          align="center"
        >
          <template slot-scope="scope">
            <span>{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
      </template>
      <el-table-column />
      <el-table-column
        align="center"
        width="200"
        fixed="right"
      >
        <template slot="header">
          <span>操作</span>
        </template>
        <template slot-scope="scope">
          <el-button
            icon="el-icon-edit"
            v-permission="['admin', 'upkeep:edit']"
            :disabled="btnDisable"
            size="mini"
            type="primary"
            @click="edit(scope.row)"
          >
            编辑
          </el-button>
          <el-button
            icon="el-icon-delete"
            v-permission="['admin', 'Upkeep:delete']"
            size="mini"
            type="danger"
            :disabled="scope.row.state == '作废'"
            @click="drop(scope.row)"
          >
            作废
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!--分页组件-->
    <el-pagination
      :current-page="query.current"
      :page-sizes="[10, 20, 30, 40, 50, 100]"
      :page-size="query.size"
      layout="total, prev, pager, next, sizes"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script>
import upkeeplist from "./upkeeplist";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { getDepts } from "@/api/system/dept";
import { EnumToArray } from "@/utils/common-function";
import columnEditor from "@/components/ColumnEditor";
import { initData } from "@/api/data";
import DateRangePicker from "@/components/DateRangePicker";
import crudmr from "@/api/base/machineUpKeep";
import { queryAll } from "@/api/base/machine";
import form from "./module/form"; // 新建维修单页面
import { defaultWindowSize, iframeLocation } from "@/utils/index.js"; // 弹框的大小
const defaultQuery = {
  // blurry: "",
  gmtCreate: "",
  states: ["SAVED", "REVIEWED"],
  sort: ["id,desc"],
  current: 1,
  size: 10,
};
export default {
  name: "Upkeep",
  // eslint-disable-next-line vue/no-unused-components
  components: { DateRangePicker, columnEditor, Treeselect },
  data() {
    return {
      selectedDate: "", // 选中的日期
      headButtonList: [
        {
          index: 1,
          title: "周",
          label: "本周",
        },
        {
          index: 2,
          title: "月",
          label: "月度",
        },
        {
          index: 3,
          title: "季",
          label: "季度",
        },
        {
          index: 4,
          title: "年",
          label: "年度",
        },
      ],
      sheetState: [],
      dialog: false,
      tableData: [],
      query: {
        // blurry: "",
        gmtCreate: "",
        sort: ["id,desc"],
        states: ["SAVED", "REVIEWED"],
        current: 1,
        size: 10,
      },
      loading: true,
      total: 0,
      // 表格列数据
      tableColumn: [],
      taskTableColumn: [],
      materialTableColumn: [],
      btnDisable: false,
      dialogIdList: [],
      currentRow: {},
      currentDialogRowList: [],

      // -------------------------
      machines: [],
      depts: [],
      detailTableColumn: [],
      tenders: [],
    };
  },
  mounted() {
    this.getTableColumn();
    this.fetchData();
    this.querySheetState();
    this.getMachines();
    this.loadDepts();
  },
  beforeDestroy() {
    this.$layer.closeAll();
  },
  methods: {
    //   查询所有设备
    getMachines() {
      queryAll().then((res) => {
        if (res.success) {
          this.machines = res.data.content.filter((item) => item.enabled);
        }
      });
    },

    // 获取弹窗内部门数据
    async loadDepts() {
      const res = await getDepts();
      if (res.success) {
        this.depts = res.data.content;
        this.depts.forEach((item) => {
          this.loadSupDepts(item);
        });
      }
    },
    // 获取部门子数据
    loadSupDepts(data) {
      const _that = this;
      async function fn(data) {
        if (data.hasChildren) {
          _that.$set(data, "children", []);
          const res = await getDepts({ pid: data.id });
          if (res.success) {
            res.data.content.forEach((item) => data.children.push(item));
            data.children.forEach((item) => fn(item));
          }
        }
      }
      fn(data);
    },

    // 重置
    reset() {
      this.query = Object.assign({}, defaultQuery);
      this.fetchData();
    },

    // 获取申请人
    getTenderer(deptId) {
      const url = "/acl/user";
      const params = {
        deptId: deptId,
      };
      initData(url, params).then((res) => {
        if (res.success) {
          this.tenders = res.data.content;
        }
      });
    },
    // 编辑
    async edit(row) {
      // this.getTenderer(row.deptId);
      // 先验证该行数据是否已开启弹窗
      const item = this.currentDialogRowList.find(
        (ele) => ele.dataId === row.id
      );
      if (item) {
        //  还原弹窗
        this.$layer.restore(item.dialogId);
        return;
      }
      this.currentRow = row;
      this.btnDisable = true;
      setTimeout(() => {
        this.btnDisable = false;
      }, 500);
      // const res = await crudmr.detailTableColumn();//弹出框的列控制
      const postData = {
        // tableColumn: res.success ? res.data.content : "",
        // machList: this.machines,
        // depts: this.depts,
        // tenders: this.tenders,
      };
      crudmr.queryById(row.id).then((res) => {
        console.log(res, "resdata输出");
        if (res.success) {
          this.$set(postData, "form", res.data.content);
          this.$layer.iframe({
            content: {
              content: upkeeplist, // 传递的组件对象
              parent: this, // 当前的vue对象
              data: { formData: row }, // props
            },
            success: (id) => {
              const obj = {
                dialogId: id,
                dataId: row.id,
              };
              this.currentDialogRowList.push(obj);
            },
            beforeClose: (id) => {
              // 将currentDialogRowList中的对应dialogId删除
              this.currentDialogRowList = this.currentDialogRowList.filter(
                (item) => {
                  return item.dialogId !== id;
                }
              );
              return true;
            },
            shadeClose: false, // 点击遮罩是否关闭
            maxmin: true, // 开启最大化最小化
            shade: true,
            area: defaultWindowSize(),
            title: `编辑${row.machineName}保养单`,
            cancel: () => {
              this.fetchData();
            },
          });
        }
      });
    },
    // 作废
    drop(row) {
      this.$prompt("确定作废这条数据吗, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then((reason) => {
          crudmr.drop({ id: row.id, reason: reason.value }).then((res) => {
            if (res.success) {
              this.$message.success("作废成功！");
              this.fetchData();
            }
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消",
          });
        });
    },

    // 新增
    async openAddDialog(row) {
      if (!this.query.creatMachId) {
        this.$message({
          message: "请先选择设备",
          type: "warning",
        });
        return;
      }
      const mach = this.machines.filter(
        (item) => item.id == this.query.creatMachId
      );
      this.selectedDate = row;
      // const res = await crudmr.detailTableColumn();
      const postData = {
        selectedDate: this.selectedDate,
        // tableColumn: res.success ? res.data.content : "",
        machList: this.machines,
        depts: this.depts,
        machId: this.query.creatMachId,
        machName: mach[0].name,
      };
      this.$layer.iframe({
        content: {
          content: form, // 传递的组件对象
          parent: this, // 当前的vue对象
          data: { postData: postData }, // props
        },
        shadeClose: false, // 点击遮罩是否关闭
        maxmin: true, // 开启最大化最小化
        shade: true,
        area: defaultWindowSize(),
        title: "新增维护单",
        end: () => {
          this.fetchData(); // 关闭弹窗的回调
        },
      });
    },

    //   单据下拉状态改变（保存，审核等）
    selectChange(e) {
      if (e) {
        this.querySheetState();
      }
    },

    // 获取单据状态
    querySheetState() {
      crudmr.queryState().then((res) => {
        if (res.success) {
          this.sheetState = EnumToArray(res.data);
        }
      });
    },

    // 获取列配置
    getTableColumn() {
      crudmr.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content;
        }
      });
    },
    // 获取表格数据
    fetchData() {
      const url = "/erp/upkeep/query";
      initData(url, this.query).then((res) => {
        if (res.success) {
          this.total = res.data.totalElements;
          this.tableData = res.data.content;

          this.tableData.forEach((item) => {
            switch (item.state) {
              case "SAVED":
                item.state = "保存";
                break;
              case "REVIEWED":
                item.state = "审核";
                break;
              case "DELETED":
                item.state = "作废";
                break;
              case "FINISHED":
                item.state = "完成";
                break;
            }
          });
          this.loading = false;
        }
      });
    },

    handleCurrentChange(val) {
      this.query.current = val;
      this.fetchData();
    },

    handleSizeChange(val) {
      this.query.size = val;
      this.fetchData();
    },
  },
};
</script>
<style lang="scss" scoped>
.head-container {
  .udOperation {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}
.comp {
  ::v-deep .comp_btn {
    top: -29px;
    right: 44px;
  }
}
::v-deep .vue-treeselect__control {
  height: 30px;
}
</style>
<style>
.demo-table-expand {
  font-size: 0;
}
.demo-table-expand label {
  width: 70px;
  color: #99a9bf;
}
.demo-table-expand .el-form-item {
  margin-right: 0;
  margin-bottom: 0;
  width: 100%;
}
.demo-table-expand .el-form-item__content {
  font-size: 12px;
}
</style>

<style>
.vl-notify {
  /* z-index: 1003 !important; */
}

.vl-notify-mask {
  background-color: #000;
  opacity: 0.5;
}

.buttons {
  display: flex;
  justify-content: flex-start;
  margin-top: 10px;
}
/* .vl-notify.vl-notify-alert h2.vl-notice-title{
    width: calc(100% - 10px);
    margin: 5px;

} */
</style>
<style scoped>
.comp /deep/.comp_btn {
  top: -35px;
}
</style>
