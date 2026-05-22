<template>
  <!-- 拆分弹窗 -->
  <el-dialog
    class="split-dialog"
    append-to-body
    title="任务拆分"
    :visible.sync="show"
    width="60%"
    top="30vh"
    :close-on-click-modal="false"
  >
    <el-form ref="splitForm" class="split-form" :model="splitForm" :rules="splitRules" label-width="1px">
      <el-table
        :data="splitForm.data"
        :header-cell-style="{'text-align':'center'}"
        :cell-style="{'text-align':'center'}"
      >
        <el-table-column label="工单号" prop="workCode" />
        <el-table-column label="产品名" prop="prodName" />
        <el-table-column label="部件名" prop="partName" />
        <el-table-column label="工艺名" prop="processDesc" />
        <el-table-column label="任务数" prop="number" />
        <el-table-column label="拆分数量">
          <template slot-scope="scope">
            <el-form-item label="" style="margin:0" :prop="'data.'+scope.$index + '.splitNumber'" :rules="splitRules.splitNumber">
              <el-input v-model.number="scope.row.splitNumber" />
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column label="剩余数量" prop="surplus" />
      </el-table>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="show = false">取 消</el-button>
      <el-button type="primary" @click="planSplit">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  props: {
    showSplit: {
      type: Boolean,
      required: true
    },
    splitData: {
      type: Array,
      required: true
    }
  },
  data() {
    const _that = this
    // 拆分校验
    const validSplitNumber = (rule, value, callback) => {
      const idx = rule.field.split('.')[1]
      if (isNaN(value)) {
        callback(new Error('请输入正整数'))
      } else if (Number(value) === 0) {
        callback(new Error('拆分数量不能为0'))
      } else {
        _that.splitForm.data[idx].splitNumber = Number(value)
        if (_that.splitForm.data[idx].splitNumber > _that.splitForm.data[idx].number) {
          callback(new Error('不能超过任务数'))
        } else {
          _that.splitForm.data[idx].surplus = _that.splitForm.data[idx].number - _that.splitForm.data[idx].splitNumber
          callback()
        }
      }
    }
    return {
      splitForm: {
        data: []
      },
      splitRules: {
        splitNumber: [
          {
            required: true, message: '拆分数量不能为空', trigger: 'blur'
          },
          {
            validator: validSplitNumber, trigger: 'blur'
          }
        ]
      },
      flag: false
    }
  },
  computed: {
    show: {
      get() {
        return this.showSplit
      },
      set(val) {
        this.$emit('update:showSplit', val)
      }
    }
  },
  watch: {
    splitData: {
      handler(val) {
        this.splitForm.data = JSON.parse(JSON.stringify(val))
        this.flag = false
      }
    }
  },
  methods: {
    planSplit() {
      if (this.flag) {
        return
      }
      this.$refs.splitForm.validate(valid => {
        if (valid) {
          this.flag = true
          this.$emit('handleSplit', 0, this.splitForm.data)
        }
      })
    }
  }
}
</script>

<style lang='scss' scoped>
.split-dialog {
    ::v-deep.el-dialog__body {
        padding-top: 0;
    }
    .split-form{
    ::v-deep tbody {
        td {
        padding: 0;
        .cell {
            padding: 10px 0;
            .el-input__inner {
            height: 23px;
            }
            .el-form-item__error {
            top: 86%;
            }
        }
        }
    }
    }
}

</style>
