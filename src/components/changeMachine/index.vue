<template>
  <el-dialog
    class="change-machine-dialog"
    append-to-body
    :visible.sync="show"
    width="1000px"
  >
    <div class="change-machine-title">
      {{ title }}
      <el-checkbox v-model="checked" v-show="workGroup == 'POSTPRINT'"
        >机台同步</el-checkbox
      >
    </div>
    <el-form ref="changeMachineForm" :model="form" :rules="rules">
      <el-form-item
        v-if="
          title === '排入'
            ? workGroup === 'PREPRESS' ||
              workGroup === 'CUTTING' ||
              workGroup === 'CORRUGATED' ||
              workGroup === 'PRINT'
            : workGroup === 'PREPRESS' ||
              workGroup === 'CUTTING' ||
              workGroup === 'CORRUGATED' ||
              workGroup === 'PRINT' ||
              workGroup === 'POSTPRINT' ||
              workGroup === 'FORMING'
        "
        :label="title === '排入' ? '排入机台' : '调度机台'"
        prop="machine"
      >
        <el-select
          v-model="form.machine"
          placeholder="请选择机台"
          @change="mainMachiChange"
          @visible-change="getMachines"
        >
          <el-option
            v-for="item in machines"
            :key="item.id"
            :label="item.name"
            :value="item.id"
            :disabled="item.disabled"
          >
            <el-tooltip :content="item.name" placement="top-start">
              <div class="select-machine-name">{{ item.name }}</div>
            </el-tooltip>
            <el-tooltip :content="item.name" placement="top-start">
              <div class="select-machine-workEndTime">
                {{ item.workEndTime }}
              </div>
            </el-tooltip>
          </el-option>
        </el-select>
      </el-form-item>
      <el-table :data="form.workSheet">
        <el-table-column align="center" label="工单号" prop="workCode" />
        <el-table-column align="center" label="成品名称" prop="prodName" />
        <el-table-column align="center" label="部件" prop="partName" />
        <el-table-column align="center" label="工艺" prop="processName" />
        <el-table-column align="center" label="剩余任务数" prop="number" />
        <el-table-column align="center" label="分配任务数">
          <template slot-scope="scope">
            <el-form-item
              class="splitNumber-form-item"
              :prop="`workSheet.${scope.$index}.splitNumber`"
              :rules="rules.splitNumber"
            >
              <el-input
                v-model.trim="scope.row.splitNumber"
                oninput="value=value.replace(/[^0-9.]/g,'')"
                placeholder="请分配任务数"
              />
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column
          v-if="
            title === '排入'
              ? workGroup === 'POSTPRINT' || workGroup === 'FORMING'
              : false
          "
          align="center"
          label="分配机台"
        >
          <template slot-scope="scope">
            <el-form-item
              class="splitNumber-form-item"
              :prop="`workSheet.${scope.$index}.machId`"
              :rules="rules.newMachId"
            >
              <el-select
                v-model="scope.row.newMachId"
                placeholder="请选择机台"
                @change="itemMachichange(scope.row)"
              >
                <el-option
                  v-for="item in scope.row.machinOption"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button type="text" @click="handleEmit(0)"> 取消 </el-button>
      <el-button type="primary" @click="handleEmit(1)"> 完成 </el-button>
    </div>
  </el-dialog>
</template>

