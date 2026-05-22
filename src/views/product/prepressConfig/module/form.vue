<template>
  <div v-if="crud.status.cu > 0" class="prepressConfigModel_form">
    <el-dialog
      append-to-body
      :close-on-click-modal="false"
      :before-close="crud.cancelCU"
      :visible="crud.status.cu > 0"
      :title="crud.status.title"
      top="20vh"
      width="750px"
    >
      <el-form
        ref="configForm"
        :model="form"
        :rules="rules"
        size="small"
        label-width="100px"
        inline
      >
        <el-form-item label="方案名称" prop="name">
          <el-input v-model="form.name" placeholder="输入方案名称" style="width: 200px" />
        </el-form-item>
        <el-form-item label="陷印距离" prop="trappingDistance">
          <el-input v-model="form.trappingDistance" oninput="value=value.match(/\d+\.?\d{0,3}/)" placeholder="输入陷印距离" style="width: 200px" />
        </el-form-item>
        <el-form-item label="输出精度" prop="resolution">
          <el-select
            v-model="form.resolution"
            style="width: 200px"
            filterable
            allow-create
            default-first-option
            placeholder="选择或输入输出精度"
          >
            <el-option
              v-for="item in resolutionSlect"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="版材咬口" prop="plateGripper">
          <el-input v-model="form.plateGripper" placeholder="输入版材咬口" oninput="value=value.match(/\d+\.?\d{0,3}/)" style="width: 200px" />
        </el-form-item>
        <el-form-item label="网点形状" prop="screenDots">
          <el-select
            v-model="form.screenDots"
            style="width: 200px"
            filterable
            allow-create
            default-first-option
            placeholder="选择或输入网点形状"
          >
            <el-option
              v-for="item in screenDotsSelect"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="纸张咬口" prop="paperGripper">
          <el-input v-model="form.paperGripper" placeholder="输入纸张咬口" oninput="value=value.match(/\d+\.?\d{0,3}/)" style="width: 200px" />
        </el-form-item>
        <el-form-item label="制版曲线" prop="ripCurve">
          <el-select
            v-model="form.ripCurve"
            style="width: 200px"
            filterable
            allow-create
            default-first-option
            placeholder="选择或输入制版曲线"
          >
            <el-option
              v-for="item in ripCurveSelect"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="大版标记" prop="plateMarks">
          <el-input v-model="form.plateMarks" placeholder="输入大版标记" style="width: 200px" />
        </el-form-item>
        <el-form-item label="报告单模板" prop="markName">
          <el-select
            v-model="form.markName"
            style="width: 200px"
            filterable
            allow-create
            default-first-option
            placeholder="选择或输入报告单模板"
          >
            <el-option
              v-for="item in markName"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="拼版尺寸" prop="platev">
          <el-input v-model="form.platev" placeholder="拼版长度" oninput="value=value.match(/\d+\.?\d{0,3}/)" style="width: 90px" />
          <span style="padding:0 2.9px;font-size:20px;vertical-align: middle;">*</span>
          <el-input v-model="form.plateh" placeholder="拼版宽度" oninput="value=value.match(/\d+\.?\d{0,3}/)" style="width: 90px" />
        </el-form-item>
        <el-form-item label="侧控条" prop="colorBar">
          <el-select
            v-model="form.colorBar"
            style="width: 200px"
            filterable
            allow-create
            default-first-option
            placeholder="选择或输入侧控条"
          >
            <el-option
              v-for="item in colorBarSelect"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="油墨色序" prop="separations">
          <el-select
            v-model="form.separations"
            style="width: 200px"
            filterable
            allow-create
            multiple
            default-first-option
            placeholder="选择或输入油墨色序"
          >
            <el-option
              v-for="item in separationsSelect"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="刀线名称" prop="cutOffLine">
          <el-select
            v-model="form.cutOffLine"
            style="width: 200px"
            filterable
            allow-create
            default-first-option
            placeholder="选择或输入刀线名称"
          >
            <el-option
              v-for="item in cutOffLineSelect"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialogFooter">
        <el-button
          type="primary"
          :loading="saveLoading"
          @click="save"
        >
          保存
        </el-button>
        <el-button @click="crud.cancelCU"> 关闭 </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import crudLine from '@/api/plan/line'
