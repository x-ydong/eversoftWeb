<template>
  <div class="app-container">
    <el-form ref="ruleForm" :model="form" :rules="rules" label-width="80px">
      <el-form-item label="原因" prop="resource">
        <el-input type="textarea" v-model="form.resource" :rows="5"></el-input>
      </el-form-item>
    </el-form>
    <span class="dialog-footer">
      <el-button @click="()=>this.$layer.close(layerid)">取 消</el-button>
      <el-button type="primary" @click="submitForm('ruleForm')">确 定</el-button>
    </span>
  </div>
</template>

<script>
import * as purchaseOrderBackApi from '@/api/purchase/orderback'
import bus from '@/utils/bus'
export default {
  name: 'AddReviewOrderBack',
  components: {},
  props: {
    dataId: {
      type: String,
      default: '',
    },
    layerid: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      form: {
        resource: '',
      },
      rules: {
        resource: [{ required: true, message: '请填写原因', trigger: 'blur' }],
      },
    }
  },
  created() {
    this.id = this.dataId
  },
  destroyed() {},
  mounted() {},
  watch: {},
  methods: {
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          const params = { id: this.dataId }
          purchaseOrderBackApi
            .purchaseOrderBackInvalid(params)
            .then((res) => {
              if (res.success) {
                this.showMessage('成功', '作废成功', 'success')
                this.$layer.close(this.layerid)
                bus.$emit('refresh')
              }
            })
            .catch(() => {})
        } else {
          return false
        }
      })
    },
    showMessage(_title, _message, _type) {
      this.$notify({
        title: _title,
        message: _message,
        type: _type,
      })
    },
  },
}
</script>
<style lang="scss" scoped>
.dialog-footer {
  float: right;
}
</style>
