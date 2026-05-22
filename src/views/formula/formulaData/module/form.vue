<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :before-close="crud.cancelCU"
    :visible="crud.status.cu > 0"
    :title="crud.status.title"
  >
    <el-form ref="form" :model="form" :rules="rules" size="small" label-width="120px">
      <el-form-item label="采购内容" prop="purchaseContent">
        <el-input v-model="form.purchaseContent" />
      </el-form-item>
      <el-form-item label="采购类别" prop="purchaseType">
        <el-input v-model="form.purchaseType" type="textarea" :rows="4" />
      </el-form-item>
    </el-form>
    <el-button
      type="primary"
      @click="automaticCompilation"
    >
      自动编制
    </el-button>
    <div slot="footer" class="dialog-footer" style="display: flex; justify-content: center; align-items: center;">
      <el-button :loading="crud.status.cu === 2" type="primary" @click="crud.submitCU">
        确认
      </el-button>
      <el-button @click="crud.cancelCU">
        取消
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import bus from '@/utils/bus'
import { form } from '@crud/crud'
import ColumnConfig from "@/components/ColumnConfig";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import AdvancedForm from "@/components/AdvancedForm";
const defaultForm = {
  id: '',
  code: ''
}
export default {
  components: {
    ColumnConfig,
    AdvancedForm
  },
  mixins: [form(defaultForm)],
  props: {

  },
  data() {
    return {
      rules: {
        supplierTypeId: [
          { required: true, message: '请选择供应商类型', trigger: 'change' }
        ],
        name: [{ required: true, message: '请输入名称', trigger: 'blur' }]
      }
    }
  },
  created() {
  },
  mounted() {
    bus.$on('refresh', this.refresh)
    // this.$parent.getLinkById(this.form.id)
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off('refresh')
  },
  methods: {
    automaticCompilation() {},
    refresh() {
      this.$emit('refresh')
    }

  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>
