<template>
  <div class="app-container">
    <div class="add">
      <el-button type="primary" @click="addUserInfo" v-if="reviewData.state !== 'REVIEWED'">增加</el-button>
      <el-form :model="inServeForm" :rules="rules" ref="elForm">
        <el-table :data="inServeForm.copyTableData" style="width: 100%">
          <el-table-column label="发货日期" width="250">
            <template slot-scope="scope">
              <el-form-item :rules="rules.sendDateRules" :prop="'copyTableData.' + scope.$index+'.sendDate'">
                <el-date-picker clearable v-model="scope.row.sendDate" placeholder="选择日期" type="datetime"
                  format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss" :disabled="reviewData.state == 'REVIEWED'" >
                </el-date-picker>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column label="发货数量" width="180">
            <template slot-scope="scope">
              <el-form-item :rules="rules.numberRules" :prop="'copyTableData.' + scope.$index+'.number'">
                <el-input v-model="scope.row.number" :disabled="reviewData.state == 'REVIEWED'"  placeholder="请输入数量" type="number" @input="receiveNumber">
                </el-input>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column label="发货地址" width="180">
            <template slot-scope="scope">
              <el-form-item :rules="rules.addressRules" :prop="'copyTableData.' + scope.$index+'.address'">
                <el-select allow-create v-model="scope.row.address" placeholder="请选择" :disabled="reviewData.state == 'REVIEWED'" >
                  <el-option v-for="ele in deliveryAddress" :key="ele.value" :label="ele.label" :value="ele.value" />
                </el-select>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template slot-scope="scope">
              <el-form-item>
                <el-button size="mini" :disabled="reviewData.state !== 'SAVED'" type="danger" @click="handleDelete(scope.$index, scope.row)">删除</el-button>
              </el-form-item>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <el-button type="primary" @click="close" v-if="reviewData.state == 'SAVED'">关闭</el-button>
      <el-button type="primary" @click="save"  v-if="reviewData.state == 'SAVED'">保存</el-button>
    </div>
  </div>
</template>

<script>
import { batchSave, batchDel } from '@/api/order'
import bus from "@/utils/bus"
export default {
  name: "shippingAddress",
  props: {
    deliveryAddress: Array,
    layerid: {
      type: String,
      default: "",
    },
    tableData: Array,
    detail: Object,
    reviewData: Object,
    formId: {
      type: Number | String,
      default: ""
    }
  },
  data() {
    return {
      rules: {
        numberRules: [{
          required: true,
          message: '请输入数量',
          trigger: 'blur'
        }],
        sendDateRules: [{
          required: true,
          message: '请输入日期',
          trigger: 'blur'
        }],
        addressRules: [{
          required: true,
          message: '请输地址',
          trigger: 'blur'
        }],
      },

      inServeForm: {
        copyTableData: [],
      },
      saleBatchNoDeleteList: []
    }
  },
  mounted() {
    const copy = JSON.parse(JSON.stringify(this.tableData))
    console.log(this.reviewData, '##')
    this.inServeForm.copyTableData = copy
    this.receiveNumber()
  },
  methods: {
    async save() {
      if(!this.reviewData.id){
        this.$message.warning('请先保存订单')
        return
      }
      if (!this.checkout()) {
        return
      }
      batchSave(this.inServeForm.copyTableData).then(res => {
        if(res.success){
          this.inServeForm.copyTableData = res.data.content
          this.$parent.receiveAddress(this.inServeForm.copyTableData, this.saleBatchNoDeleteList)
          this.$message.success('保存成功')
        }
      })
    },
    receiveNumber() {
      let number = 0
      this.inServeForm.copyTableData.forEach(item => {
        number += Number(item.number)
      })
      this.$parent.receiveNumber(number, this.inServeForm.copyTableData, this.saleBatchNoDeleteList)
    },
    addUserInfo() {
      this.inServeForm.copyTableData.push({
        saleOrderId: this.reviewData.id,
        saleOrderDetailId: this.detail.id,
        sendDate: '',
        address: '',
        number: ''
      })
    },
    async handleDelete(index, row) {
      if (row.id) {
        const res = await batchDel(row.id)
        this.saleBatchNoDeleteList.push(row.id)
        this.receiveNumber()
      }
      this.inServeForm.copyTableData.splice(index, 1)
    },
    close() {
      if (this.checkout()) {
        this.$parent.receiveAddress(this.inServeForm.copyTableData, this.saleBatchNoDeleteList)
        this.$layer.close(this.layerid)
      }

    },
    async checkout() {
      try {
        const res = await this.$refs["elForm"].validate();
        console.log(res, "resres");
        let countNumber = 0;
        this.inServeForm.copyTableData.forEach((item) => {
          countNumber += Number(item.number);
        });
        if (
          res &&
          (this.inServeForm.copyTableData.length <= 0 ||
            this.detail.number === 0 ||
            countNumber == Number(this.detail.number))
        ) {
          return true;
        } else {
          this.$message.warning(`数量必须等于当前成品订单数量（${this.detail.number}）`);
          return false;
        }
      } catch (error) {
        return false;
      }
      // this.$refs['elForm'].validate(res => {
      //   if (!res) {
      //     return true
      //   }else{
      //     return false
      //   }
      // })
      // let countNumber = 0
      // this.inServeForm.copyTableData.forEach(item => {
      //   countNumber += Number(item.number)
      // })
      // console.log(countNumber, 'countNumbercountNumber', this.detail.number, 'this.detail.number')
      // if (this.inServeForm.copyTableData.length <= 0 || this.detail.number === 0 || countNumber == Number(this.detail.number)) {
      //   return true
      // } else {
      //   this.$message.warning(`数量必须等于当前成品订单数量（${this.detail.number}）`)
      //   return false
      // }
    }
  },
}
</script>

<style lang="scss" scoped>
.app-container {
  padding-top: 10px;
}
</style>