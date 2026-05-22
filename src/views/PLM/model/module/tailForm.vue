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
      <el-form-item label="项目单号" prop="code">
        <el-input v-model="splitForm.code" style="width: 200px" readonly />
      </el-form-item>
      <el-form-item label="业务类别" prop="customerName">
        <el-input
          v-model="splitForm.businessDesc"
          style="width: 200px"
          readonly
        />
      </el-form-item>
      <el-form-item label="成品名称" prop="prodName">
        <el-input v-model="splitForm.prodName" style="width: 200px" readonly />
      </el-form-item>
      <el-form-item label="成品尺寸" prop="prodSize">
        <el-input v-model="splitForm.prodSize" style="width: 200px" readonly />
      </el-form-item>
      <el-form-item label="部件名称" prop="partName">
        <el-input v-model="splitForm.partName" style="width: 200px" readonly />
      </el-form-item>
      <el-form-item v-show="splitForm.businessDesc!=='包装'" label="页数" prop="partPage">
        <el-input v-model="splitForm.partPage" style="width: 200px" readonly />
      </el-form-item>
      <el-form-item
        :label="splitForm.printFace === 0 ? '印色' : '正面印色'"
        prop="formingNameList"
      >
        <el-select
          v-model="splitForm.frontC"
          :disabled="true"
          multiple
          style="width: 200px"
        >
          <el-option
            v-for="ele in colorArr"
            :key="ele.key"
            :label="ele.name"
            :value="ele.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        v-show="splitForm.printFace === 1"
        label="反面印色"
        prop="formingNameList"
      >
        <el-select
          v-model="splitForm.backC"
          :disabled="true"
          multiple
          style="width: 200px"
        >
          <el-option
            v-for="ele in colorArr"
            :key="ele.key"
            :label="ele.name"
            :value="ele.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="拼版尺寸" prop="proofingRemark">
        <el-input
          v-model="splitForm.transPlateSize"
          readonly
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item label="拼数" prop="proofingRemark">
        <el-input
          v-model="splitForm.transPnum"
          readonly
          style="width: 200px"
        />
      </el-form-item>
      <el-form-item label="打样备注" prop="proofingRemark">
        <el-input
          v-model="splitForm.proofingRemark"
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
        <el-input v-model="compileForm.finishNum" oninput="value=value.replace(/[^\d]/g,'')" style="width: 200px" />
      </el-form-item>
      <el-form-item label="设备" prop="proofingMachineId">
        <el-select v-model="compileForm.proofingMachineId" style="width: 200px">
          <el-option
            v-for="ele in proofingMachineSelect"
            :key="ele.key"
            :label="ele.name"
            :value="ele.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        :label="splitForm.printFace === 0 ? '印色' : '正面印色'"
        prop="frontC"
      >
        <el-select v-model="compileForm.frontC" multiple style="width: 200px">
          <el-option
            v-for="ele in colorArr"
            :key="ele.key"
            :label="ele.name"
            :value="ele.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        v-show="splitForm.printFace === 1"
        label="反面印色"
        prop="backC"
      >
        <el-select v-model="compileForm.backC" multiple style="width: 200px">
          <el-option
            v-for="ele in colorArr"
            :key="ele.key"
            :label="ele.name"
            :value="ele.id"
          />
        </el-select>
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
        // 完成人ID
        finisherId: null,
        // 完成备注
        remark: null,
        // 正面印色
        frontC: [],
        // 反面印色
        backC: [],
        // 打样设备
        proofingMachineId: null,
        // 枚举类型
        progress: 'PROOFING',
        projectPartId: null
      },
      /* 必填项校验 */
      rules: {
        finishNum: [{ required: true, message: '请输入完成数量', trigger: 'blur' }],
        finisherId: [{ required: true, message: '请选择完成人', trigger: 'change' }]
      },
      // 印色
      colorArr: [],
      // 打样设备
      proofingMachineSelect: []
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
        this.compileForm.frontC = this.splitForm.transFrontC
        this.compileForm.backC = this.splitForm.transBackC
        this.compileForm.proofingMachineId = this.splitForm.transPlateSizeProofingMachineId
      }
    },
    tailFormFlag(val) {
      if (val === false) {
        this.compileForm = {
          // 完成数量
          finishNum: null,
          // 完成人ID
          finisherId: null,
          // 完成备注
          remark: null,
          // 打样设备
          proofingMachineId: null,
          // 枚举类型
          progress: 'PROOFING',
          projectPartId: null
        }
      }
    }
  },
  created() {
    this.colorGet()
    this.getProofingMachine()
  },
  methods: {
    async colorGet() {
      // 印色请求
      const res = await desApi.getColor()
      if (res.success) {
        this.colorArr = res.data.content
      }
    },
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
          console.log('error submit!!')
          return false
        }
      })
    },
    // 获取打样设备
    async getProofingMachine() {
      const res = await desApi.getProofingMachine()
      if (res.success) {
        this.proofingMachineSelect = res.data.content
      }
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
