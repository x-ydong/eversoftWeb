<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :before-close="close"
    :visible.sync="show"
    width="650px"
    class="importDia"
  >
    <div>
      <div class="head-container">
        <eHeader :depts="depts" />
      </div>
    </div>
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      border
      :data="crud.data"
      style="width: 100%"
      height="441px"
      @selection-change="crud.selectionChangeHandler"
    >
      <el-table-column type="selection" width="40"> </el-table-column>
      <el-table-column
        prop="dept"
        label="部门"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        prop="dept"
        label="岗位"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        prop="employeeId"
        label="工号"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        prop="staffName"
        label="姓名"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        prop="wageCoefficient"
        label="工资系数"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        prop="timeUnitPrice"
        label="计时单价"
        align="center"
        show-overflow-tooltip
      />
    </el-table>
    <!--分页组件-->
    <pagination />
    <div slot="footer" class="dialog-footer">
      <el-button @click="show = false">取 消</el-button>
      <el-button
        :disabled="crud.selections.length !== 1"
        type="primary"
        @click="confirm"
        >确 定</el-button
      >
    </div>
  </el-dialog>
</template>

<script>
import { getDepts } from "@/api/system/dept";
import eHeader from "./module/header";
import CRUD, { presenter } from "@crud/crud";
import pagination from "@crud/Pagination";
export default {
  components: {
    eHeader,
    pagination
  },
  mixins: [presenter()],
  cruds() {
    return CRUD({
      title: "员工信息导入",
      url: "/acl/user",
      sort: ["id,desc"],
      query: {
        deptId: "",
        onJob: true,
        enabled: true
      }
    });
  },
  props: {
    diaShow: {
      type: Boolean,
      require: true
    }
  },
  data() {
    return {
      tableColumn: [],
      depts: []
    };
  },
  computed: {
    show: {
      get() {
        return this.diaShow;
      },
      set(val) {
        this.$emit("update:diaShow", val);
      }
    }
  },
  created() {
    this.loadDepts();
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true
    };
  },
  methods: {
    /* 请求之前 */
    [CRUD.HOOK.beforeRefresh](crud, form) {},
    close() {
      this.show = false;
    },
    // 获取部门
    async loadDepts() {
      const res = await getDepts({
        size: 1000,
        current: -1
      });
      if (res.success) {
        this.depts = res.data.content;
        this.depts.forEach(item => {
          item.isDisabled = !item.enabled;
          this.getSubDepts(item);
        });
      }
    },
    // 获取下级部门
    getSubDepts(data) {
      const _that = this;
      async function fn(data) {
        if (data.hasChildren) {
          _that.$set(data, "children", []);
          const res = await getDepts({ pid: data.id });
          if (res.success) {
            res.data.content.forEach(item => data.children.push(item));
            data.children.forEach(item => fn(item));
          }
        }
      }
      fn(data);
    },
    confirm() {
      if (this.crud.selections.length == 1) {
        this.$emit("payUserImportConfirm", this.crud.selections);
        this.show = false;
        this.$refs.table.clearSelection();
        this.crud.resetQuery();
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.importDia ::v-deep .el-dialog__body {
  padding-bottom: 0 !important;
}
</style>