<script>
import {
  queryByProcessId,
  getWorkPre,
  getWorkCut,
  getWorkPrint,
  getWorkPost,
  getWorkCorrugated,
} from "@/api/base/machine";
import { checkPlane, checkPrintColor } from "@/api/production/plan";
export default {
  name: "ChangeMachine",
  props: {
    title: {
      type: String,
      default: "机台调度",
    },
    workGroup: {
      type: String,
    },
    showChangeMachine: {
      type: Boolean,
      required: true,
    },
    // 要调度的数据
    selections: {
      type: Array,
      required: true,
    },
  },
  data() {
    const valid = (rule, value, callback) => {
      // const reg = /(^0\.[0-9]{1,2}$)|(^[1-9][0-9]*(\.[0-9]{1,2})?$)/整数或小数
      const reg = /^[1-9][0-9]*$/;
      const val = Number(value);
      if (isNaN(val)) {
        callback(new Error("请输入整数"));
      } else {
        const idx = rule.field.split(".")[1];
        const row = this.form.workSheet[idx];
        if (!reg.test(val)) {
          callback(new Error("请输入整数"));
        } else if (val > row.number) {
          callback(new Error("不能超过剩余任务数"));
        } else {
          row.splitNumber = val;
          callback();
        }
      }
    };
    return {
      checked: false,
      form: {
        machine: "",
        workSheet: [],
      },
      machines: [],
      rules: {
        splitNumber: [
          {
            required: true,
            message: "请输入数量",
            trigger: "blur",
          },
          // {
          //   validator: valid, trigger: 'blur'
          // }
        ],
        machine: [
          {
            required: true,
            message: "机台不能为空",
            trigger: "blur",
          },
        ],
        newMachId: [
          { required: true, message: "机台不能为空", trigger: "blur" },
        ],
      },
    };
  },
  computed: {
    show: {
      get() {
        return this.showChangeMachine;
      },
      set(val) {
        this.$emit("update:showChangeMachine", val);
      },
    },
  },
  watch: {
    selections: {
      async handler(val) {
        const arr = JSON.parse(JSON.stringify(val));
        if (this.workGroup === "FORMING" || this.workGroup === "POSTPRINT") {
          arr.forEach((item) => {
            queryByProcessId(item.processId)
              .then((res) => {
                if (res.success) {
                  this.$set(item, "machinOption", res.data.content);
                  if (!item.machId) {
                    item.machId = item.machinOption[0].id;
                  }
                }
              })
              .catch(() => {});
          });
        }
        this.form.workSheet = arr;
        this.form.workSheet.forEach((item) => {
          // 分配任务数默认等于剩余任务数
          if (item.number) item.splitNumber = item.number;
        });
      },
      deep: true,
      immediate: true,
    },
  },
  methods: {
    handleEmit(val) {
      if (val) {
        this.$refs.changeMachineForm.validate((valid) => {
          if (valid) {
            this.$emit("receive", this.title, 0, this.form);
            this.show = false;
          }
        });
      } else {
        this.$emit("receive", this.title, 0);
      }
    },
    itemMachichange(row) {
      if (this.workGroup == "POSTPRINT" && this.checked) {
        this.form.workSheet.forEach((item) => {
          if (item.processName === row.processName) {
            this.$set(item, "newMachId", row.newMachId);
          }
        });
      }
      checkPlane([row], row.machId);
    },
    mainMachiChange(id) {
      if (this.workGroup === "PRINT") {
        checkPrintColor(this.selections, id);
      }
      checkPlane(this.selections, id);
    },
    async getMachines() {
      if (this.workGroup === "PREPRESS") {
        const res = await getWorkPre();
        if (res.success) {
          const { content } = res.data;
          if (content.length > 0) {
            content.unshift({
              name: "设备",
              workEndTime: "产能空闲",
              disabled: true,
            });
            this.machines = content;
          } else {
            this.machines = [];
          }
        }
      }
      if (this.workGroup === "CUTTING") {
        const res = await getWorkCut();
        if (res.success) {
          const { content } = res.data;
          if (content.length > 0) {
            content.unshift({
              name: "设备",
              workEndTime: "产能空闲",
              disabled: true,
            });
            this.machines = content;
          } else {
            this.machines = [];
          }
        }
      }
      if (this.workGroup === "CORRUGATED") {
        const res = await getWorkCorrugated();
        if (res.success) {
          console.log(res.data.content, "CORRUGATED");
          const { content } = res.data;
          if (content.length > 0) {
            content.unshift({
              name: "设备",
              workEndTime: "产能空闲",
              disabled: true,
            });
            this.machines = content;
          } else {
            this.machines = [];
          }
        }
      }
      if (this.workGroup === "PRINT") {
        const res = await getWorkPrint();
        if (res.success) {
          const { content } = res.data;
          if (content.length > 0) {
            content.unshift({
              name: "设备",
              workEndTime: "产能空闲",
              disabled: true,
            });
            this.machines = content;
          } else {
            this.machines = [];
          }
        }
      }
      if (this.workGroup === "POSTPRINT" || this.workGroup === "FORMING") {
        const arr = this.form.workSheet.map((item) => {
          return item.processId;
        });
        const res = await getWorkPost(arr);
        if (res.success) {
          const { content } = res.data;
          if (content.length > 0) {
            content.unshift({
              name: "设备",
              workEndTime: "产能空闲",
              disabled: true,
            });
            this.machines = content;
          } else {
            this.machines = [];
          }
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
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
<style lang="scss">
.select-machine-name,
.select-machine-workEndTime {
  display: inline-block;
  width: 135px;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
</style>
