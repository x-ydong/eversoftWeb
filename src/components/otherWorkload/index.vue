<template>
  <!-- 其他工作量表单 -->
  <el-dialog class="dialog-other-workload" :visible.sync="isShow" width="30%">
    <div class="other-workload">
      <div class="otherworkload-title">
        其他工作量录入
      </div>
      <div class="otherworkload-form">
        <el-form
          ref="otherworkForm"
          :rules="rules"
          :model="form"
          label-width="90px"
        >
          <el-form-item style="width:500px" label="工作时间:" prop="workTime">
            <el-date-picker
              v-model="form.workTime"
              style="width:410px"
              value-format="yyyy-MM-dd HH:mm:ss"
              type="datetimerange"
              range-separator="至"
              start-placeholder="请选择开始时间"
              end-placeholder="请选择结束时间"
            />
          </el-form-item>
          <el-form-item
            style="width:500px"
            label="工作内容:"
            prop="workContentId"
          >
            <el-select
              v-model="form.workContentId"
              style="width:410px"
              placeholder="请选择工作内容"
            >
              <el-option
                v-for="item in workContents"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item style="width:500px" label=" " prop="priceType">
            <el-radio v-model="form.priceType" label="0">计时</el-radio>
            <el-radio v-model="form.priceType" label="1">计件</el-radio>
          </el-form-item>
          <el-form-item style="width:500px" label="数量/小时:" prop="finish">
            <el-input
              v-model="form.finish"
              type="number"
              placeholder="请输入数量/小时"
            />
          </el-form-item>
          <el-form-item style="width:500px" label="工价:" prop="workPrice">
            <el-input
              v-model="form.workPrice"
              type="number"
              placeholder="请输入工价"
            />
          </el-form-item>
          <el-form-item style="width:500px" label="金额:" prop="price">
            <el-input
              v-model="form.price"
              readonly
              placeholder="金额将自动计算"
            >
              <span slot="suffix">元</span>
            </el-input>
          </el-form-item>
          <el-form-item style="width:500px" label="设备:" prop="machId">
            <el-select
              v-model="form.machId"
              style="width:410px"
              placeholder="请选择设备"
            >
              <el-option
                v-for="item in machines"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item style="width:500px" label=" " prop="workContent">
            <el-input
              v-model="form.workContent"
              type="textarea"
              placeholder="工作内容"
            />
          </el-form-item>
          <el-form-item style="width:500px" label="操作人员:" prop="peopleArr">
            <el-tooltip
              class="item"
              effect="light"
              content="操作人员最多7个"
              placement="left-start"
              :disabled="form.peopleArr.length < 7"
            >
              <el-select
                v-model="form.peopleArr"
                multiple
                style="width:410px"
                placeholder="请选择对应的报工人员"
                @change="peoplesChange"
              >
                <el-option
                  v-for="item in operators"
                  :key="item.id"
                  :label="item.username"
                  :value="item.id"
                  :disabled="form.peopleArr.length > 6"
                />
              </el-select>
            </el-tooltip>
          </el-form-item>
        </el-form>
      </div>
      <div class="otherworkload-bottom">
        <el-button type="info" plain @click="saveOtherRecord">保存</el-button>
        <el-button type="info" plain @click="isShow = false">关闭</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script>
import { getWorkContents, saveOtherRecord } from '@/api/production/mes-after'

export default {
  name: 'OtherWorkload',
  props: {
    machines: {
      type: Array
    },
    operators: {
      type: Array,
      required: true
    },
    workGroup: {
      type: String,
      required: true
    }
  },
  data() {
    const _that = this
    const validNumber = (rules, value, callback) => {
      const reg = /(^0\.[0-9]{1,2}$)|(^[1-9]\d*(\.[0-9]{1,2})?$)/
      if (!reg.test(Number(value))) {
        callback(new Error('数量/小时格式不对'))
      } else {
        callback()
      }
    }
    const validWorkPrice = (rules, value, callback) => {
      const reg = /(^0\.[0-9]{1,2}$)|(^[1-9]\d*(\.[0-9]{1,2})?$)/
      if (!reg.test(Number(value))) {
        callback(new Error('工价格式不对'))
      } else {
        _that.form.workPrice = Number(value)
        callback()
      }
    }
    return {
      form: {
        other: false,
        workTime: [],
        workGroup: '',
        workBegin: '',
        workEnd: '',
        workContentId: '',
        priceType: '0',
        finish: '',
        workPrice: '',
        price: '',
        machId: '',
        workContent: '',
        peopleArr: [],
        people: '',
        deputyPeoples: []
      },
      rules: {
        workTime: [
          { required: true, message: '工作时间不能为空', trigger: 'blur' }
        ],
        // workContentId: [
        //   { required: true, message: '工作内容不能为空', trigger: 'blur' }
        // ],
        finish: [
          { required: true, message: '数量/小时不能为空', trigger: 'blur' },
          { validator: validNumber, trigger: 'blur' }
        ],
        workPrice: [
          { required: true, message: '工价不能为空', trigger: 'blur' },
          { validator: validWorkPrice, trigger: 'blur' }
        ],
        machId: [{ required: true, message: '设备不能为空', trigger: 'blur' }],
        peopleArr: [
          { required: true, message: '操作员不能为空', trigger: 'blur' }
        ]
      },
      workContents: [],
      isShow: false
    }
  },
  watch: {
    'form.workTime': {
      handler(val) {
        this.form.workBegin = val[0]
        this.form.workEnd = val[1]
      },
      deep: true
    },
    'form.workPrice'(val) {
      if (!isNaN(val * 1) && !isNaN(this.form.finish * 1)) {
        this.form.price = val * this.form.finish
      } else {
        this.form.price = 0
      }
    },
    'form.finish'(val) {
      if (!isNaN(val * 1) && !isNaN(this.form.workPrice * 1)) {
        this.form.price = val * this.form.workPrice
      } else {
        this.form.price = 0
      }
    }
  },
  mounted() {
    this.getWorkContents()
  },
  methods: {
    // 获取工作内容
    async getWorkContents() {
      const res = await getWorkContents()
      if (res.success) this.workContents = res.data.content
    },
    // 操作工改变
    peoplesChange(val) {
      this.form.people = val[0]
      this.form.deputyPeoples = val.slice(1)
    },
    // 保存其他工作量
    saveOtherRecord() {
      this.$refs.otherworkForm.validate(async(val, obj) => {
        if (val) {
          this.form.other = true
          this.form.workGroup = this.workGroup
          const res = await saveOtherRecord(this.form)
          if (res.success) {
            this.$message({
              message: '保存成功！',
              type: 'success'
            })
            this.isShow = false
          }
        }
      })
    }
  }
}
</script>
<style lang='scss'>
  /* 消息提示 */
.el-message .el-icon-success {
  font-size: 20px !important;
}
</style>
<style lang="scss" scoped>
::v-deep .el-dialog {
  min-width: 576px;
}
::v-deep .el-dialog__header {
  padding: 5px 20px;
}
::v-deep .el-dialog__body {
  padding-top: 0 !important;
}
.other-workload {
  background-color: #fff;
  .otherworkload-title {
    padding: 8px 0 15px 0;
    font-size: 16px;
    font-weight: bold;
  }

  .otherworkload-bottom {
    display: flex;
    justify-content: center;
    .el-button:first-child {
      margin-right: 20px;
    }
  }
}
</style>