import prepressConfigApi from '@/api/prepressConfig'
import { form } from '@crud/crud'
import CRUD from '@crud/crud'
const defaultForm = {
  colorBar: '',
  cutOffLine: '',
  gmtCreate: '',
  gmtModified: '',
  id: '',
  markName: '',
  name: '',
  paperGripper: null,
  plateGripper: null,
  plateMarks: '',
  plateh: null,
  platev: null,
  resolution: '',
  ripCurve: '',
  screenDots: '',
  separations: [],
  trappingDistance: null
}
export default {
  cruds() {
    return CRUD({
      // crud方法
      crudMethod: { ...crudLine }
    })
  },
  mixins: [form(defaultForm)],
  data() {
    return {
      rules: {
        name: [{ required: true, message: '输入名称', trigger: 'blur' }],
        trappingDistance: [{ required: true, message: '请输入陷印距离', trigger: 'blur' }],
        resolution: [{ required: true, message: '请选择输出精度', trigger: 'change' }],
        plateGripper: [{ required: true, message: '请输入板材咬口', trigger: 'blur' }],
        screenDots: [{ required: true, message: '请选择网点形状', trigger: 'change' }],
        paperGripper: [{ required: true, message: '请输入纸张咬口', trigger: 'blur' }],
        ripCurve: [{ required: true, message: '请选择制版曲线', trigger: 'change' }],
        plateMarks: [{ required: true, message: '请输入大版标记', trigger: 'blur' }],
        markName: [{ required: true, message: '请选择报告单模板', trigger: 'change' }],
        platev: [{ required: true, message: '请输入拼版尺寸', trigger: 'blur' }],
        colorBar: [{ required: true, message: '请选择侧控条', trigger: 'change' }],
        separations: [{ required: true, message: '请选择油墨色序', trigger: 'change' }],
        cutOffLine: [{ required: true, message: '请选择刀线名称', trigger: 'change' }]

      },
      // 侧控条
      colorBarSelect: [],
      // 刀线名称
      cutOffLineSelect: [],
      // 制版曲线
      ripCurveSelect: [],
      // 报告单模板
      markName: [],
      // 油墨色序
      separationsSelect: [],
      // 网点形状
      screenDotsSelect: [],
      // 输出精度
      resolutionSlect: [],
      saveLoading: false,
      typeObj: {}
    }
  },
  // watch: {
  //   'crud.status.cu'(val) {
  //     if (val == 1) {
  //       this.getTypes()
  //     }
  //   }
  // },
  created() {
    this.getTypes()
  },
  methods: {
    // 保存修改
    save() {
      this.$refs.configForm.validate(async(valid) => {
        if (valid) {
          this.saveLoading = true
          const res = await prepressConfigApi.SaveForm(this.form)
          if (res.success) {
            // this.form = res.data.content
            this.$message({
              message: '保存成功！',
              type: 'success'
            })
            this.saveLoading = false
            this.getTypes()
            this.crud.toQuery()
            this.crud.cancelCU()
          } else {
            this.saveLoading = false
          }
        } else {
          return false
        }
      })
    },
    async getTypes() {
      const res = await prepressConfigApi.getTypes()
      if (res.success) {
        this.typeObj = res.data.content
        Object.keys(this.typeObj).forEach(key => {
          this.getSelect(key, this.typeObj[key])
        })
      }
    },
    async getSelect(key, type) {
      const res = await prepressConfigApi.getSelect(type)
      if (res.success) {
        console.log(key)
        switch (key) {
          case '输出精度':
            this.resolutionSlect = res.data.content
            break
          case '网点形状':
            this.screenDotsSelect = res.data.content
            break
          case '制版曲线':
            this.ripCurveSelect = res.data.content
            break
          case '侧控条':
            this.colorBarSelect = res.data.content
            break
          case '刀线名称':
            this.cutOffLineSelect = res.data.content
            break
          case '报告单模版':
            this.markName = res.data.content
            break
          case '油墨色序':
            this.separationsSelect = res.data.content
            break
          default:
            break
        }
      }
    }
  }
}
</script>

<style  lang="scss" scoped>
.dialogFooter{
  display: flex;
  justify-content: center;
  .el-button{
    margin: 0 20px;
  }
}
.prepressConfigModel_form .el-form-item{
  margin-bottom: 30px !important;
}
</style>

