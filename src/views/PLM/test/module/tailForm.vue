<template>
  <!-- 项目跟踪 -->
  <el-dialog
    class="tailForm"
    :visible.sync="show"
    width="750px"
    top="15vh"
    lock-scroll
    :close-on-click-modal="false"
  >
    <el-form
      ref="splitForm"
      class="split-form"
      :model="splitForm"
      label-width="100px"
      inline
    >
      <el-form-item label="项目类别" prop="customerName">
        <el-input
          v-model="splitForm.businessDesc"
          style="width: 200px"
          readonly
        />
      </el-form-item>
      <el-form-item label="成品名称" prop="prodName">
        <el-input v-model="splitForm.prodName" style="width: 200px" readonly />
      </el-form-item>
      <el-form-item label="成品数量" prop="prodNum">
        <el-input v-model="splitForm.prodNum" style="width: 200px" readonly />
      </el-form-item>
      <el-form-item label="成品尺寸" prop="prodSize">
        <el-input v-model="splitForm.prodSize" style="width: 200px" readonly />
      </el-form-item>
      <el-form-item label="测试备注" prop="testRemark">
        <el-input
          v-model="splitForm.testRemark"
          readonly
          style="width:513px"
        />
      </el-form-item>
    </el-form>
    <hr style="margin:30px 0;color:#ccc">
    <el-form
      ref="compileForm"
      class="split-form"
      :model="compileForm"
      label-width="100px"
      :rules="rules"
      inline
    >
      <el-form-item label="完成数量" prop="finishNum">
        <el-input v-model="compileForm.finishNum" style="width: 200px" />
      </el-form-item>
      <el-form-item label="损耗数量" prop="lossNum">
        <el-input v-model="compileForm.lossNum" style="width: 200px" />
      </el-form-item>
      <el-form-item label="完成人" prop="finisherId">
        <el-select
          v-model="compileForm.finisherId"
          clearable
          filterable
          placeholder="请选择完成人"
          class="filter-item"
        >
          <el-option
            v-for="item in designers"
            :key="item.key"
            :label="item.username"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="完成备注" prop="remark">
        <el-input v-model="compileForm.remark" style="width:513px" />
      </el-form-item>
    </el-form>
    <footer class="foter">
      <el-button type="primary" @click="perform('compileForm')">完成</el-button>
      <el-button @click="showCancel">取消</el-button>
    </footer>
  </el-dialog>
</template>

<script>
import desApi from '@/api/plm/des.js'
export default {
  props: {
    tailFormFlag: {
      type: Boolean,
      required: true
    },
    tailForm: {
      type: Object,
      required: true
    },
    designers: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      splitForm: {},
      compileForm: {
        // 完成数量
        finishNum: null,
        // 损耗数量
        lossNum: null,
        // 完成人ID
        finisherId: null,
        // 完成备注
        remark: null,
        // 枚举类型
        progress: 'TEST',
        projectPartId: null
      },
      /* 必填项校验 */
      rules: {
        finishNum: [{ required: true, message: '请输入完成数量', trigger: 'blur' }],
        finisherId: [{ required: true, message: '请选择完成人', trigger: 'blur' }]
      },
      // 印色
      colorArr: []
    }
  },
  computed: {
    show: {
      get() {
        return this.tailFormFlag
      },
      set(val) {
        this.$emit('update:tailFormFlag', val)
      }
    }
  },
  watch: {
    tailForm: {
      handler(val) {
        this.splitForm = JSON.parse(JSON.stringify(val))
      }
    },
    tailFormFlag(val) {
      if (val === false) {
        this.compileForm = {
        // 完成数量
          finishNum: null,
          // 损耗数量
          lossNum: null,
          // 完成人ID
          finisherId: null,
          // 完成备注
          remark: null,
          // 枚举类型
          progress: 'TEST',
          projectPartId: null
        }
      }
    }
  },
  methods: {
    // 取消关闭
    showCancel() {
      this.show = false
    },
    // 完成
    perform(formName) {
      this.$refs[formName].validate(async(valid) => {
        if (valid) {
          this.compileForm.projectPartId = this.tailForm.id
          this.$parent.accomplish(this.compileForm)
        } else {
          /* console.log('error submit!!') */
          return false
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.tailForm {
  ::v-deep.el-dialog__body {
    padding-top: 0;
  }
  .split-form {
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
  .foter {
    text-align: center;
    margin-top: 10px;
  }
}
</style>
