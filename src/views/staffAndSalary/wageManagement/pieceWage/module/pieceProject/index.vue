<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :before-close="close"
    :visible.sync="show"
    title="计件项目"
    width="60%"
    top="10vh"
    class="importDia"
  >
    <div class="head-container">
      <eHeader :workGroupOptions="workGroupOptions" />
      <crudOperation :permission="permission">
        <el-button
          v-permission="['admin', 'pieceWageProject:save']"
          v-if="!importShow"
          slot="left"
          type="primary"
          @click="addRow"
          size="mini"
          >新增</el-button
        >
      </crudOperation>
    </div>
    <!-- 表格列控制组件 -->
    <columnEditor :table-column="tableColumn" />
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      border
      :data="crud.data"
      stripe
      height="491px"
      @selection-change="crud.selectionChangeHandler"
    >
      <el-table-column type="selection" width="40"> </el-table-column>
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index + item.field"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          align="center"
        >
          <template slot-scope="scope">
            <el-select
              v-if="item.field == 'processTypeId'"
              class="filter-item"
              v-model="scope.row[item.field]"
              @change="queryProcessByGrouptype($event, scope.row)"
              :disabled="importShow"
              filterable
              clearable
              placeholder="工艺类别"
            >
              <el-option
                v-for="el in workGroupOptions"
                :key="el.id"
                :label="el.label"
                :value="el.id"
              >
              </el-option>
            </el-select>
            <el-select
              v-else-if="item.field == 'processId'"
              class="filter-item"
              v-model="scope.row[item.field]"
              filterable
              :disabled="importShow"
              clearable
              placeholder="工艺"
            >
              <el-option
                v-for="el in scope.row.groupTypeOptions"
                :key="el.id"
                :label="el.name"
                :value="el.id"
              >
              </el-option>
            </el-select>
            <el-input
              :readonly="importShow"
              v-else-if="item.field == 'price'"
              v-model="scope.row[item.field]"
              oninput='value = (value.match(/^[0-9]+(\.[0-9]{0,4})?/g) ?? [""])[0]'
              placeholder="请输入"
            />
            <el-input
              :readonly="importShow"
              v-else
              v-model="scope.row[item.field]"
              placeholder="请输入"
            />
          </template>
        </el-table-column>
      </template>
      <el-table-column align="center" />
      <el-table-column
        v-if="!importShow"
        v-permission="['admin']"
        label="操作"
        width="180px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <el-button
            :loading="scope.row.saveLoading"
            @click="save(scope.row)"
            size="mini"
            type="primary"
            v-permission="['admin', 'pieceWageProject:save']"
            >保存</el-button
          >
          <el-popconfirm
            @confirm="deleteConfirm(scope.row)"
            title="这是一段内容确定删除吗？"
          >
            <el-button
              v-permission="['admin', 'pieceWageProject:delete']"
              :loading="scope.row.delLoading"
              size="mini"
              type="danger"
              slot="reference"
              >删除</el-button
            >
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <div slot="footer" v-if="importShow" class="dialog-footer">
      <el-button @click="show = false">取 消</el-button>
      <el-button
        :disabled="!(crud.selections.length == 1 && crud.selections[0].id)"
        type="primary"
        @click="confirm"
        >确 定</el-button
      >
    </div>
  </el-dialog>
</template>

