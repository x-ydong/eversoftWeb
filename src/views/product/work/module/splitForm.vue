<template>
  <!-- 右侧甘特图任务驳回弹窗 -->
  <el-dialog
    append-to-body
    title="工单拆分"
    :visible.sync="show"
    width="900px"
    :close-on-click-modal="false"
  >
    <el-form
      ref="splitForm"
      class="split-form"
      :model="splitForm"
      style="width:900px"
      :rules="splitRules"
      inline
      label-width="80px"
    >
      <div class="reject-form-top">
        <el-form-item class="no-border" label="工单号" prop="code">
          <el-input v-model="splitForm.code" readonly />
        </el-form-item>
        <el-form-item class="no-border" label="成品名称" prop="prodName">
          <el-input v-model="splitForm.prodName" readonly />
        </el-form-item>
        <el-form-item class="no-border" label="客户名称" prop="customerName">
          <el-input v-model="splitForm.customerName" readonly />
        </el-form-item>
        <el-form-item class="no-border" label="成品尺寸" prop="prodSpec">
          <el-input v-model="splitForm.prodSpec" readonly />
        </el-form-item>
        <el-form-item class="no-border" label="源单数量" prop="prodNumber">
          <el-input v-model="splitForm.prodNumber" readonly />
        </el-form-item>
        <el-form-item class="no-border" label="交货时间" prop="deliveryTime">
          <el-input v-model="splitForm.deliveryTime" readonly />
        </el-form-item>
        <el-form-item label="剩余数量">
          <el-input v-model.number="splitForm.restNumber" readonly />
        </el-form-item>
      </div>
    </el-form>
    <el-table
      border
      :data="splitForm.tableData"
      stripe
      style="width: 100%"
      height="300px"
    >
      <el-table-column label="序号" type="index" width="100"> </el-table-column>
      <el-table-column prop="splitNumber" label="拆分数量">
        <template slot-scope="scope">
          <el-input
            size="mini"
            type="number"
            onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
            v-model="scope.row.splitNumber"
            @input="spliteNumChange(scope.row, scope.$index)"
          ></el-input>
        </template>
      </el-table-column>
      <el-table-column prop="deliveryTime" label="交货时间">
        <template slot-scope="scope">
          <el-date-picker
            size="mini"
            value-format="yyyy-MM-dd HH:mm:ss"
            v-model="scope.row.deliveryTime"
            type="datetime"
            placeholder="选择日期时间"
          >
          </el-date-picker>
        </template>
      </el-table-column>
      <el-table-column align="center" width="180">
        <template slot="header">
          <el-button
            type="text"
            icon="el-icon-circle-plus-outline"
            @click="handleAdd"
            >添加
          </el-button>
        </template>
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="danger"
            @click="handleDelete(scope.$index)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="handleSplit">拆分</el-button>
      <el-button @click="show = false">取 消</el-button>
    </span>
  </el-dialog>
</template>

<script>
const obj = {
  deliveryTime: "",
  splitNumber: 0
};
export default {
  props: {
    showSplitForm: {
      type: Boolean,
      required: true
    },
    splitFormData: {
      type: Object,
      required: true
    }
  },
  data() {
    const _that = this;
    const validSplitNumber = (rule, value, callback) => {
      if (isNaN(value)) {
        callback(new Error("请输入正整数"));
      } else {
        _that.splitForm.splitNumber = Number(value);
        if (_that.splitForm.splitNumber > _that.splitForm.prodNumber) {
          callback(new Error("拆分数量不能大于源单数量"));
        } else {
          callback();
        }
      }
    };
    return {
      splitForm: {
        code: "",
        prodName: "",
        prodSpec: "",
        restNumber: "",
        prodNumber: "",
        tableData: []
      },
      splitRules: {
        splitNumber: [
          {
            required: true,
            message: "拆分数量不能为空",
            trigger: "blur"
          },
          {
            validator: validSplitNumber,
            trigger: "blur"
          }
        ]
      }
    };
  },
  computed: {
    show: {
      get() {
        return this.showSplitForm;
      },
      set(val) {
        this.$emit("update:showSplitForm", val);
        this.splitForm.tableData = [];
      }
    }
  },
  watch: {
    splitFormData: {
      handler(newval) {
        const obj = JSON.parse(JSON.stringify(newval));
        Object.assign(this.splitForm, obj);
        this.splitForm.restNumber = this.splitForm.prodNumber;
      },
      deep: true
    }
  },
  methods: {
    spliteNumChange(row, index) {
      // 1.校验当前行拆分数量不能大于剩下的数量
      // 2.剩余数量
      let rst = 0;
      this.splitForm.tableData.forEach(ele => {
        rst += parseInt(ele.splitNumber);
      });
      let rst2 = 0;
      this.splitForm.tableData.forEach((ele, idx) => {
        if (idx !== index) {
          rst2 += parseInt(ele.splitNumber);
        }
      });
      if (this.splitForm.prodNumber - rst2 < row.splitNumber) {
        this.$message.warning("当前可拆分数量不足！已修改为最大值！！");
        row.splitNumber = this.splitForm.prodNumber - rst2;
        this.splitForm.restNumber = 0;
      } else {
        this.splitForm.restNumber = this.splitForm.prodNumber - rst;
      }
    },

    handleDelete(index) {
      this.splitForm.tableData = this.splitForm.tableData.filter(
        (item, idx) => idx !== index
      );
    },

    handleAdd() {
      this.splitForm.tableData.push(
        Object.assign({ workId: this.splitForm.id }, obj)
      );
    },

    handleSplit() {
      this.$refs.splitForm.validate(valid => {
        if (valid) {
          this.$emit("splitSheet", this.splitForm, 0);
          // this.splitForm.tableData = [];
        }
      });
    }
  }
};
</script>

<style></style>
