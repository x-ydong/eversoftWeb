<template>
  <div class="app-container">
    <div class="buttons">
      <el-form label-width="100px" class="formUpper">
        <el-form-item label="客户编码">
          <el-input
            size="mini"
            v-model="list.customerCode"
            style="width: 150px"
            
          ></el-input>
        </el-form-item>
        <el-form-item label="客户名称">
          <el-input
            size="mini"
            v-model="list.customerName"
            style="width: 150px"
            
          ></el-input>
        </el-form-item>
        <!-- <el-form-item label="材料">
          <el-input
            size="mini"
            v-model="list.materials"
            style="width: 150px"
            
          ></el-input>
        </el-form-item> -->
        <el-form-item label="成品名称">
          <el-input
            size="mini"
            v-model="list.prodName"
            style="width: 150px"
            
          ></el-input>
        </el-form-item>
        <el-form-item label="订单号">
          <el-input
            size="mini"
            v-model="list.saleOrderCode"
            style="width: 150px"
            
          ></el-input>
        </el-form-item>
        <el-form-item label="订单开单时间">
          <el-input
            size="mini"
            v-model="list.saleOrderTime"
            style="width: 150px"
            
          ></el-input>
        </el-form-item>
        <el-form-item label="工单号">
          <el-input
            size="mini"
            v-model="list.workCode"
            style="width: 150px"
            
          ></el-input>
        </el-form-item>
        <el-form-item label="工单开单时间">
          <el-input
            size="mini"
            v-model="list.workTime"
            style="width: 150px"
            
          ></el-input>
        </el-form-item>
      </el-form>
    </div>
    <div>
      <el-card class="box-card" style="margin-top:20px">
        <div slot="header" class="clearfix">
          <span>设备信息</span>
          <!-- <el-button style="float: right; padding: 3px 0" type="text"
            >操作按钮</el-button
          > -->
        </div>
        <!-- <div v-for="item in this.list.machine" :key="item">
          {{ item }}
        </div> -->
        <div>{{this.list.machine}}</div>
      </el-card>

      <el-card class="box-card" style="margin-top:20px">
        <div slot="header" class="clearfix">
          <span>质检</span>
          <!-- <el-button style="float: right; padding: 3px 0" type="text"
            >操作按钮</el-button
          > -->
        </div>
        <!-- <div v-for="item in this.list.qc" :key="item">
          {{ item }}
        </div> -->
        <div>{{this.list.qc}}</div>
      </el-card>

      <el-card class="box-card" style="margin-top:20px">
        <div slot="header" class="clearfix">
          <span>复卷分切</span>
          <!-- <el-button style="float: right; padding: 3px 0" type="text"
            >操作按钮</el-button
          > -->
        </div>
        <!-- <div v-for="item in this.list.rcRollCut" :key="item">
          {{ item }}
        </div> -->
        <div>{{this.list.rcRollCut}}</div>
      </el-card>

      <el-card class="box-card" style="margin-top:20px">
        <div slot="header" class="clearfix">
          <span>生产领料</span>
          <!-- <el-button style="float: right; padding: 3px 0" type="text"
            >操作按钮</el-button
          > -->
        </div>
        <div v-for="item in this.list.workMater" :key="item">
          {{ item }}
        </div>
      </el-card>

      <el-card class="box-card" style="margin-top:20px">
        <div slot="header" class="clearfix">
          <span>半成品</span>
          <!-- <el-button style="float: right; padding: 3px 0" type="text"
            >操作按钮</el-button
          > -->
        </div>
        <!-- <div v-for="item in this.list.semiProduct" :key="item">
          {{ item }}
        </div> -->
        <div>{{this.list.semiProduct}}</div>
      </el-card>

      <el-card class="box-card" style="margin-top:20px">
        <div slot="header" class="clearfix">
          <span>报工人</span>
          <!-- <el-button style="float: right; padding: 3px 0" type="text"
            >操作按钮</el-button
          > -->
        </div>
        <div v-for="item in this.list.record" :key="item">
          {{ item.replace(/[[]/g, "") }}
        </div>
        <!-- <div>{{this.list.record}}</div> -->
      </el-card>

      <el-card class="box-card" style="margin-top:20px">
        <div slot="header" class="clearfix">
          <span>销售</span>
          <!-- <el-button style="float: right; padding: 3px 0" type="text"
            >操作按钮</el-button
          > -->
        </div>
        <!-- <div v-for="item in this.list.deliveryOut" :key="item">
          {{ item }}
        </div> -->
        <div>{{this.list.deliveryOut}}</div>
      </el-card>
    </div>
  </div>
</template>

<script>
import * as crudMat from "@/api/resourceCode";

export default {
  components: {},
  props: {
    code: {
      type: String,
      default: "",
    },
    layerid: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      list: {},
    };
  },
  mounted() {
    this.getlist();
  },
  methods: {
    getlist() {
      let thiscode = {
        code: this.code,
      };
      crudMat
        .resourceCode(thiscode)
        .then((res) => {
          if (res.success) {
            this.list = res.data.resourceCode;
            this.list.machine = res.data.resourceCode.machine;
            this.list.qc = res.data.resourceCode.qc;
            this.list.rcRollCut = res.data.resourceCode.rcRollCut;
            this.list.workMater = res.data.resourceCode.workMater;
            this.list.record= (res.data.resourceCode.record).split(']');
            this.list.deliveryOut= res.data.resourceCode.deliveryOut;
            this.list.semiProduct= res.data.resourceCode.semiProduct;
          }
        })
        .catch(() => {});
    },
  },
};
</script>

<style lang="scss" scoped>
.buttons {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 10px;
  background-color: #e2e0e1;
  border-radius: 3px;
  padding: 5px;
}
.formUpper {
  display: flex;
  flex-wrap: wrap;
}
.material {
  position: absolute;
  right: 0;
  z-index: 999;
}
.documents-title {
  text-align: center;
  font-size: 24px;
  padding-bottom: 20px;
  font-weight: bold;
}
.documents-title-deleted {
  text-align: center;
  font-size: 19px;
  padding-bottom: 0px;
  padding-left: 2px;
  padding-right: 2px;
  font-weight: bold;
  color: red;
  border-width: 3px;
  border-width: initial;
  border-style: solid;
}
.app-container ::v-deep .el-divider--horizontal {
  margin: 10px 0;
}

::v-deep .el-button {
  color: #909399;
  background: #f4f4f5;
}
::v-deep .el-button:hover {
  color: #fff;
  background: #909399;
  border-color: #606266;
}
::v-deep .el-button--primary {
  border-color: transparent;
}

::v-deep .el-button--warning {
  border-color: transparent;
}
.thistop {
  margin-top: 30px;
}
</style>