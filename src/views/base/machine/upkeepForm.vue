<template>
  <div>
    <div style="margin: 20px">
      <el-button type="success" @click="sure">保存</el-button>

      <el-button @click="editRow" type="primary">编辑列</el-button>
    </div>
    <div style="padding:20px">
      <AdvancedForm
        ref="formUpper"
        :formName="formUpper"
        :configuration="formConfiguration"
        :deliveryButtonShow="false"
      />
    </div>
  </div>
</template>

<script>
import bus from "@/utils/bus";
import AdvancedForm from "@/components/AdvancedForm";
import ColumnConfig from "@/components/ColumnConfig";
import { initData, download } from "@/api/data";
import { downloadFile } from "@/utils/index";
import { iframeLocation } from "@/utils/index.js";
import * as getjs from "@/api/base/upkeep";

import { findConfig, getSelectData } from "@/utils/configuration.js";
export default {
  components: {
    AdvancedForm,
  },
  props: {
    machineId: String,
    form: Object,
    layerid: String,
    activeName:String,
    formData:Object
  },
  data() {
    return {
      formConfiguration: [],
      formConfig: [],
      types: [
        {
          key: "周",
          value: "周",
          label: "周",
        },
        {
          key: "月",
          value: "月",
          label: "月",
        },
        {
          key: "季",
          value: "季",
          label: "季",
        },
        {
          key: "年",
          value: "年",
          label: "年",
        },
      ],
    };
  },
  methods: {
    initForm() {
     
      const data = JSON.parse(sessionStorage.getItem('LAYOUT_DATA'));
      let formConfig;
      for (let i = data.length; i >= 0; i--) {
        if (data[i - 1].id === "987") {
          formConfig = data[i-1];
          break;
        }
      }
      console.log(formConfig, "formconfig");
      this.formConfig = formConfig;
      let addArr = JSON.parse(JSON.stringify(formConfig.layoutDetailsDtos));

      for (let element of addArr) {
        if (element.fieldName == "type") {
          element.dataSource = this.types;
          element.dataSourceCopy = this.types;
          break;
        }
      }
      this.formConfiguration = addArr;
      this.$nextTick(()=>{
      let returnFormData = this.$refs["formUpper"].returnFormData();
       returnFormData.type = this.activeName
       returnFormData.machineName = this.formData.name 
      })
    
    },
    editRow() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: [this.formConfig],
          },
        },
        area: ["900px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650),
      });
    },

    async sure() {
     
      let returnFormData = this.$refs["formUpper"].returnFormData();
      //  let data = {
      //    id:this.formData.id,
      //    upkeepDetailsDtoList:[returnFormData]
      // }
      if (returnFormData.project.trim()==''){
        this.$message({
            message: "检查项目未填写",
            type: "warning",
          });
          return
      }else if(returnFormData.type == ''){
        this.$message({
            message: "类型未选择",
            type: "warning",
          });
          return
      }
      returnFormData.machineId = this.machineId;
      try {
        const res = await getjs.base_add(returnFormData);
        if (res.success) {
          this.$message({
            message: "添加成功",
            type: "success",
          });
          this.$layer.close(this.layerid);
        } else {
          throw res.message;
        }
      } catch (err) {
        console.log(err, "添加失败");
        this.$message({
          message: "添加失败",
          type: "warning",
        });
      }
    },
  },
  created() {
    this.initForm();
   console.log(this.formData,'this.formData')
    bus.$on("refresh", this.initForm);
    // console.log(this.obj,'this.obj')
    // bus.$on("refresh", this.initForm);
  },
  destroyed() {
    bus.$off("refresh");
  },
};
</script>
<style  lang="scss" scoped>
</style>