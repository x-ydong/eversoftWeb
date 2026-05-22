<template>
  <el-dialog
    append-to-body
    :visible.sync="show"
    width="420px"
    :close-on-click-modal="false"
    title="半成品完工入库"
    top="12vh"
  >
    <div>
      <el-form
        :model="form"
        :rules="rules"
        ref="ruleForm"
        label-width="120px"
        class="demo-ruleForm"
      >
        <el-form-item label="工单号:">
          <span>
            {{ form.workCode }}
          </span>
        </el-form-item>

        <el-form-item label="客户名称:">
          <span>
            {{ form.customerName }}
          </span>
        </el-form-item>
        <el-form-item label="成品名称:">
          <span>
            {{ form.prodName }}
          </span>
        </el-form-item>
        <el-form-item label="半成品入库名称:">
          <span>
            {{ form.semiProdName }}
          </span>
        </el-form-item>
        <el-form-item label="半成品尺寸:">
          <el-input v-model="form.prodSize" style="width:220px;"/>
        </el-form-item>

        <el-form-item label="生成数量:">
          <span>
            {{ form.generatedNumber }}
          </span>
        </el-form-item>

        <el-form-item label="已完工数量:">
          <span>
            {{ form.finishNumber }}
          </span>
        </el-form-item>

        <el-form-item label="本次入库数量:">
          <span>
            {{ form.instorageNumber }}
          </span>
        </el-form-item>
        <el-form-item label="仓库名:" prop="warehouseId">
          <el-select v-model="form.warehouseId" style="width:220px;" clearable placeholder="请选择">
            <el-option
              v-for="item in warehouse"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="物料库位:">
          <el-select v-model="form.locationId" style="width:220px;" clearable placeholder="请选择">
            <el-option
              v-for="item in location"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <div style="display: flex; align-items: center; justify-content: center">
        <el-button @click="show = false">取消</el-button>
        <el-button type="primary" v-loading="saveLoading" @click="confirm"
          >确 定</el-button
        >
      </div>
    </div>
  </el-dialog>
</template>

<script>
import { generate } from "@/api/production/plan";
import { warehouseCombo, locationCombo } from "@/api/logistics/manage";
export default {
  name: "FileDialog",
  data() {
    return {
      show: false,
      form: {
        workId: "",
        workCode: "",
        customerId: "",
        customerName: "",
        prodId: "",
        prodName: "",
        prodSize: "",
        //入库半成品名称
        semiProdName: "",
        //生成数量
        generatedNumber: 0,
        //已完工数量
        finishNumber: 0,
        //本次入库数量
        instorageNumber: 0,
        //仓库
        warehouseId: "",
        //库位
        locationName: "",
        locationId: "",
        workRecordId: null
      },
      rules: {
        warehouseId: [
          { required: true, message: "请选仓库", trigger: "change" },
        ],
        locationName: [
          { required: true, message: "请选择库位", trigger: "change" },
        ],
      },
      location: [],
      warehouse: [],
      saveLoading: false,
    };
  },
  created() {
    this.getWarehouse();
    this.getLocation();
  },
  methods: {
    showDialog(task) {
      this.show = true;
      //processDesc  工艺名称
      //partName  部件
      //prodName 成品名称
      this.form.workId = task.workId;
      this.form.workCode = task.workCode;
      this.form.customerId = task.customerId;
      this.form.customerName = task.customerName;
      this.form.prodId = task.prodId;
      this.form.prodName = task.prodName;
      this.form.prodSize = task.prodSpec;
      this.form.finishNumber = task.finishTotal;
      //生成数量 = 计划数
      this.form.generatedNumber = task.planFinishNumber;
      //本次入库数量 = 本次报工数
      this.form.instorageNumber = task.finish;
      //入库半成品名称 = 成品名称 + 部件名称 + 工艺名称
      this.form.semiProdName = task.prodName + '-' + task.partName + '-' + task.processDesc;
      this.form.workRecordId = task.workRecordId
    },
    // 仓库名
    getWarehouse() {
      warehouseCombo("成品").then((res) => {
        this.warehouse = res.data.content;
      });
    },
    // 物料库位
    getLocation() {
      locationCombo().then((res) => {
        this.location = res.data.content;
      });
    },
    confirm() {
      this.$refs.ruleForm.validate(async (valid) => {
        if (valid) {
          this.saveLoading = true;
          const res = await generate(this.form);
          if (res.success) {
            this.$message.success("操作成功!");
            this.saveLoading = false;
            this.show = false;
          } else {
            this.saveLoading = false;
          }
        }
      });
    },
  },
};
</script>

<style lang="scss" scoped>
::v-deep .el-dialog__body {
  padding: 20px 10px;
}
::v-deep .el-dialog {
  .el-dialog__header {
    font-size: 18px;
  }
}
</style>
