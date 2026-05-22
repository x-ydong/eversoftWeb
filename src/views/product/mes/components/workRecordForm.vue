<template>
  <el-dialog
    class="record-form"
    title="编辑"
    :visible.sync="show"
    append-to-body
    width="30%"
  >
    <el-form ref="form" :rules="rules" :model="form" label-width="100px">
      <el-form-item prop="finish" :label="groupType === 'plate' ? '套数报工数' : '报工数量' ">
        <el-input v-model.number="form.finish" type="number" />
      </el-form-item>
      <el-form-item v-show="groupType" :prop="groupType ? 'banFinish': '' " label="版数报工数">
        <el-input v-model.number="form.banFinish" type="number" />
      </el-form-item>
      <el-form-item prop="loss" label="耗损">
        <el-input v-model.number="form.loss" type="number" />
      </el-form-item>
      <el-form-item prop="bcId" label="所用板材">
        <el-select
          style="width:100%"
          v-model="form.bcId"
          size="mini"
          filterable
          placeholder="请选择板材"
          :filter-method="filterChange"
        >
          <el-option
            v-for="item in boardSelect"
            :key="item.id"
            :label="item.label"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="show = false">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { workRecordUpdate } from '@/api/production/mes-plate'
import { getFindPlate } from "@/api/enum";
export default {
  props: {
    groupType: {
      type: String,
      default: ''
    },
    showRecordForm: {
      type: Boolean,
      required: true
    },
    recordFormObj: {
      required: true
    }
  },
  data() {
    return {
      form: {
        finish: '',
        banFinish: '',
        loss: '',
        bcId: ''
      },
      rules: {
        finish: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        banFinish: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        loss: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ]
      },
      boardSelect: [],
      boardSelectCopy: [],
    }
  },
  computed: {
    show: {
      get() {
        return this.showRecordForm
      },
      set(val) {
        this.$emit('update:showRecordForm', val)
      }
    }
  },
  watch: {
    recordFormObj: {
      handler(val) {
        if (val && val.hasOwnProperty('finish')) Object.assign(this.form, val)
      },
      deep: true
    }
  },
  created(){
    this.getBoardSelect()
  },
  methods: {
    filterChange(val) {
      if (val) {
        this.boardSelect = this.boardSelectCopy.filter((item) => {
          if (item.size.indexOf(val) > -1 || item.name.indexOf(val) > -1) {
            return true;
          }
        });
      } else {
        this.boardSelect = this.boardSelectCopy;
      }
    },
    // 获取板材下拉框数据
    async getBoardSelect() {
      const res = await getFindPlate();
      if (res.success) {
        res.data.content.forEach((item) => {
          item.label = item.name + " " + item.size;
        });
        this.boardSelect = res.data.content;
        this.boardSelectCopy = res.data.content;
      }
    },
    submit() {
      this.$refs.form.validate(async res => {
        if (res) {
          const obj = Object.assign({}, this.recordFormObj)
          Object.assign(obj, this.form)
          if (!this.groupType) {
            delete obj.banFinish
          }
          const res2 = await workRecordUpdate(obj)
          if (res2.success) {
            this.show = false
            Object.keys(this.form).forEach(key => {
              this.form[key] = ''
            })
            this.$emit('refresh')
          }
        }
      })
    }

  }
}
</script>

<style scoped lang='scss'>
::v-deep .el-dialog__body {
    padding: 0 20px;
}
.record-form {
    font-size: 12px;
    .el-form {
        padding-right: 20px;
    }
}

</style>
