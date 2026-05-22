<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :before-close="crud.cancelCU"
    :visible="crud.status.cu > 0"
    :title="crud.status.title"
    width="500px"
    @opened="openlist"
  >
    <el-form
      ref="form"
      :inline="true"
      :model="form"
      :rules="rules"
      size="small"
      label-width="100px"
    >
      <el-form-item label="编号" prop="code">
        <el-input v-model="form.code" style="width: 284px;" />
      </el-form-item>
      <el-form-item label="名称" prop="name">
        <el-input v-model="form.name" style="width: 284px;" />
      </el-form-item>
      <el-form-item
        prop="processTypeId"
        label="工艺类型"
        style="display:inline-block"
      >
        <my-tree
          ref="mytree"
          v-model="form.processTypeId"
          :data-arr="processTypes"
        />
      </el-form-item>
      <el-form-item label="是否外协" >
        <el-radio v-model="form.outSource" :label="true">是</el-radio>
        <el-radio v-model="form.outSource" :label="false">否</el-radio>
      </el-form-item><br />

      
      <el-form-item label="瓦楞工艺" >
        <el-radio v-model="form.isCorrugatingProcess" :label="true">是</el-radio>
        <el-radio v-model="form.isCorrugatingProcess" :label="false">否</el-radio>
      </el-form-item><br />

      
      <!--是否质检等-->
      <el-form-item label="是否质检">
        <el-radio v-model="form.qc" :label="true">是</el-radio>
        <el-radio v-model="form.qc" :label="false">否</el-radio>
      </el-form-item><br />
      <el-form-item label="印后裁切">
        <el-radio v-model="form.postPrintCutting" :label="true">是</el-radio>
        <el-radio v-model="form.postPrintCutting" :label="false">否</el-radio>
      </el-form-item><br />
      
      <el-form-item label="子工艺">
        <el-input
          v-model="form.child"
          placeholder="请输入子工艺"
          style="width:284px"
        />
      </el-form-item>
      <el-form-item prop="readyMin" label="准备时间">
        <el-input
          v-model="form.readyMin"
          placeholder="请输入准备时间"
          style="width:284px"
        >
          <el-tooltip
            slot="suffix"
            :disabled="!tooltipDisabled"
            class="item"
            effect="light"
            content="分"
            placement="top-start"
          >
            <span>min</span>
          </el-tooltip>
        </el-input>
      </el-form-item>
      <el-form-item prop="workEff" label="预估产能">
        <el-input
          v-model="form.workEff"
          placeholder="请输入预估产能"
          style="width:284px"
        >
          <el-tooltip
            slot="suffix"
            :disabled="!tooltipDisabled"
            class="item"
            effect="light"
            content="件/小时"
            placement="top-start"
          >
            <span>件/h</span>
          </el-tooltip>
        </el-input>
      </el-form-item>
      <el-form-item prop="salaryType" label=" ">
        <el-radio v-model="form.salaryType" :label="0">计时</el-radio>
        <el-radio v-model="form.salaryType" :label="1">计件</el-radio>
      </el-form-item>
      <el-form-item prop="grade" label="工艺等级">
        <el-select v-model="form.grade" clearable size="mini" multiple default-first-option placeholder="请选择">
          <div>
            <el-input v-model.trim="newGrade" size="mini" type="text" style="margin: 0 20px; width: 82%" @keyup.enter.native="addOption" />
          </div>
          <el-option :label="addTxt" value="none" disabled :class="{ color_repeat: colorRepeat }" />
          <el-option v-for="item in gradeOptions" :key="item.name" :label="item.name" :value="item.name" />
        </el-select>
      </el-form-item>
      <el-form-item label-width="212" prop="freeFinish" label="前道工艺不影响此工艺报工">
        <el-checkbox v-model="form.freeFinish" />
      </el-form-item>
      <el-form-item label-width="212" prop="isSplitTaskByPaste" label="印后按贴拆分任务">
        <el-checkbox v-model="form.isSplitTaskByPaste" />
      </el-form-item>
      <el-form-item label="计划总表列分组" prop="planColDictId">
        <el-select
          v-model="form.planColDictId"
          clearable
          placeholder="留空则不显示在计划总表中"
          style="width:284px"
        >
          <el-option
            v-for="item in planColOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
        <span style="color:#999;font-size:12px;margin-left:6px">选择后，此工艺将归入对应列显示在计划总表</span>
      </el-form-item>
      <el-form-item label="默认机台" prop="defaultMachineId">
        <el-select
          v-model="form.defaultMachineId"
          clearable
          placeholder="请选择默认机台"
          style="width:284px"
          @visible-change="loadMachineOptions"
        >
          <el-option
            v-for="item in machineOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="crud.cancelCU">
        取消
      </el-button>
      <el-button
        :loading="submitLoading"
        type="primary"
        @click="submit"
      >
        确认
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import crudProcesType from '@/api/base/processType'
import { queryByProcessTypeId } from '@/api/base/machine'
import { form } from '@crud/crud'
import { mapState } from 'vuex'
import MyTree from '@/components/MyTree'
import crudProces from "@/api/base/process";
import request from '@/utils/request'
const defaultForm = {
  id: null,
  code: '',
  name: '',
  processTypeId: '',
  processTypeName: '',
  enabled: true,
  groupType: null,
  workGroupId: '',
  outSource: false,
  isCorrugatingProcess: false,
  qc:false,
  postPrintCutting: false,
  child: null,
  workMin: '',
  readyMin: '',
  workEff: '',
  freeFinish: false,
  isSplitTaskByPaste: false,
  salaryType: 0,
  grade: [],
  planColDictId: null,
  defaultMachineId: null,
}
export default {
  components: { MyTree },
  mixins: [form(defaultForm)],
  props: {
    workGroup: {
      type: Array,
      required: true
    }
  },
  data() {
    const validMin = (rule, value, callback) => {
      const reg = /^[1-9][0-9]*$/
      if (value === null || value === '') {
        callback()
      } else if (!reg.test(value)) {
        callback(new Error('请输入正整数'))
      } else {
        if (rule.field === 'workEff') {
          this.form.workMin = (60 / value).toFixed(6)
        }
        callback()
      }
    }
    return {
      submitLoading: false,
      processTypes: [],
      rules: {
        name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
        code: [{ required: true, message: '请输入编号', trigger: 'blur' }],
        processTypeId: [
          { required: true, message: '工艺类型不能为空', trigger: 'blur' }
        ],
        readyMin: [{ validator: validMin, trigger: 'blur' }],
        workEff: [{ validator: validMin, trigger: 'blur' }]
      },
      gradeOptions: [],
      newGrade: "",
      colorRepeat: false,
      addTxt: "输入添加工艺等级",
      // 计划总表列分组字典选项
      planColOptions: [],
      // 默认机台选项
      machineOptions: []
    }
  },
  computed: {
    ...mapState({
      tooltipDisabled: state => state.settings.showTip
    })
  },
  watch: {
    'form.processTypeId'(val) {
      if (val) {
        this.processTypes.forEach(item => {
          if (item.id === val) {
            this.form.groupType = item.groupType
          } else {
            if (item.children && item.children.length > 0) {
              this.filterProsses(item.children, val)
            }
          }
        })
      }
    },
    colorRepeat: {
      handler(val) {
        val ? (this.addTxt = "重复添加！") : (this.addTxt = "输入添加工艺等级");
      }
    }
  },
  mounted() {
    this.loadTypes()
    this.getProcessType()
    this.loadPlanColOptions()
  },
  methods: {
    openlist(){
      this.$refs.mytree.label=this.form.processTypeName
      if (this.form.processTypeId) {
        this.loadMachineOptions(true)
      }
    },
    async loadTypes() {
      function fn(data) {
        if (data.children && data.children.length > 0) {
          const arr = data.children.filter(item => item.enabled)
          if (arr.length > 0) {
            data.children = arr
            data.children.forEach(item => {
              if (item.children && item.children.length > 0) fn(item)
            })
          } else {
            delete data.children
          }
        }
      }
      const res = await crudProcesType.queryProcessTypeTree()
      if (res.success) {
        let { content } = res.data
        content = content.filter(item => item.enabled)
        content.forEach(item => fn(item))
        this.processTypes = content
      }
    },
    filterProsses(arr, id) {
      arr.forEach(item => {
        if (item.id === id) {
          this.form.groupType = item.groupType
        } else {
          if (item.children && item.children.length > 0) {
            this.filterProsses(item.children, id)
          }
        }
      })
    },
    // 获取工艺等级下拉框
    async getProcessType() {
      const res = await crudProcesType.getProcessType();
      if (res.success) {
        this.gradeOptions = res.data.content;
      }
    },
    // 自定义添加工艺等级
    addOption() {
      if (this.newGrade === "") {
        return;
      } else {
        const obj = this.gradeOptions.find(item => {
          return item.name === this.newGrade;
        });
        if (obj) {
          this.colorRepeat = true;
          setTimeout(() => {
            this.colorRepeat = false;
          }, 1500);
        } else {
          this.gradeOptions.push({
            id: this.newGrade,
            name: this.newGrade
          });
        }
      }
      this.newGrade = "";
    },
    // 确定按钮
    submit() {
      console.log(this.form);
      if (this.form.id && this.form.id != '') {
        crudProces.edit(this.form).then (res => {
          if (res.success) {
            this.crud.resetForm();
            this.crud.editSuccessNotify();
            this.$emit('refresh');
            this.crud.cancelCU();
          }
        })
      } else {
        crudProces.add(this.form).then (res => {
          if (res.success) {
            this.crud.resetForm();
            this.crud.addSuccessNotify();
            this.$emit('refresh');
            this.crud.cancelCU();
          }
        })
      }
    },
    // 加载生产计划总表列分组字典选项（PROD_PLAN_COL）
    async loadPlanColOptions() {
      const res = await request.get('/base/dict', { params: { type: 'PROD_PLAN_COL', size: 200 } })
      // request.js 拦截器已返回 response.data，res 结构为 { success, data: { content, totalElements } }
      if (res && res.success) {
        const list = res.data && res.data.content ? res.data.content : []
        // 后端 enabled=false 表示启用（字典管理页反逻辑，与 DictServiceImpl.queryAll 中 eq("enabled",false) 一致）
        this.planColOptions = list
          .filter(item => item.enabled === false || item.enabled === 0 || item.enabled === 'false')
          .sort((a, b) => (a.sort || 0) - (b.sort || 0))
      }
    },
    // 加载默认机台选项（根据工艺类型ID获取关联设备）
    async loadMachineOptions(visible) {
      if (visible && this.form.processTypeId) {
        const res = await queryByProcessTypeId(this.form.processTypeId)
        if (res && res.success) {
          this.machineOptions = res.data.content || res.data || []
        }
      }
    },
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>
