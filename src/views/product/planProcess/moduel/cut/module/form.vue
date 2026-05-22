<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :before-close="crud.cancelCU"
    :visible="crud.status.cu > 0"
    :title="crud.status.title"
    width="700px"
  >
    <el-form
      ref="form"
      :inline="true"
      :model="form"
      :rules="rules"
      size="small"
      label-width="100px"
    >
      <el-form-item label="客户" prop="customerId">
        <el-select
          v-model="form.customerId"
          clearable
          filterable
          placeholder="请选择客户"
          class="filter-item"
          @visible-change="queryCus($event)"
        >
          <el-option
            v-for="item in customers"
            :key="item.id"
            :label="item.name"
            :value="item.id"
            :disabled="!item.enabled"
          />
        </el-select>
      </el-form-item>
      <el-form-item style="width:200px" />
      <el-form-item label="档案编号" prop="code">
        <el-input v-model="form.code" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="档案名称" prop="name">
        <el-input v-model="form.name" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="档案尺寸" prop="size">
        <el-input v-model="form.size" style="width: 200px;">
          <div slot="suffix">
            <el-tooltip
              :disabled="!tooltipDisabled"
              class="item"
              effect="dark"
              content="单位:毫米"
              placement="top-start"
            >
              <span>mm</span>
            </el-tooltip>
          </div>
        </el-input>
      </el-form-item>
      <el-form-item label="存放位置" prop="storageArea">
        <el-input v-model="form.storageArea" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="印色" prop="printColor">
        <el-input v-model="form.color" style="width: 200px;" />
      </el-form-item>
      <el-form-item label="拼数" prop="pnum">
        <el-input v-model="form.pnum" type="number" style="width: 200px;" />
      </el-form-item>
      <el-form-item
        class="remark"
        label="备注"
        prop="remark"
        style="width:100%;marginBottom:0"
      >
        <el-input
          v-model="form.remark"
          type="textarea"
          style="width:100%"
          size="mini"
        />
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button type="text" @click="crud.cancelCU">
        取消
      </el-button>
      <el-button
        :loading="crud.status.cu === 2"
        type="primary"
        @click="crud.submitCU"
      >
        确认
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { form } from '@crud/crud'
import CRUD from '@crud/crud'
import { mapState } from 'vuex'
const defaultForm = {
  id: null,
  code: '',
  name: '',
  color: '',
  customerId: '',
  pnum: '',
  size: '',
  storageArea: '',
  enabled: true,
  remark: ''
}
export default {
  mixins: [form(defaultForm)],
  props: {
    customers: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      rules: {
        customerId: [
          { required: true, message: '请选择客户', trigger: 'change' }
        ],
        name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
        code: [{ required: true, message: '请输入档案编号', trigger: 'blur' }]
        /*  size: [{ required: true, message: '请输入尺寸', trigger: 'blur' }],
        storageArea: [
          { required: true, message: '请输入存放位置', trigger: 'blur' }
        ],
        color: [{ required: true, message: '请输入存放位置', trigger: 'blur' }],
        pnum: [
          {
            required: true,
            message: '请输入拼数',
            trigger: 'blur',
            type: 'number'
          }
        ] */
      }
    }
  },
  computed: {
    ...mapState({
      tooltipDisabled: state => state.settings.showTip
    })
  },
  methods: {
    [CRUD.HOOK.beforeSubmit]() {
      // this.form.color.push(this.form.printColor)
    },

    [CRUD.HOOK.beforeToEdit]() {
      this.$parent.getCustomer()
      // this.form.printColor = this.form.color[0]
    },

    // 打开客户选择下拉框事件
    queryCus(e) {
      if (e) {
        const params = {
          current: 0,
          size: 9999,
          sort: ['id,desc']
        }
        this.$parent.getCustomer(params)
      }
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
.remark {
  ::v-deep .el-form-item__content {
    width: 50%;
  }
}
</style>
