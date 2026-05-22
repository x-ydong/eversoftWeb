<template>
  <el-dialog append-to-body :close-on-click-modal="false" :before-close="crud.cancelCU" :visible="crud.status.cu > 0"
    :title="crud.status.title" width="660px">
    <el-form ref="form" :model="form" :rules="rules" size="small" label-width="100px" inline>
      <el-form-item label="编码类别" prop="type">
        <el-select v-model="form.type" clearable placeholder="请选择" @change="typeChange">
          <el-option v-for="item in codeTypes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="编码前缀" prop="prefix">
        <el-input v-model="form.prefix" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="编码规则" prop="rule">
        <el-select v-model="form.rule" clearable placeholder="请选择" @change="changeRule">
          <el-option v-for="item in codeRules" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="自增编码长度" prop="length">
        <el-input-number v-model="form.length" :min="1" :max="10" />
      </el-form-item>
      <el-form-item label="业务类别" prop="businessTypes" v-if="codeType === 'PRODUCTION'">
        <el-select v-model="form.businessTypes" multiple clearable placeholder="请选择" style="width:470px">
          <el-option v-for="item in businessTypes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <div style="display:flex;justify-content: space-between;width: 98%;">
        <el-form-item label="编码格式">
          <label>{{ codeMantissa }} </label>
        </el-form-item>
        <el-form-item label="编码立账日" prop="openAccountDay">
          <el-input :disabled="form.rule != 'yyMM'" v-model="form.openAccountDay" placeholder="请输入"  type="number"/>
        </el-form-item>
      </div>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="crud.cancelCU">
        取消
      </el-button>
      <el-button :loading="crud.status.cu === 2" type="primary" @click="crud.submitCU">
        确认
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import EnumInterface from '@/api/enum'
import { form } from '@crud/crud'
import CRUD from '@crud/crud'
const defaultForm = {
  id: null,
  type: null,
  length: null,
  prefix: null,
  openAccountDay: null,
  rule: 'yyMM',
  businessTypes: []
}
export default {
  mixins: [form(defaultForm)],
  data() {
    return {
      businessTypes: [],
      codeTypes: [],
      codeRules: [
        {
          id: 1,
          label: '年',
          value: 'yy'
        },
        {
          id: 2,
          label: '年月',
          value: 'yyMM'
        },
        {
          id: 3,
          label: '年月日',
          value: 'yyMMdd'
        }
      ],
      codeType:'',
      rules: {
        name: [
          { required: true, message: '请输入名称', trigger: 'blur' }
        ],
        jobSort: [
          { required: true, message: '请输入序号', trigger: 'blur', type: 'number' }
        ]
      }
    }
  },
  computed: {
    codeMantissa() {
      const codeMantissa = '0000000000'
      return this.form.prefix + this.form.rule + codeMantissa.slice(0, this.form.length)
    }

  },
  methods: {
    [CRUD.HOOK.beforeToCU](crud) {
      EnumInterface.queryCodeType().then(res => {
        if (res.success) {
          this.codeTypes = this.initArray(res.data)
        }
      })
      EnumInterface.queryBusinessType().then(res => {
        if (res.success) {
          this.businessTypes = this.initArray(res.data)
          console.log(this.businessTypes)
        }
      })
    },
    // 更改编码规则
    changeRule(val) {
      if (val != 'yyMM') {
        this.form.openAccountDay = null;
      }
    },
    // 编码类别
    typeChange(e) {
      this.codeType = e
    },

    // 拼接数组
    initArray(data) {
      const e = data
      const list = []
      // 拆分枚举，拼接成数组
      for (const key in e) {
        const obj = {}
        obj.value = key
        obj.label = e[key]
        list.push(obj)
      }
      return list
    }

  }

}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: center !important;
}
</style>