<script>
import {
  pieceProjectDelete,
  pieceProjectSave,
  getTableColumnPieceProject,
  getProcessTypeDetails
} from "@/api/staffAndSalary/pieceWage.js";
import columnEditor from "@/components/ColumnEditor";
import crudOperation from "@crud/CRUD.operation";
import eHeader from "./module/header";
import CRUD, { presenter } from "@crud/crud";
import pagination from "@crud/Pagination";
import { time } from "echarts5";
export default {
  components: {
    eHeader,
    pagination,
    columnEditor,
    crudOperation
  },
  mixins: [presenter()],
  cruds() {
    const processTypeId = this.propsData.processTypeId
    const processId = this.propsData.processId
    return CRUD({
      title: "计件项目",
      url: "/mes/salary/price/queryAll",
      sort: ["id,desc"],
      query:{
        processTypeId,
        processId
      }
    });
  },
  props: {
    pieceProjectShow: {
      type: Boolean,
      require: true
    },
    /* 判断是否是导入  如果是导入不能编辑 不能新增保存 */
    importShow: {
      type: Boolean,
      default: false
    },
    workGroupOptions: {
      type: Array
    },
    processTypeId:{
      type: String,
      default:''
    },
    processId:{
      type: String,
      default:''
    }
  },
  data() {
    return {
      tableColumn: [],
      permission: {
        add: ["admin", "pieceWageProject:delete"]
      }
    };
  },
  computed: {
    show: {
      get() {
        return this.pieceProjectShow;
      },
      set(val) {
        this.$emit("update:pieceProjectShow", val);
      }
    }
  },
  created() {
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true
    };
    this.getTableColumn();
  },
  methods: {
    async getTableColumn() {
      const res = await getTableColumnPieceProject();
      if (res.success) {
        this.tableColumn = res.data.content;
      }
    },
    /* 请求之后  */
    [CRUD.HOOK.afterRefresh](crud, form) {
      crud.data.forEach((item, index) => {
        this.$set(item, "saveLoading", false);
        this.$set(item, "delLoading", false);
        this.$set(item, "index", index);
        this.$set(item, "groupTypeOptions", []);
        if (item.processTypeId !== null && item.processTypeId !== "") {
          this.queryProcessByGrouptype(item.processTypeId, item, true);
        }
      });
    },
    close() {
      this.show = false;
      this.$refs.table.clearSelection();
    },
    //选中到处
    confirm() {
      if (this.crud.selections.length == 1) {
        this.$emit("pieceProjectConfirm", this.crud.selections);
        this.show = false;
        this.$refs.table.clearSelection();
        this.crud.resetQuery();
      }
    },
    //新增
    addRow() {
      this.crud.data.unshift({
        code: "",
        gmtCreate: "",
        gmtModified: "",
        id: "",
        price: 0,
        processId: "",
        processName: "",
        processTypeId: "",
        processTypeName: "",
        projectName: "",
        remark: ""
      });
      this.crud.data.forEach((item, index) => {
        this.$set(item, "saveLoading", false);
        this.$set(item, "delLoading", false);
        this.$set(item, "index", index);
        this.$set(item, "groupTypeOptions", []);
      });
    },
    //删除
    async deleteConfirm(row) {
      if (row.id) {
        row.delLoading = true;
        const res = await pieceProjectDelete(row.id);
        if (res.success) {
          row.delLoading = false;
          this.$message({
            message: "删除成功",
            type: "success"
          });
          this.crud.toQuery();
        } else {
          row.delLoading = false;
        }
      } else {
        this.crud.data = this.crud.data.filter((item, idx) => {
          return idx !== row.index;
        });
      }
    },
    //保存
    async save(row) {
      row.saveLoading = true;
      const res = await pieceProjectSave(row);
      if (res.success) {
        row.saveLoading = false;
        this.$message({
          message: "保存成功",
          type: "success"
        });
        this.crud.toQuery();
      } else {
        row.saveLoading = false;
      }
    },
    //工艺下拉框
    async queryProcessByGrouptype(value, row, noClear) {
      row.groupTypeOptions = [];
      /* change事件触发需要清楚选中的工艺  循环回显则不需要 */
      if (noClear == undefined) {
        row.processId = null;
      }
      if (value == "") {
        return;
      }
      const res = await getProcessTypeDetails(value);
      if (res.success) {
        row.groupTypeOptions = res.data.content;
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.importDia ::v-deep .el-dialog__body {
  padding-top: 0 !important;
}
.importDia ::v-deep .el-dialog__footer {
  padding-top: 0 !important;
}
</style>
