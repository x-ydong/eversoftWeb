<template>
  <el-dialog
    class="recordback-form"
    title="驳回"
    :visible.sync="show"
    append-to-body
    width="40%"
  >
    <el-form ref="backForm" :rules="rules" :model="form" label-width="120px">
      <el-form-item v-show="type ==='plate'" prop="banFinishNumber" :label="type === 'plate' ? '可驳回版数': '可驳回数量'">
        <el-input v-model.number="form.banFinishNumber" readonly type="number" />
      </el-form-item>
      <el-form-item v-show="type ==='plate'" prop="rejectNumber" :label="type === 'plate' ? '本次驳回版数' :'本次驳回数'">
        <el-input v-model.number="form.banRejectNumber" type="number" />
      </el-form-item>
      <el-form-item prop="finishNumber" :label="type==='after'||type==='print'?'可驳回任务数':'可驳回套数'">
        <el-input v-model.number="form.finishNumber" readonly type="number" />
      </el-form-item>
      <el-form-item :prop=" type === 'plate' ? 'banRejectNumber' :'' " :label="type==='after'||type==='print'?'本次驳回任务数':'本次驳回套数'">
        <el-input v-model.number="form.rejectNumber" type="number" />
      </el-form-item>
      <el-form-item prop="reason" label="驳回原因 ">
        <el-input v-model="form.reason" type="text" />
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="show = false">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { workRecordBack } from '@/api/production/mes-plate'

export default {
  props: {
    showBackForm: {
      type: Boolean,
      required: true
    },
    backFormObj: {
      required: true
    },
    type: {
      type: String,
      default: ''
    }
  },
  data() {
    const validFn = (rule, val, callback) => {
      const reg = /^[1-9][0-9]*$/
      if (rule.field === 'rejectNumber') {
        if (!reg.test(val)) {
          callback(new Error('数量不对'))
        } else if (val > this.form.finishNumber) {
          callback(new Error('不能超过可驳回数'))
        } else {
          callback()
        }
      } else {
        if (!reg.test(val)) {
          callback(new Error('数量不对'))
        } else if (val > this.form.banFinishNumber) {
          callback(new Error('不能超过可驳回数'))
        } else {
          callback()
        }
      }
    }
    return {
      form: {
        banFinishNumber: '',
        banRejectNumber: '',
        finishNumber: '',
        recordId: '',
        rejectNumber: '',
        reason: ''
      },
      rules: {
        rejectNumber: [
          { required: true, message: '不能为空', trigger: 'blur' },
          { validator: validFn, trigger: 'blur' }
        ],
        banRejectNumber: [
          { required: true, message: '不能为空', trigger: 'blur' },
          { validator: validFn, trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    show: {
      get() {
        return this.showBackForm
      },
      set(val) {
        this.$emit('update:showBackForm', val)
      }
    }
  },
  watch: {
    backFormObj: {
      handler(val) {
        console.log(val)
        if (val && val.hasOwnProperty('finish')) {
          this.form.banFinishNumber = val.banFinish
          this.form.finishNumber = val.finish
          this.form.recordId = val.id
        }
        this.$nextTick(() => {
          this.$refs.backForm.clearValidate()
        })
      },
      deep: true
    }
  },
  methods: {
    submit() {
      this.$refs.backForm.validate(async res => {
        if (res) {
          const obj = JSON.parse(JSON.stringify(this.form))
          if (this.type !== 'plate') {
            delete obj.banFinishNumber
            delete obj.banRejectNumber
          }
          const res2 = await workRecordBack(obj)
          if (res2.success) {
            this.show = false
            Object.keys(this.form).forEach(key => {
              this.form[key] = ''
            })
            this.$message({
              message: '驳回成功',
              type: 'success'
            })
            this.$emit('refresh')
          }
        }
      })
    }

  }
}
</script>

<style scoped lang='scss'>
::v-deep .el-dialog__body {
    padding: 0 20px;
}
::v-deep .el-dialog__body {
    padding: 0 20px;
}
.recordback-form {
    font-size: 12px;
    .el-form {
        padding-right: 40px;
    }
}

</style>
