<template>
  <!-- 右侧甘特图任务驳回弹窗 -->
  <el-dialog
    append-to-body
    title="分批发货"
    :visible.sync="show"
    width="900px"
    :close-on-click-modal="false"
  >
    <el-form
      ref="splitForm"
      class="split-form"
      style="width: 900px"
      inline
      label-width="80px"
    >
      <div class="reject-form-top">
        <el-form-item class="no-border" label="工单号" prop="code">
          <el-input v-model="deliverForm.workCode" readonly />
        </el-form-item>
        <el-form-item class="no-border" label="成品名称" prop="prodName">
          <el-input v-model="deliverForm.prodName" readonly />
        </el-form-item>
        <el-form-item class="no-border" label="客户名称" prop="customerName">
          <el-input v-model="deliverForm.customerName" readonly />
        </el-form-item>
        <el-form-item class="no-border" label="成品尺寸" prop="prodSpec">
          <el-input v-model="deliverForm.prodSpec" readonly />
        </el-form-item>
        <el-form-item class="no-border" label="源单数量" prop="prodNumber">
          <el-input v-model="deliverForm.prodNumber" readonly />
        </el-form-item>
        <el-form-item class="no-border" label="交货时间" prop="deliveryTime">
          <el-input v-model="deliverForm.deliveryTime" readonly />
        </el-form-item>
        <el-form-item label="剩余数量">
          <el-input v-model.number="deliverForm.surplusNumber" readonly />
        </el-form-item>
      </div>
    </el-form>
    <el-table
      border
      stripe
      style="width: 100%"
      height="300px"
      :data="deliverForm.saleOrderBatchNoDtoList"
    >
      <el-table-column label="序号" type="index" width="100"> </el-table-column>
      <el-table-column prop="number" label="拆分数量">
        <template slot-scope="scope">
          <el-input
            size="mini"
            type="number"
            onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
            v-model="scope.row.number"
            @input="spliteNumChange(scope.row, scope.$index)"
          ></el-input>
        </template>
      </el-table-column>
      <!-- <el-table-column prop="address" label="收货地址">
        <template slot-scope="scope">
          <el-input size="mini" v-model="scope.row.address">
          </el-input>
        </template>
      </el-table-column> -->
      <el-table-column prop="sendDate" label="发货日期">
        <template slot-scope="scope">
          <el-date-picker
            size="mini"
            value-format="yyyy-MM-dd HH:mm:ss"
            v-model="scope.row.sendDate"
            type="datetime"
            placeholder="选择日期时间"
          >
          </el-date-picker>
        </template>
      </el-table-column>
      <!-- <el-table-column align="center" width="180"> -->
        <!-- <template slot="header">
          <el-button type="text" icon="el-icon-circle-plus-outline" @click="handleAdd">添加
          </el-button>
        </template> -->
        <!-- <template slot-scope="scope">
          <el-button size="mini" type="danger" @click="handleDelete(scope.$index)">删除</el-button>
        </template> -->
      <!-- </el-table-column> -->
    </el-table>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="handleSplit">确定</el-button>
      <el-button @click="show = false">取 消</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  props: {
    showDeliverForm: {
      type: Boolean,
      required: true,
    },
    deliverFormData: {
      type: Object,
      required: true,
    },
  },
  data() {
    const _that = this;
    const validSplitNumber = (rule, value, callback) => {
      if (isNaN(value)) {
        callback(new Error("请输入正整数"));
      } else {
        _that.deliverForm.splitNumber = Number(value);
        if (_that.deliverForm.splitNumber > _that.deliverForm.prodNumber) {
          callback(new Error("拆分数量不能大于源单数量"));
        } else {
          callback();
        }
      }
    };
    return {
      deliverForm: {
        customerName: "",
        deliveryTime: "",
        prodName: "",
        prodNumber: 0,
        prodSpec: "",
        saleOrderBatchNoDtoList: [],
        surplusNumber: 0,
        workCode: "",
        workId: "",
      },
    };
  },
  computed: {
    show: {
      get() {
        return this.showDeliverForm;
      },
      set(val) {
        console.log(val);
        this.$emit("update:showDeliverForm", val);
      },
    },
  },
  watch: {
    deliverFormData: {
      handler(newval) {
        console.log(newval, "newvalnewval");
        const obj = JSON.parse(JSON.stringify(newval));
        Object.assign(this.deliverForm, obj);
      },
      deep: true,
    },
  },
  methods: {
    spliteNumChange(row, index) {
      let rst = 0;
      this.deliverForm.saleOrderBatchNoDtoList.forEach((ele) => {
        rst += Number(ele.number);
      });
      let rst2 = 0;
      this.deliverForm.saleOrderBatchNoDtoList.forEach((ele, idx) => {
        if (idx !== index) {
          rst2 += Number(ele.number);
        }
      });
      if (this.deliverForm.surplusNumber - rst2 < row.number) {
        this.$message.warning("当前可拆分数量不足！已修改为最大值！！");
        row.number = this.deliverForm.surplusNumber - rst2;
        this.deliverForm.restNumber = 0;
      } else {
        this.deliverForm.surplusNumber = this.deliverForm.surplusNumber - rst;
      }
    },

    handleDelete(index) {
      this.deliverForm.saleOrderBatchNoDtoList = this.deliverForm.saleOrderBatchNoDtoList.filter(
        (item, idx) => idx !== index
      );
    },

    handleAdd() {
      return;
      this.deliverForm.saleOrderBatchNoDtoList.push({
        address: "",
        sendDate: "",
        number: 0,
      });
    },

    handleSplit() {
      this.$emit("deliverClick", this.deliverForm, 0);
      // this.deliverForm.saleOrderBatchNoDtoList =[]
      this.show = false;
    },
  },
};
</script>

<style></style>
