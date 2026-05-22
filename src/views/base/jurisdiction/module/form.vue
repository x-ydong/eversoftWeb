<template>
  <div class="main">
    <el-form
      class="form"
      ref="form"
      :inline="true"
      :model="form"
      :rules="rules"
      size="small"
      label-width="90px"
    >
      <el-row>
        <el-col :span="12">
          <el-form-item label="权限名称" prop="permissionsName">
            <el-input
              type="textarea"
              :rows="3"
              placeholder="请输入内容"
              v-model="form.permissionsName"
            >
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="物料类型" prop="materialTypeName">
            <div class="textBox">{{ form.materialTypeName | nameString }}</div>
            <el-button
              size="mini"
              type="success"
              @click="chooseAll('materialTypeName', '物料类型')"
              >选择</el-button
            >
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="人员名称" prop="peopleName">
            <div class="textBox">{{ form.peopleName | nameString }}</div>
            <el-button
              size="mini"
              type="success"
              @click="chooseAll('peopleName', '人员名称')"
              >选择</el-button
            >
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="工艺名称" prop="processName">
            <div class="textBox">{{ form.processName | nameString }}</div>
            <el-button size="mini" type="success" @click="showProcess"
              >选择</el-button
            >
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="出入库类型" prop="outInStorageTypeName">
            <div class="textBox">
              {{ form.outInStorageTypeName | nameString }}
            </div>
            <el-button
              size="mini"
              type="success"
              @click="chooseAll('outInStorageTypeName', '出入库类型')"
              >选择</el-button
            >
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="仓库" prop="warehouseName">
            <div class="textBox">{{ form.warehouseName | nameString }}</div>
            <el-button
              size="mini"
              type="success"
              @click="chooseAll('warehouseName', '仓库')"
              >选择</el-button
            >
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="供应商类型" prop="supplierTypeName">
            <div class="textBox">{{ form.supplierTypeName | nameString }}</div>
            <el-button
              size="mini"
              type="success"
              @click="chooseAll('supplierTypeName', '供应商类型')"
              >选择</el-button
            >
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="报表名称" prop="reportName">
            <div class="textBox">{{ form.reportName | nameString }}</div>
            <el-button
              size="mini"
              type="success"
              @click="chooseAll('reportName', '报表名称')"
              >选择</el-button
            >
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="委外商类型" prop="foreignInvestmentTypeName">
            <div class="textBox">
              {{ form.foreignInvestmentTypeName | nameString }}
            </div>
            <el-button
              size="mini"
              type="success"
              @click="chooseAll('foreignInvestmentTypeName', '委外商类型')"
              >选择</el-button
            >
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备名称" prop="machName">
            <div class="textBox">{{ form.machName | nameString }}</div>
            <el-button
              size="mini"
              type="success"
              @click="chooseAll('machName', '设备名称')"
              >选择</el-button
            >
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="产品类型" prop="productTypeName">
            <div class="textBox">{{ form.productTypeName | nameString }}</div>
            <el-button
              size="mini"
              type="success"
              @click="chooseAll('productTypeName', '产品类型')"
              >选择</el-button
            >
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="客户类型" prop="customerTypeName">
            <div class="textBox">{{ form.customerTypeName | nameString }}</div>
            <el-button
              size="mini"
              type="success"
              @click="chooseAll('customerTypeName', '客户类型')"
              >选择</el-button
            >
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="签约部门" prop="deptName">
            <div class="textBox">{{ form.deptName | nameString }}</div>
            <el-button
              size="mini"
              type="success"
              @click="chooseAll('deptName', '签约部门')"
              >选择</el-button
            >
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div class="dialog-footer" style="display: flex; justify-content: end">
      <el-button @click="close"> 取消 </el-button>
      <el-button type="primary" :loading="saveLoading" @click="save"> 确认 </el-button>
    </div>
    <processSelector ref="prcstr" :mach-process-list="processList" />
  </div>
</template>

