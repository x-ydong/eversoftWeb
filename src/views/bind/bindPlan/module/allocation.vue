<template>
  <el-dialog
    class="change-machine-dialog"
    append-to-body
    :visible.sync="show"
    width="1000px"
  >
    <div class="change-machine-title">
      {{ title }}
    </div>
    <el-form ref="changeMachineForm" :model="form" :rules="rules">
      <el-form-item prop="bindPeopleId">
        <el-select
          v-model="form.bindPeopleId"
          placeholder="请选择组装工"
          @change="bindPeopleIdChange"
        >
          <el-option
            v-for="item in bindPeoples"
            :key="item.id"
            :label="item.username"
            :value="item.id"
          >
            <el-tooltip :content="item.username" placement="top-start">
              <div class="select-machine-name">{{ item.username }}</div>
            </el-tooltip>
            <el-tooltip :content="item.gmtModified" placement="top-start">
              <div class="select-machine-workEndTime">
                {{ item.gmtModified }}
              </div>
            </el-tooltip>
          </el-option>
        </el-select>
      </el-form-item>
      <el-table :data="form.magnetonData">
        <el-table-column align="center" label="组装单号" prop="bindCode" />
        <el-table-column align="center" label="工艺" prop="processName" />
        <el-table-column align="center" label="剩余任务数" prop="number" />
        <el-table-column align="center" label="分配任务数">
          <template slot-scope="scope">
            <el-form-item
              class="splitNumber-form-item"
              :prop="`magnetonData.${scope.$index}.splitNumber`"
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
      </el-table>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button type="text" @click="handleEmit(0)"> 取消 </el-button>
      <el-button type="primary" @click="handleEmit(1)"> 完成 </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { queryByProcessId } from '@/api/base/machine'
export default {
  name: 'ChangeMachine',
  props: {
    title: {
      type: String,
      default: '机台调度'
    },
    workGroup: {
      type: String
    },
    showChangeMachine: {
      type: Boolean,
      required: true
    },
    // 要调度的数据
    selections: {
      type: Array,
      required: true
    },
    // 组装工
    bindPeoples: {
      type: Array,
      required: true
    }
  },
  data() {
    const valid = (rule, value, callback) => {
      // const reg = /(^0\.[0-9]{1,2}$)|(^[1-9][0-9]*(\.[0-9]{1,2})?$)/整数或小数
      const reg = /^[1-9][0-9]*$/
      const val = Number(value)
      if (isNaN(val)) {
        callback(new Error('请输入整数'))
      } else {
        const idx = rule.field.split('.')[1]
        const row = this.form.magnetonData[idx]
        if (!reg.test(val)) {
          callback(new Error('请输入整数'))
        } else if (val > row.surplus) {
          callback(new Error('不能超过剩余任务数'))
        } else {
          row.splitNumber = val
          callback()
        }
      }
    }
    return {
      form: {
        bindPeopleId: '',
        magnetonData: []
      },
      rules: {
        splitNumber: [
          {
            required: true,
            message: '请输入数量',
            trigger: 'blur'
          }
        ],
        bindPeopleId: [
          {
            required: true,
            message: '组装工不能为空',
            trigger: 'blur'
          }
        ]
      }
    }
  },
  computed: {
    show: {
      get() {
        return this.showChangeMachine
      },
      set(val) {
        this.$emit('update:showChangeMachine', val)
      }
    }
  },
  watch: {
    selections: {
      async handler(val) {
        const arr = JSON.parse(JSON.stringify(val))
        this.form.magnetonData = arr
        this.form.magnetonData.forEach((item) => {
          // 分配任务数默认等于剩余任务数
          item.splitNumber = item.number || 0
        })
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    handleEmit(val) {
      if (val) {
        this.$refs.changeMachineForm.validate((valid) => {
          if (valid) {
            this.bindPeopleIdChange(this.form.bindPeopleId)
            this.$emit('receive', this.form, true)
            this.show = false
          }
        })
      } else {
        this.$emit('receive', this.form, false)
      }
    },
    bindPeopleIdChange(id) {
      this.form.magnetonData.forEach((item) => {
        item.newBindPeopleId = id
      })
    }
  }
}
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
