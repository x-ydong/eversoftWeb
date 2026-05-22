<template>
  <!-- 项目跟踪 -->
  <el-dialog
    destroy-on-close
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
      :model="tailForm"
      label-width="100px"
      inline
    >
      <el-form-item label="项目单号" prop="code">
        <el-input v-model="tailForm.code" style="width: 200px" readonly />
      </el-form-item>
      <el-form-item label="业务类别" prop="customerName">
        <el-input
          v-model="tailForm.businessDesc"
          style="width: 200px"
          readonly
        />
      </el-form-item>
      <el-form-item label="成品名称" prop="prodName">
        <el-input v-model="tailForm.prodName" style="width: 200px" readonly />
      </el-form-item>
      <el-form-item label="成品尺寸" prop="prodSize">
        <el-input v-model="tailForm.prodSize" style="width: 200px" readonly />
      </el-form-item>
      <el-form-item label="部件名称" prop="partName">
        <el-input v-model="tailForm.partName" style="width: 200px" readonly />
      </el-form-item>
      <el-form-item v-show="tailForm.businessDesc!=='包装'" label="页数" prop="partPage">
        <el-input v-model="tailForm.partPage" style="width: 200px" readonly />
      </el-form-item>
      <el-form-item
        :label="tailForm.printFace === 0 ? '印色' : '正面印色'"
        prop="formingNameList"
      >
        <el-select v-model="tailForm.frontC" :disabled="true" multiple style="width: 200px">
          <el-option
            v-for="ele in colorArr"
            :key="ele.key"
            :label="ele.name"
            :value="ele.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item
        v-show="tailForm.printFace === 1"
        :disabled="true"
        label="反面印色"
        prop="formingNameList"
      >
        <el-select v-model="tailForm.backC" multiple style="width: 200px">
          <el-option
            v-for="ele in colorArr"
            :key="ele.key"
            :label="ele.name"
            :value="ele.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="设计备注" prop="remark">
        <el-input
          v-model="tailForm.designRemark"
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
      label-width="140px"
      :rules="rules"
      inline
    >
      <el-form-item
        label="印前自动化方案"
        prop="prepressAutoId"
      >
        <el-select v-model="compileForm.prepressAutoId" style="width: 200px">
          <el-option
            v-for="ele in prepressConfig"
            :key="ele.id"
            :label="ele.name"
            :value="ele.id"
          />
        </el-select>
        <el-button icon="el-icon-search" size="mini" @click="lookConfigDetails" />
      </el-form-item>
      <el-form-item label="成品尺寸" prop="prodSize">
        <el-input v-model="compileForm.prodSize" style="width: 200px" />
      </el-form-item>
      <el-form-item v-show="tailForm.businessDesc!=='包装'" label="完成页数" prop="finishPage">
        <el-input v-model="compileForm.finishPage" oninput="value=value.replace(/[^\d]/g,'')" style="width: 200px" />
      </el-form-item>
      <el-form-item
        :label="tailForm.printFace === 0 ? '印色' : '正面印色'"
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
        v-show="tailForm.printFace === 1"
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
      <el-popover
        trigger="click"
      >
        <el-select v-model="file" style="width: 200px" @change="fileChange">
          <el-option
            v-for="ele in fileTypeArr"
            :key="ele.value"
            :label="ele.label"
            :value="ele.value"
          />
        </el-select>
        <el-button icon="el-icon-view" slot="reference" type="success" @click="file=''">查看</el-button>
      </el-popover>
      <el-button type="primary" @click="perform('compileForm')">完成</el-button>
      <el-button style="margin-left:0;" @click="showCancel">取消</el-button>
    </footer>
    <readOnlyForm ref="readOnlyForm" />
  </el-dialog>
</template>

<script>
import { getToken } from '@/utils/auth'
import desApi from '@/api/plm/des.js'
import request from '@/utils/request'
import readOnlyForm from '../../../product/prepressConfig/module/readOnlyForm.vue'
export default {
  components: {
    readOnlyForm
  },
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
    },
    hybridapi: {
      type: String,
      required: true
    },
    prepressConfig: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      compileForm: {
        // 完成页数
        finishPage: null,
        // 完成人ID
        finisherId: null,
        // 完成备注
        remark: null,
        // 正面印色
        frontC: [],
        // 反面印色
        backC: [],
        // 成品尺寸
        prodSize: null,
        progress: 'DESIGN',
        projectPartId: null,
        prepressAutoId: ''
      },
      /* 必填项校验 */
      rules: {
        finisherId: [{ required: true, message: '请选择完成人', trigger: 'blur' }],
        frontC: [{ required: true, message: '请选择印色', trigger: 'change' }],
        prodSize: [{ required: true, message: '请输入成品尺寸', trigger: 'blur' }],
        // prepressAutoId: [{ required: true, message: '请选择印前自动化方案', trigger: 'change' }]
      },
      // 印色
      colorArr: [],
      fileTypeArr: [{ label: '预检文件', value: 'preflight' }, { label: '陷印文件', value: 'trap' }, { label: '报告单文件', value: 'report' }],
      file: ''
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
    },
    headers() {
      return {
        Authorization: getToken(),
        db: sessionStorage.getItem('dbName')
      }
    }
  },
  watch: {
    tailForm: {
      handler(val) {
        if (val.prepressAutoId) {
          this.$set(this.compileForm, 'prepressAutoId', val.prepressAutoId)
        }
      }
    },
    tailFormFlag(val) {
      if (val === false) {
        this.compileForm = {
          // 完成页数
          finishPage: null,
          // 完成人ID
          finisherId: null,
          // 完成备注
          remark: null,
          // 正面印色
          frontC: [],
          // 反面印色
          backC: [],
          // 成品尺寸
          prodSize: null,
          progress: 'DESIGN',
          projectPartId: null,
          prepressAutoId: ''
        }
      }
    }
  },
  created() {
    this.colorGet()
  },
  methods: {
    async colorGet() {
      // 印色请求
      const res = await desApi.getColor()
      if (res.success) {
        this.colorArr = res.data.content
      }
    },
    // 查看印前自动化配置详情
    lookConfigDetails() {
      if (this.compileForm.prepressAutoId) {
        this.$refs.readOnlyForm.getDetails(this.compileForm.prepressAutoId)
      } else {
        this.$message({
          message: '请先选择印前自动化方案',
          type: 'warning'
        })
      }
    },
    // 取消关闭
    showCancel() {
      this.show = false
    },
    // 完成
    perform() {
      this.$refs.compileForm.validate(async(valid) => {
        if (valid) {
          this.compileForm.projectPartId = this.tailForm.id
          const res = await desApi.complete(this.compileForm)
          if (res.success) {
            this.$message({
              message: '完成成功',
              type: 'success'
            })
            this.show = false
          }
        } else {
          console.log('error submit!!')
          return false
        }
      })
    },
    // 查看文件选择
    async fileChange(val) {
      const res = await this.ViewFile(val, this.tailForm)
      if (res.success) {
        window.open(res.data)
      }
    },
    // get对接请求封装
    ViewFile(type, row) {
      return request({
        url: `${this.hybridapi}/hybridapi/ViewFile?code=${row.code}_${row.id}&gmt_create=${row.gmtCreate}&type=${type}`,
        method: 'get'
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
