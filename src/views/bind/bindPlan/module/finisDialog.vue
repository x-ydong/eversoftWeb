<template>
  <div class="task_list">
    <el-dialog
      :visible.sync="wanChengShow"
      append-to-body
      :close-on-click-modal="false"
      width="450px"
      top="15vh"
      title="组装执行"
    >
      <div class="app-container" style="padding:20px;">
        <el-form ref="finisForm" :rules="rules" :model="form" label-width="95px">
          <el-form-item label="组装单号">
            <span>{{ form.bindCode }}</span>
          </el-form-item>
          <el-form-item label="成品名称">
            <span>{{ form.materialName }}</span>
          </el-form-item>
          <el-form-item label="计划完成">
            <span>{{ form.planNum }}</span>
          </el-form-item>
          <el-form-item label="计划损耗">
            <span>{{ form.planLossNum }}</span>
          </el-form-item>
          <el-form-item label="累计完成">
            <span>{{ form.finishedNum }}</span>
          </el-form-item>
          <el-form-item label="累计损耗">
            <span>{{ form.lossedNum }}</span>
          </el-form-item>
          <el-form-item prop="theFinishNum" label="本次完成数">
            <el-input
              v-model="form.theFinishNum"
              placeholder="输入本次完成数"
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item prop="theLossNum" label="本次损耗">
            <el-input
              v-model="form.theLossNum"
              placeholder="输入本次损耗"
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item prop="finishers" label="完成人">
            <el-select
              v-model="form.finishers"
              style="width: 200px"
              placeholder="请选择"
              multiple
            >
              <el-option
                v-for="item in bindPeoples"
                :key="item.id"
                :label="item.username"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-form>
        <div class="dialog-footer">
          <el-button @click="wanChengShow = false">取 消</el-button>
          <el-button
            type="primary"
            size="mini"
            @click="accomplish"
          >确 定</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import bindPlan from '@/api/bind/bindPlan'
export default {
  props: {
    bindPeoples: {
      type: Array
    }
  },
  data() {
    return {
      form: {},
      wanChengShow: false,
      options: [
        {
          value: '0',
          label: '装箱'
        },
        {
          value: '1',
          label: '入库'
        }
      ],
      rules: {
        theFinishNum: [
          { required: true, message: '请输入本次完成数', trigger: 'blur' }
        ],
        finishers: [{ required: true, message: '请选择完成人', trigger: 'change' }]
      }
    }
  },
  methods: {
    show(data) {
      this.form = data
      this.form.theLossNum = 0
      this.wanChengShow = true
    },
    accomplish() {
      this.$refs.finisForm.validate(async(valid) => {
        if (!valid) {
          return false
        }
        const res = await bindPlan.bindFinish(this.form)
        if (res.success) {
          this.$message({
            showClose: true,
            message: '完工成功',
            type: 'success'
          })

          this.$emit('fetchData')
          this.wanChengShow = false
          this.$refs.finisForm.resetFields()
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.dialog-footer {
  text-align: center;
  margin-top: 20px;
}
</style>
