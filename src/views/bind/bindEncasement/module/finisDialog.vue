<template>
  <div class="task_list">
    <el-dialog
      :visible.sync="wanChengShow"
      append-to-body
      :close-on-click-modal="false"
      width="450px"
      top="15vh"
      title="装箱完成"
    >
      <div class="app-container" style="padding:20px;">
        <el-form ref="finisForm" :rules="rules" :model="form" label-width="95px">
          <el-form-item label="装箱单号">
            <span>{{ form.code }}</span>
          </el-form-item>
          <el-form-item label="成品名称">
            <span>{{ form.prodName }}</span>
          </el-form-item>
          <el-form-item label="装箱数">
            <span>{{ form.boxNum }}</span>
          </el-form-item>
          <el-form-item label="已完成数">
            <span>{{ form.finishBoxNum }}</span>
          </el-form-item>
          <el-form-item prop="thisTimeFinishBoxNum" label="本次完成数">
            <el-input v-model="form.thisTimeFinishBoxNum" placeholder="输入本次完成数" style="width: 200px" />
          </el-form-item>

          <el-form-item label="仓库:" prop="key" v-if="isJD">
            <el-select v-model="form.key" clearable placeholder="请选择" @change="warehouseChange">
              <el-option v-for="item in warehouse" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="仓位:" prop="code" v-if="isJD">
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
import bindEncasement from '@/api/bind/bindEncasement'
import { buttJoinGet, buttJoinPost } from '@/api/buttJoin'
import crudWork from '@/api/production/work'
import dict from "@/api/base/dict";
import { queryLocationListByWarehouseId } from "@/api/logistics/manage";
export default {
  props: {
    buttJointArr: { type: Array }
  },
  data() {
    return {
      form: {},
      warehouse: '', // 仓库
      location: '', // 仓位
      isJD:JSON.parse(localStorage.getItem('isJD')),
      wanChengShow: false,
      rules: {
        thisTimeFinishBoxNum: [
          { required: true, message: '请输入本次完成数', trigger: 'blur' }
        ],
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
    this.getWarehouse()
  },
  methods: {
    show(data) {
      this.form = data
      this.wanChengShow = true
    },
    accomplish() {
      this.$refs.finisForm.validate(async(valid) => {
        if (!valid || (!valid && this.isJD)) {
          return false
        }
        const res = await bindEncasement.finish(this.form)
        if (res.success) {
          const params = {
            id: this.form.id,
            num: this.form.thisTimeFinishBoxNum,
            finishId: res.data.content.id,
            warehouseCode: this.form.key,
            locationCode: this.form.code
          }
          this.buttJointArr.forEach(async item => {
            if (item.triggerNode === 'FINISH') {
              const r = await buttJoinGet(item, params)
            }
          })

          this.$message({
            showClose: true,
            message: '完工成功',
            type: 'success'
          })

          this.$emit('fetchData')
          this.wanChengShow = false
          this.$refs.finisForm.resetFields()
        }
      })
    },
    warehouseChange(val) {
      this.getLocation(val)
    },
    // 仓库
    getWarehouse() {
      dict.getWarehouse().then((res) => {
        this.warehouse = res.data.content;
        console.log(res);
      });
    },
    // 仓位
    getLocation(id) {
      queryLocationListByWarehouseId({ id }).then((res) => {
        this.location = res.data.content;
      });
    },
  }
}
</script>
<style lang="scss" scoped>
.dialog-footer {
  text-align: center;
  margin-top: 20px;
}
</style>