<script>
import bus from "@/utils/bus";
import { iframeLocation } from "@/utils/index.js";
import crudApi from "@/api/base/jurisdiction";
import processSelector from "@/components/processSelector";
import ChooseAll from "@/components/ChooseAll";
const defaultForm = {
  createPeople: "",
  createPeopleId: "",
  disabledTime: "",
  enabled: true,
  enabledTime: "",
  foreignInvestmentTypeIds: [],
  foreignInvestmentTypeName: [],
  gmtCreate: "",
  gmtModified: "",
  id: "",
  warehouseIds: [],
  warehouseName: [],
  machIds: [],
  machName: [],
  materialTypeIds: [],
  materialTypeName: [],
  outInStorageTypeIds: [],
  outInStorageTypeName: [],
  peopleIds: [],
  peopleName: [],
  permissionsName: "",
  processIds: [],
  processName: [],
  productTypeIds: [],
  productTypeName: [],
  reportIds: [],
  reportName: [],
  setPeople: "",
  setPeopleId: "",
  setTime: "",
  supplierTypeIds: [],
  supplierTypeName: [],
  customerTypeIds: [],
  customerTypeName: [],
  deptIds: [],
  deptName: []
};
export default {
  props: {
    layerid: {
      type: String,
    },
    id: {
      type: String,
    },
  },
  components: {
    processSelector,
  },
  data() {
    return {
      form: {},
      processList: [],
      rules: {
        permissionsName: [
          { required: true, message: "请输入权限名称", trigger: "blur" },
        ],
        peopleName: [
          {
            required: true,
            message: "请选择人员名称",
            trigger: ["blur", "change"],
          },
        ],
      },
      saveLoading:false
    };
  },
  filters: {
    nameString(value) {
      if (value) {
        return value.join(",");
      } else {
        return "";
      }
    },
  },
  created() {
    bus.$on("chooseAffirm", this.chooseAffirm);
    if (this.id) {
      this.queryById(this.id);
    }else{
      this.form = { ...defaultForm }
    }
  },
  methods: {
    async queryById(id) {
      const res = await crudApi.queryById(id);
      if (res.success) {
        this.form = res.data.content;
      }
    },
    close() {
      this.$layer.close(this.layerid);
      this.form = defaultForm;
    },
    save() {
      this.$refs.form.validate(async valid=>{
        if(valid){
          this.saveLoading = true 
          const res = await crudApi.add(this.form)
          if(res.success){
            this.$message.success('保存成功')
            this.form = res.data.content
            this.saveLoading = false
            this.close()
          }else{
            this.saveLoading = false
          }
        }
      })
    },
    //选择工艺名称
    showProcess() {
      this.processList = this.form.processIds.map((item, index) => {
        return {
          processId: item,
          processName: this.form.processName[index],
        };
      });
      this.$nextTick(() => {
        this.$refs.prcstr.openProcessDialog();
        this.$refs.prcstr.getPartType();
        this.$forceUpdate();
      });
    },
    //选择工艺回调
    finishProcessSelect(data) {
      const processIds = [];
      const processName = [];
      data.forEach((item) => {
        processIds.push(item.processId);
        processName.push(item.processName);
      });
      this.form.processIds = processIds;
      this.form.processName = processName;
    },
    //其他类型通用选择
    chooseAll(fieldName, title) {
      let requestUrl = "";
      let activeData = [];
      let noChecked = false;
      switch (title) {
        case "物料类型":
          requestUrl = "/base/material-type/enabledType";
          activeData = this.form.materialTypeIds;
          break;
        case "人员名称":
          requestUrl = "/acl/dept/deptUser";
          activeData = this.form.peopleIds;
          noChecked = true;
          break;
        case "出入库类型":
          requestUrl = "/erp/permissions-check/getOutInStorageType";
          activeData = this.form.outInStorageTypeIds;
          break;
        case "仓库":
          requestUrl = "/acl/combo/warehouse";
          activeData = this.form.warehouseIds;
          break;
        case "供应商类型":
          requestUrl = "/base/supplier/supplierType";
          activeData = this.form.supplierTypeIds;
          break;
        case "报表名称":
          requestUrl = "";
          activeData = this.form.reportIds;
          break;
        case "委外商类型":
          requestUrl = "/base/outsourcer/outsourcerType";
          activeData = this.form.foreignInvestmentTypeIds;
          break;
        case "设备名称":
          requestUrl = "/base/machine/list";
          activeData = this.form.machIds;
          break;
        case "产品类型":
          requestUrl = "/base/work-model/queryAll";
          activeData = this.form.productTypeIds;
          break;
        case "客户类型":
          requestUrl = "/base/customer/customerType";
          activeData = this.form.customerTypeIds;
          break;
        case "签约部门":
          requestUrl = "/acl/combo/dept";
          activeData = this.form.deptIds;
      }

      this.$layer.iframe({
        content: {
          content: ChooseAll,
          parent: this,
          data: {
            multiple: true,
            methodName: "chooseAffirm",
            fieldName,
            activeData,
            requestUrl,
            noChecked,
          },
        },
        zIndex: 2200,
        area: ["700px", "650px"],
        title: `选择${title}`,
        shade: true,
        shadeClose: false,
        offset: iframeLocation(700, 650),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    //选择回调
    chooseAffirm({ fieldName, data }) {
      const ids = [];
      const names = [];
      data.forEach((item) => {
        ids.push(item.id);
        names.push(item.name);
      });
      switch (fieldName) {
        case "materialTypeName":
          this.form.materialTypeIds = ids;
          this.form.materialTypeName = names;
          break;
        case "peopleName":
          this.form.peopleIds = ids;
          this.form.peopleName = names;
          break;
        case "outInStorageTypeName":
          this.form.outInStorageTypeIds = ids;
          this.form.outInStorageTypeName = names;
          break;
        case "warehouseName":
          this.form.warehouseIds = ids;
          this.form.warehouseName = names;
          break;
        case "supplierTypeName":
          this.form.supplierTypeIds = ids;
          this.form.supplierTypeName = names;
          break;
        case "foreignInvestmentTypeName":
          this.form.foreignInvestmentTypeIds = ids;
          this.form.foreignInvestmentTypeName = names;
          break;
        case "machName":
          this.form.machIds = ids;
          this.form.machName = names;
          break;
        case "productTypeName":
          this.form.productTypeIds = ids;
          this.form.productTypeName = names;
          break;
        case "customerTypeName":
          this.form.customerTypeIds = ids;
          this.form.customerTypeName = names;
          break;
        case "deptName":
          this.form.deptIds = ids;
          this.form.deptName = names;
          break;
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.main {
  width: 100%;
  padding: 20px;
}
.form {
  .el-form-item {
    display: flex;
    width: 100%;
    ::v-deep .el-form-item__content {
      width: calc(100% - 90px);
      flex: 0 0 calc(100% - 90px);
      display: flex;
      align-items: flex-start;
      .textBox {
        width: calc(100% - 61px);
        flex: 0 0 calc(100% - 61px);
        height: 100%;
        border: 1px solid #dcdfe6;
        padding: 5px 15px;
        line-height: 1.5;
        font-size: inherit;
        color: #606266;
        background-color: #fff;
        border-radius: 4px;
        min-height: 70.5px;
      }
      .el-textarea {
        width: calc(100% - 61px);
        flex: 0 0 calc(100% - 61px);
      }
      .el-button {
        margin-left: 5px;
      }
    }
  }
}
</style>