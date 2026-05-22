<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :before-close="crud.cancelCU"
    :visible="crud.status.cu > 0"
    :title="crud.status.title"
    width="600px"
  >
    <el-form
      ref="form"
      :model="form"
      size="small"
      label-width="100px"
      inline
      :rules="rule"
    >
      <el-form-item prop="month" label="工作月份">
        <el-date-picker
          v-model="form.month"
          type="monthrange"
          unlink-panels
          :editable="false"
          range-separator="至"
          start-placeholder="开始月份"
          end-placeholder="结束月份"
          @change="mothChange"
        />
      </el-form-item>
      <div class="begin-end">
        <el-form-item label="工作时间" prop="beginTime">
          <el-time-picker
            v-model="form.beginTime"
            value-format="HH:mm:ss"
            placeholder="开始时间"
          />
        </el-form-item>
        <div class="range-separator">至</div>
        <el-form-item prop="endTime">
          <el-time-picker
            v-model="form.endTime"
            value-format="HH:mm:ss"
            placeholder="结束时间"
          />
        </el-form-item>
      </div>
      <el-form-item label="绑定机台" prop="machIds">
        <el-select
          v-model="form.machIds"
          style="width:374px"
          multiple
          placeholder="选择机器"
          filterable
          clearable
          @visible-change="getMachine"
        >
          <el-option
            v-for="item in machineOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
            :disabled="!item.enabled"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="绑定人员" prop="operatorIds">
        <el-select
          v-model="form.operatorIds"
          style="width:374px"
          multiple
          placeholder="选择绑定人员"
          filterable
          clearable
          @visible-change="getWorkPeople"
        >
          <el-option
            v-for="item in operator"
            :key="item.id"
            :label="item.username"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="追溯码" >
        <el-input v-model="form.code" disabled>

        </el-input>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="crud.cancelCU">
        取消
      </el-button>
      <el-button
        :loading="crud.status.cu === 2"
        type="primary"
        @click="crud.submitCU"
      >
        确认
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { parseTime } from '@/utils/index'
import { form } from '@crud/crud'
import CRUD from '@crud/crud'
import { queryAll } from '@/api/base/machine'
import { getWorkPeople } from '@/api/system/user'

const defaultForm = {
  id: null,
  beginMonth: null,
  beginTime: null,
  endMonth: null,
  endTime: null,
  beginYear: null,
  endYear: null,
  month: null,
  machIds: [],
  operatorIds: []
}
export default {
  mixins: [form(defaultForm)],
  data() {
    return {
      machineOptions: [],
      operator: [],
      rule: {
        beginTime: [
          { required: true, message: '请选择开始时间', trigger: 'blur' }
        ],
        endTime: [
          { required: true, message: '请选择结束时间', trigger: 'blur' }
        ],
        month: [
          { required: true, message: '请选择工作月份', trigger: 'blur' }
        ],
        machIds: [
          { required: true, message: '请绑定机器', trigger: 'blur' }
        ]

      }
    }
  },
  mounted() {
    this.getMachine()
  },
  methods: {
    [CRUD.HOOK.beforeToAdd](crud, form) {
      this.form.beginMonth = null
      this.form.endMonth = null
      this.form.beginYear = null
      this.form.endYear = null
      this.form.month = []
    },
    [CRUD.HOOK.beforeToEdit](crud, form) {
      this.form.month = [
        form.beginYear + '-' + form.beginMonth,
        form.endYear + '-' + form.endMonth
      ]
    },
    [CRUD.HOOK.afterToCU]() {
      this.getWorkPeople()
    },
    mothChange(val) {
      if (val) {
        this.form.beginMonth = Number(parseTime(val[0], '{m}'))
        this.form.endMonth = Number(parseTime(val[1], '{m}'))
        this.form.beginYear = Number(parseTime(val[0], '{y}'))
        this.form.endYear = Number(parseTime(val[1], '{y}'))
      } else {
        this.form.beginMonth = null
        this.form.endMonth = null
        this.form.beginYear = null
        this.form.endYear = null
      }
    },
    async getMachine() {
      const res = await queryAll()
      if (res.success) {
        this.machineOptions = res.data.content
      }
    },
    // 获取所有车间用户
    async getWorkPeople() {
      const res = await getWorkPeople()
      if (res.success) {
        this.operator = res.data.content
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
::v-deep .el-date-editor {
  width: 374px;
}
.begin-end {
  display: flex;
  align-items: center;
.range-separator {
  margin-right: 10px;
  margin-bottom: 18px;
}
  ::v-deep .el-date-editor {
  width: 170px;
}
}
</style>
