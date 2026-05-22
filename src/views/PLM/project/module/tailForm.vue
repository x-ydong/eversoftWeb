<template>
  <!-- 项目跟踪 -->
  <el-dialog
    class="tailForm"
    title="项目跟踪"
    :visible.sync="show"
    width="750px"
    top="15vh"
    lock-scroll
    :close-on-click-modal="false"
  >
    <el-form
      ref="splitForm"
      class="split-form"
      :model="splitForm"
      label-width="100px"
      inline
    >
      <el-form-item label="项目编号" prop="code">
        <el-input v-model="splitForm.code" readonly />
      </el-form-item>
      <el-form-item label="客户名称" prop="customerName">
        <el-input v-model="splitForm.customerName" readonly />
      </el-form-item>
      <el-form-item label="成品名称" prop="prodName">
        <el-input v-model="splitForm.prodName" readonly />
      </el-form-item>
      <el-form-item label="成品尺寸" prop="prodSize">
        <el-input v-model="splitForm.prodSize" readonly />
      </el-form-item>
      <el-form-item label="成品数量" prop="prodNum">
        <el-input v-model="splitForm.prodNum" readonly />
      </el-form-item>
      <el-form-item label="创建时间" prop="gmtCreate">
        <el-input v-model="splitForm.gmtCreate" readonly />
      </el-form-item>
      <el-form-item label="成型工艺" prop="formingNameList">
        <el-input
          v-model="splitForm.formingNameList"
          readonly
          style="width: 482px"
        />
      </el-form-item>
      <el-form-item label="项目摘要" prop="remark">
        <el-input v-model="splitForm.remark" readonly style="width: 482px" />
      </el-form-item>
      <el-table
        :data="splitForm.trackingList"
        :header-cell-style="{ 'text-align': 'center' }"
        :cell-style="{ 'text-align': 'center' }"
        height="350px"
      >
        <el-table-column label="时间" prop="gmtCreate" />
        <el-table-column label="部件名称" prop="partName" />
        <el-table-column label="进度" prop="plannedSpeed" />
        <el-table-column label="操作人" prop="operatorName" />
      </el-table>
    </el-form>
  </el-dialog>
</template>

<script>
export default {
  props: {
    tailFormFlag: {
      type: Boolean,
      required: true
    },
    tailForm: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      splitForm: {}
    }
  },
  computed: {
    show: {
      get() {
        return this.tailFormFlag
      },
      set(val) {
        this.$emit('update:tailFormFlag', val)
      }
    }
  },
  watch: {
    tailForm: {
      handler(val) {
        this.splitForm = JSON.parse(JSON.stringify(val))
      }
    }
  }
}
</script>

<style lang='scss' scoped>
.tailForm {
  ::v-deep.el-dialog__header {
    background-color: #ebebeb;
    margin-bottom: 30px;
    padding: 10px 20px;
    .el-dialog__headerbtn {
      top: 15px;
    }
  }
  ::v-deep.el-dialog__body {
    padding-top: 0;
  }
  .split-form {
    ::v-deep tbody {
      td {
        padding: 0;
        .cell {
          padding: 10px 0;
          .el-input__inner {
            height: 23px;
          }
          .el-form-item__error {
            top: 86%;
          }
        }
      }
    }
  }
}
</style>
