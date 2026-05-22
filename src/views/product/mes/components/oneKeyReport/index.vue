<template>
  <el-dialog
    class="change-machine-dialog"
    append-to-body
    :visible.sync="show"
    width="1200px"
    top="8vh"
  >
    <div class="app-container">
      <!--工具栏-->
      <div class="head-container">
        <eHeader
          :machId="machId"
          :permission="permission"
          :machineList="machineList"
        />
      </div>
      <!--表格渲染-->
      <el-table
        ref="table"
        v-loading="crud.loading"
        :data="crud.data"
        max-height="900"
        style="width: 100%"
        @selection-change="crud.selectionChangeHandler"
      >
        <el-table-column align="center" type="selection" width="55" />
        <el-table-column align="center" label="工单号" prop="workCode"  width="120" />
        <el-table-column align="center" label="成品名称" prop="prodName" show-overflow-tooltip/>
        <el-table-column align="center" label="部件" prop="partName"  width="100" />
        <el-table-column align="center" label="工艺" prop="processName"  width="100" />
        <el-table-column
          align="center"
          label="剩余任务数"
          prop="remainFinish"
          width="100"
        />
        <el-table-column align="center" label="完成任务数" width="100">
          <template slot-scope="scope">
            <el-input
              v-model.trim="scope.row.finish"
              oninput="value=value.replace(/[^0-9.]/g,'')"
              placeholder="完成任务数"
            />
          </template>
        </el-table-column>
      </el-table>
      <!--分页组件-->
      <pagination />
    </div>
    <div class="dialog-footer" style="display: flex; justify-content: flex-end">
      <el-button type="text" @click="handleEmit(0)"> 取消 </el-button>
      <el-button
        type="primary"
        :disabled="crud.selections.length == 0"
        :loading="finishLoading"
        @click="handleEmit(1)"
      >
        完成
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import CRUD, { presenter } from "@crud/crud";
import pagination from "@crud/Pagination";
import eHeader from "./module/header";
import { oneKeyReplyWork } from "@/api/production/plan";
export default {
  components: {
    eHeader,
    pagination,
  },
  cruds() {
    const workGroupEnum = this.propsData.workGroup;
    const machId = this.propsData.machId;
    return CRUD({
      title: "一键报工",
      url: "/mes/work-plan/queryOneKeyReplyWork",
      sort: ["id,desc"],
      query: {
        machId,
        workGroupEnum,
        peoples: [],
      },
    });
  },
  mixins: [presenter()],
  props: {
    showOneKeyReport: {
      type: Boolean,
      default: false,
    },
    workGroup: {
      type: String,
    },
    machineList: {
      type: Array,
      default: () => [],
    },
    machId: {
      type: String,
    },
  },
  data() {
    return {
      permission: {
        add: ["admin"],
        edit: ["admin"],
        del: ["admin"],
      },
      finishLoading: false,
    };
  },
  computed: {
    show: {
      get() {
        return this.showOneKeyReport;
      },
      set(val) {
        this.$emit("update:showOneKeyReport", val);
      },
    },
  },
  methods: {
    [CRUD.HOOK.afterRefresh](crud, form) {
      crud.data.forEach((item) => {
        this.$set(item, "finish", item.remainFinish);
      });
    },
    async handleEmit(val) {
      if (val) {
        if (this.crud.query.peoples.length == 0) {
          return this.$message.warning("请选择操作人");
        } else {
          this.finishLoading = true;
          this.crud.selections.forEach((item) => {
            item.peoples = this.crud.query.peoples;
          });
          let data = {};
          switch (this.crud.query.workGroupEnum) {
            case "PREPRESS":
              data.planPreDtos = this.crud.selections;
              break;
            case "CUTTING":
              data.planCutDtos = this.crud.selections;
              break;
            case "CORRUGATED":
              data.planCutDtos = this.crud.selections;
              break;
            case "PRINT":
              data.planPrintDtos = this.crud.selections;
              break;
            case "POSTPRINT":
              data.planAfterDtos = this.crud.selections;
              break;
            case "FORMING":
              data.planAfterDtos = this.crud.selections;
              break;
          }
          const res = await oneKeyReplyWork(data);
          if (res.success) {
            this.$message.success("报工成功");
            this.finishLoading = false;
            this.crud.toQuery();
          } else {
            this.finishLoading = false;
          }
        }
      } else {
        this.show = false;
      }
    },
  },
};
</script>

  <style lang='scss' scoped>
.change-machine-dialog {
  ::v-deep .el-dialog__header {
    padding: 0 20px;
  }
  ::v-deep .el-dialog__body {
    padding-top: 18px;
  }
  .change-machine-title {
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 15px;
  }
  .el-form {
    ::v-deep .is-center {
      padding-top: 0;
    }
    .splitNumber-form-item {
      padding-top: 10px;
      margin-bottom: 9px;
      ::v-deep .el-input__inner {
        height: 24px;
      }
      ::v-deep .el-form-item__error {
        top: 28px;
      }
    }
  }
}
</style>
  <style lang='scss'>
.select-machine-name,
.select-machine-workEndTime {
  display: inline-block;
  width: 135px;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
</style>
