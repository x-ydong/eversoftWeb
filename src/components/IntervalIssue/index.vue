<template>
  <!-- 出版周期 -->
  <el-dialog
    custom-class="issue-dialog"
    title="出版周期"
    :visible.sync="show"
    width="50%"
  >
    <div class="interval-issue">
      <el-form ref="form" class="issue-form" :model="form" :rules="rules">
        <el-table
          class="issue-table"
          :data="form.data"
        >
          <el-table-column prop="cycle" label="周期">
            <template v-slot="scope">
              <el-form-item
                :prop="`data.${scope.$index}.cycle`"
                style="margin-bottom:15px"
                :rules="rules.cycle"
              >
                <el-select v-model="scope.row.cycle" placeholder="请选择">
                  <el-option
                    v-for="item in weeks"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </template>
          </el-table-column>
          
          <el-table-column prop="layoutNumber" label="版面数量">
            <template v-slot="scope">
              <el-form-item
                :prop="`data.${scope.$index}.layoutNumber`"
                style="margin-bottom:15px"
                :rules="rules.layoutNumber"
              >
                <el-input v-model.number="scope.row.layoutNumber" type="number" />
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column prop="planPrintNumber" label="计划印数">
            <template v-slot="scope">
              <el-form-item
                :prop="`data.${scope.$index}.planPrintNumber`"
                style="margin-bottom:15px"
                :rules="rules.planPrintNumber"
              >
                <el-input v-model.number="scope.row.planPrintNumber" type="number" />
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column>
            <template slot="header">
              <el-button size="mini" @click="addNew">新增</el-button>
            </template>
            <template slot-scope="scope">
              <el-button
                size="mini"
                style="margin-bottom:17px"
                type="danger"
                @click="delRow(scope)"
              >删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <div class="btn-group">
        <el-button plain @click="submit">确定</el-button>
        <el-button plain @click="show = false">取消</el-button>
      </div>
    </div>

  </el-dialog>
</template>

<script>
export default {
  name: 'IntervalIssue',
  props: {
    showIntervalIssue: {
      type: Boolean,
      required: true
    },
    issueData: {
      type: Array,
      required: true
    }
  },
  data() {
    const valid = (rule, val, callback) => {
      if (!val) {
        callback(new Error(`${rule.field.includes('layoutNumber') ? '版面' : '计划印数'}不能为空`))
      } else {
        callback()
      }
    }
    return {
      form: {
        data: []
      },
      rules: {
        layoutNumber: [{ validator: valid, trigger: 'blur' }],
        planPrintNumber: [{ validator: valid, trigger: 'blur' }]
      },
      weeks: [
        {
          label: '周一',
          value: '1'
        },
        {
          label: '周二',
          value: '2'
        },
        {
          label: '周三',
          value: '3'
        },
        {
          label: '周四',
          value: '4'
        },
        {
          label: '周五',
          value: '5'
        },
        {
          label: '周六',
          value: '6'
        },
        {
          label: '周日',
          value: '7'
        },
        {
          label: '不定期 ',
          value: '0'
        }
      ]
    }
  },
  computed: {
    show: {
      get() {
        return this.showIntervalIssue
      },
      set(val) {
        this.$emit('update:showIntervalIssue', val)
      }
    }
  },
  watch: {
    issueData: {
      handler(val) {
        this.form.data = val
      },
      deep: true
    }
  },
  methods: {
    addNew() {
      if (this.form.data.length === 7) {
        return this.$message({
          message: '最多七天的数据',
          type: 'warning'
        })
      }
      this.form.data.push({
        cycle: '1',
        layoutNumber: 1,
        planPrintNumber: 1
      })
    },
    delRow(scope) {
      this.form.data = this.form.data.filter((item, idx) => scope.$index !== idx)
    },
    submit() {
      if (this.form.data.length === 0) {
        return this.$message({
          message: '请添加数据',
          type: 'warning'
        })
      }
      try {
        let count = 0
        this.weeks.forEach(week => {
          this.form.data.forEach(it => {
            if (week.value === it.cycle) count++
          })
          if (count > 1) {
            throw new Error('周期不能重复')
          } else {
            count = 0
          }
        })
        this.$refs.form.validate(res => {
          if (res) this.$emit('receive', this.form.data)
        })
      } catch (err) {
        this.$message.error(err.message)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
    ::v-deep .el-dialog__header {
        border-bottom: 2px solid rgb(212, 209, 209);
        background-color:#fafafa;

    }

    .interval-issue {
      .btn-group {
        padding-top: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        .el-button:first-child{
          margin-right: 15px;
        }
      }
    }

</style>
