<template>
  <el-dialog
    class="handover-form"
    title="交接"
    :visible.sync="show"
    append-to-body
    width="40%"
  >
    <el-form ref="handOverForm" :rules="rules" :model="form" label-width="100px">
      <el-form-item prop="produceDept" label="生产车间">
        <treeselect
          v-model="form.produceDept"
          :options="deptData"
          style="width:100%"
          placeholder="生产车间"
          :normalizer="normalizer"
          @open="getDepat"
        />
      </el-form-item>
      <el-form-item prop="turnToDept" label="转向车间">
        <treeselect
          v-model="form.turnToDept"
          :options="deptData"
          style="width:100%"
          placeholder="转向车间"
          :normalizer="normalizer"
          @open="getDepat"
        />
      </el-form-item>
      <el-form-item prop="handoverType" label="交接类型">
        <el-select
          v-model="form.handoverType"
          style="width:100%"
          placeholder="交接类型"
          @visible-change="getTypeOption"
        >
          <el-option
            v-for="item in handoverTypeOption"
            :key="item.value"
            :label="item.lable"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item prop="handoverPeoples" label="交接人员">
        <el-select
          v-model="form.handoverPeoples"
          filterable
          style="width:100%"
          multiple
          placeholder="交接人员"
          @visible-change="getWorkPeople"
        >
          <el-option
            v-for="item in workPeople"
            :key="item.id"
            :label="item.username"
            :value="item.username"
          />
        </el-select>
      </el-form-item>
      <el-form-item prop="handoverTime" label="交接时间">
        <el-date-picker
          v-model="form.handoverTime"
          readonly
          style="width:100%"
          type="datetime"
          placeholder="交接时间"
        />
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="show = false">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { LOAD_CHILDREN_OPTIONS } from '@riophae/vue-treeselect'

import { workRecordHandOver, handOverType } from '@/api/production/mes-plate'
import { productDept } from '@/api/system/dept'
import { getWorkPeople } from '@/api/system/user'
import { parseTime } from '@/utils'

const defaultHandoverForm = {
  handoverPeoples: [],
  handoverTime: '',
  handoverType: '',
  produceDept: null,
  turnToDept: null,
  workRecordId: ''
}
export default {
  components: {
    Treeselect
  },
  props: {
    showHandOverForm: {
      type: Boolean,
      required: true
    },
    handOverFormObj: {
      required: true
    }
  },
  data() {
    return {
      form: {
        handoverPeoples: [],
        handoverTime: '',
        handoverType: '',
        produceDept: null,
        turnToDept: null,
        workRecordId: ''
      },
      rules: {
        produceDept: [
          {
            required: true,
            message: '必选项',
            trigger: 'blur'
          }
        ],
        turnToDept: [
          {
            required: true,
            message: '必选项',
            trigger: 'blur'
          }
        ],
        handoverType: [
          {
            required: true,
            message: '必选项',
            trigger: 'blur'
          }
        ],
        handoverPeoples: [
          {
            required: true,
            message: '必选项',
            trigger: 'blur'
          }
        ]
      },
      workPeople: [],
      deptData: [],
      handoverTypeOption: []
    }
  },
  computed: {
    show: {
      get() {
        if (!this.showHandOverForm) Object.assign(this.form, defaultHandoverForm)
        return this.showHandOverForm
      },
      set(val) {
        this.$emit('update:showHandOverForm', val)
      }
    }
  },
  mounted() {
    this.getWorkPeople(true)
    this.getDepat()
    this.getTypeOption(true)
  },
  methods: {
    normalizer(node) {
      return {
        id: node.name,
        label: node.name,
        children: node.children
      }
    },
    async getWorkPeople(unfold) { // 获取交接人员
      if (unfold) {
        const res = await getWorkPeople()
        if (res.success) {
          this.workPeople = res.data.content
        }
      }
    },
    async getDepat() { // 交接车间
      const res = await productDept()
      if (res.success) {
        this.deptData = res.data.content.content
      }
    },
    async getTypeOption(unfold) { // 交接类型
      if (unfold) {
        const res = await handOverType()
        if (res.success) {
          this.handoverTypeOption = []
          const { data } = res
          Object.keys(data).forEach(key => {
            this.handoverTypeOption.push({
              value: data[key],
              label: key
            })
          })
        }
      }
    },
    submit() {
      this.$refs.handOverForm.validate(async res => {
        if (res) {
          this.form.handoverTime = parseTime(new Date())
          this.form.workRecordId = this.handOverFormObj.id
          const res2 = await workRecordHandOver(this.form)
          if (res2.success) {
            this.$emit('refresh')
            this.$message.success('交接成功')
            this.show = false
          }
        }
      })
    }
  }
}
</script>

<style lang='scss' scoped>
::v-deep .el-dialog__body {
    padding: 0 20px;
}
.handover-form {
    font-size: 12px;
    .el-form {
        padding-right: 20px;
    }
}
</style>
