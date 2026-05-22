<template>
  <div class="task_list">
    <el-dialog
      :visible.sync="wanChengShow"
      append-to-body
      :close-on-click-modal="false"
      width="450px"
      top="15vh"
      title="组装完成"
    >
      <div class="app-container" style="padding:20px;">
        <el-form ref="form" :rules="rules" :model="form" label-width="95px">
          <el-form-item label="组装单号">
            <span>{{ form.bindCode }}</span>
          </el-form-item>
          <el-form-item label="成品名称">
            <span>{{ form.materialName }}</span>
          </el-form-item>
          <el-form-item label="组装数">
            <span>{{ form.bindNumber }}</span>
          </el-form-item>
          <el-form-item label="已完成数">
            <span>{{ form.finishedNum }}</span>
          </el-form-item>
          <el-form-item prop="theFinishNum" label="本次完成数">
            <el-input v-model="form.theFinishNum" placeholder="输入本次完成数" style="width: 200px" />
          </el-form-item>
          <el-form-item prop="headTo" label="去向">
            <el-select v-model="form.headTo" style="width: 200px" placeholder="请选择">
              <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item
            :rules="form.headTo == 0?[{required: false}]:rules.key"
            prop="key"
            label="仓库:"
						v-if="form.headTo == 1"
          >
            <el-select v-model="form.key" clearable placeholder="请选择" @change="warehouseChange">
              <el-option v-for="item in warehouse" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item
            :rules="form.headTo == 0?[{required: false}]:rules.code"
            label="仓位:"
            prop="code"
						v-if="form.headTo == 1"
          >
            <el-select v-model="form.code" clearable placeholder="请选择">
              <el-option v-for="item in location" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-form>
        <div class="dialog-footer">
          <el-button @click="wanChengShow = false">取 消</el-button>
          <el-button type="primary" size="mini" @click="accomplish">确 定</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import crudBind from '@/api/bind/bindTask'
import { buttJoinGet, buttJoinPost } from '@/api/buttJoin'
import crudWork from '@/api/production/work'
import dict from '@/api/base/dict'
import {queryLocationListByWarehouseId} from "@/api/logistics/manage"
export default {
  props: {
    buttJointArr: {
      type: Array
    }
  },
  data() {
    return {
      form: {},
      wanChengShow: false,
      options: [
        {
          value: '0',
          label: '装箱'
        },
        {
          value: '1',
          label: '入库'
        }
      ],
      warehouse: '', // 仓库
      location: '', // 仓位
      isJD: JSON.parse(localStorage.getItem('isJD')),
      rules: {
        theFinishNum: [
          { required: true, message: '请输入本次完成数', trigger: 'blur' }
        ],
        headTo: [{ required: true, message: '请选择去向', trigger: 'change' }],
        key: [
          { required: true, message: '请选仓库', trigger: 'change' }
        ],
        code: [
          { required: true, message: '请选择仓位', trigger: 'change' }
        ]
      }
    }
  },
  mounted() {
    this.feiHongWarehouse()
  },
  methods: {
    async show(data) {
      const res = await crudBind.getBindFinish(data.id)
      if (res.success) {
        this.form = res.data.content
        if (!this.form.number) {
          this.form.number = 0
        }
      }
      this.$set(this.form, 'bindId', data.id)
      this.wanChengShow = true
    },
    accomplish() {
      this.$refs.form.validate(async(valid) => {
        if (!valid || (!valid && this.isJD)) {
          return false
        }
        const res = await crudBind.finish(this.form)
        if (res.success) {
          if (this.form.headTo == '1') {
            const params = {
              id: this.form.bindId,
              num: this.form.theFinishNum,
              finishId: res.data.content.id,
              warehouseCode: this.form.key,
              locationCode: this.form.code
            }
            this.buttJointArr.forEach(async item => {
              if (item.triggerNode === 'FINISH') {
                const r = await buttJoinGet(item, params)
              }
            })
          }

          this.$message({
            showClose: true,
            message: '完成成功',
            type: 'success'
          })

          this.$emit('fetchData')
          this.wanChengShow = false
        }
      })
    },
    warehouseChange(val) {
      this.feiHongLocation(val)
    },
    // 仓库
    feiHongWarehouse() {
      dict.getWarehouse().then(res => {
        this.warehouse = res.data.content
        console.log(res.data.content)
      })
    },
    // 仓位
    feiHongLocation(id) {
      queryLocationListByWarehouseId({id}).then(res => {
        this.location = res.data.content
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.dialog-footer {
  text-align: center;
  margin-top: 20px;
}
</style>
