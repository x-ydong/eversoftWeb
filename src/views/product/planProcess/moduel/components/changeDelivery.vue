<template>
  <!-- 变更交期 -->
  <el-dialog
    title="交期变更"
    class="change-delivery-dialog"
    append-to-body
    :visible.sync="show"
    width="400px"
  >
    <div class="change-delivery">
      <el-form ref="form" label-width="100px" :model="form" inline :rules="rules">
        <el-form-item prop="workCode" label="工单号">
          <el-input v-model="form.workCode" style="width:220px" readonly />
        </el-form-item>
        <el-form-item prop="prodName" label="产品名称">
          <el-tooltip class="item" effect="dark" :content="form.prodName" placement="top-start">
            <el-input v-model="form.prodName" style="width:220px" readonly placeholder="" />
          </el-tooltip>
        </el-form-item>
        <el-form-item prop="deliveryTime" label="原交期">
          <el-input v-model="form.deliveryTime" style="width:220px" readonly placeholder="" />
        </el-form-item>
        <el-form-item prop="newDelivery" label="新交期">
          <el-date-picker
            v-model="form.newDelivery"
            type="datetime"
            placeholder="请输入新交期"
            value-format="yyyy-MM-dd HH:mm:ss"
          />
        </el-form-item>
      </el-form>
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button type="text" @click="show = false">
        取消
      </el-button>
      <el-button
        type="primary"
        @click="handleEmit()"
      >
        确定
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { newDelivery } from '@/api/production/plan'

export default {
  props: {
    showChangeDelivery: {
      type: Boolean,
      required: true
    },
    changeDeliveryData: {
      type: Object,
      required: true
    }
  },
  data() {
    const validNew = (rule, value, callback) => {
      if (new Date(value).getTime() < new Date(this.form.deliveryTime).getTime()) {
        callback(new Error('新交期不能晚于原交期'))
      } else {
        callback()
      }
    }
    return {
      form: {
        id: '',
        newDelivery: ''
      },
      rules: {
        newDelivery: [
          { required: true, message: '新交期不能为空', trigger: 'blur' }
          // { validator: validNew, trigger: 'blur' }
        ]
      }
    }
  },
  computed: {
    show: {
      get() {
        return this.showChangeDelivery
      },
      set(val) {
        this.$emit('update:showChangeDelivery', val)
      }
    }
  },
  watch: {
    changeDeliveryData: {
      handler(val) {
        Object.assign(this.form, JSON.parse(JSON.stringify(val)))
      }
    }
  },
  methods: {
    handleEmit() {
      this.$refs.form.validate(async valid => {
        if (valid) {
          const res = await newDelivery(this.form.newDelivery, this.form.workId)
          if (res.success) {
            this.$message({
              message: '变更成功',
              type: 'success'
            })
            this.show = false
            this.$emit('refresh')
          }
        }
      })
    }
  }
}
</script>

<style lang='scss' scoped>
.change-delivery-dialog {
 ::v-deep .el-dialog__body {
     padding-top: 5px;
 }

}
</style>
