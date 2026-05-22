<template>
  <div class="app-container">
    <div class="app">
      <div style="display: flex;justify-content:space-between;">
        <div>
          姓名:<span style="margin-left: 10px;font-size:14px ;">{{ thisname }}</span>
        </div>
        <div>
          工号:<span style="margin-left: 10px;font-size:14px ;">{{ thisnumber }}</span>
        </div>
        <div></div>
      </div>
      <div class="btbox">基本工资</div>
      <AdvancedForm
        ref="subsidyase"
        :formName="'subsidyase'"
        :configuration="add.configurationSubsidyase"
        :deliveryButtonShow="add.buttonShow"
      />
      <div class="btbox">绩效工资</div>
      <AdvancedForm
        ref="performance"
        :formName="'performance'"
        :configuration="add.configurationPerformance"
        :deliveryButtonShow="add.buttonShow"
      />
      <div class="btbox">补贴工资</div>
      <AdvancedForm
        ref="subsidy"
        :formName="'subsidy'"
        :configuration="add.configurationSubsidy"
        :deliveryButtonShow="add.buttonShow"
      />
      <div class="btbox">五险一金</div>
      <AdvancedForm
        ref="five"
        :formName="'five'"
        :configuration="add.configurationFive"
        :deliveryButtonShow="add.buttonShow"
      />
      <div class="btbox">最终结算</div>
      <AdvancedForm
        ref="last"
        :formName="'last'"
        :configuration="add.configurationLast"
        :deliveryButtonShow="add.buttonShow"
        @selectChange="formSelectChange"
      />
    </div>
    
      <div style="display: flex;justify-content:flex-end;">
        <el-button @click="tijiao">保存</el-button>
      </div>
  </div>
</template>

<script>
import AdvancedForm from "@/components/AdvancedForm";
import * as setFilesApi from "@/api/warehouse/salary";
export default {
  components: {
    AdvancedForm,
  },
  data() {
    return {
      fivelist:null,
      clist:{},
      thisname: "",
      thisnumber: "",
      lslist: [],
      thistime: null,
      salaryCalculationDto: {},
      add: {
        //联系人数据
        configurationFive: [],
        configurationSubsidyase: [],
        configurationLast: [],
        configurationPerformance: [],
        configurationSubsidy: [],
        buttonShow: false,
        buttonData: [],
      },
    };
  },
  props: {
    pageType: {
      type: String,
      default: "",
    },
    formData: {
      type: Object, //接收的数据以object的形式接收
      default: "",
    },
    layerid: {
      type: String,
      default: "",
    },
  },
  methods: {
    // 下拉选择改变
    formSelectChange(val, item) {
      console.log(val, item, 77777);
    },
    //五险一金的数据
    five() {
      setFilesApi
        .five(this.formData.id)
        .then((res) => {
          if (res.success) {
            this.fivelist= res.data.content;
            res = res.data.content.standardSalaryDto;
            this.$refs["five"].copyFromData(res);
          } else {
            this.$message.error("失败");
          }
        })
        .catch(() => {});
    },
    //岗位工资数据jobSalary
    jobSalary(){
      console.log(this.formData.id);
      setFilesApi
        .jobSalary(this.formData.id)
        .then((res) => {
          if (res.success) {
            console.log(res);
            res.data.content.forEach(it => {
              if (it.id==this.formData.id) {
                console.log(123);
              }
            });
            // this.fivelist.jobSalary=res.data.content
            // this.$refs["five"].copyFromData(res);
          } else {
            this.$message.error("失败");
          }
        })
        .catch(() => {});
    },

    //查询某月工资
    findM() {
      setFilesApi
        .findM(this.formData.id, this.thistime)
        .then((res) => {
          if (res.success) {
            let a = [];
            res.data.content.fieldLogList.forEach((item) => {
              // console.log(item.fieldName);
              a.push({
                [item.fieldName]: item.number.toString(),
              });
              // console.log(a, "a");
            });
            let b = a;
            if (b.length !== 0) {
              this.clist = Object.assign(...b);
            }
            
            this.clist.standardSalary=this.fivelist.standardSalaryDto.standardSalary
            // this.clist.jobSalary=this.fivelist.jobSalary
            // console.log(this.clist, "c");
            this.$refs["subsidyase"].copyFromData(this.clist);
            this.$refs["last"].copyFromData(this.clist);
            this.$refs["performance"].copyFromData(this.clist);
            this.$refs["subsidy"].copyFromData(this.clist);
          } else {
            this.$message.error("失败");
          }
        })
        .catch(() => {});
    },

    //拿到表单数据
    getLayout() {
      this.thistime = this.formData.time;
      this.thisname = this.formData.name;
      this.thisnumber = this.formData.workNo;
      // console.log(this.formData,789987);
      setFilesApi
        .getLayout(this.formData.jobId)
        .then((res) => {
          if (res.success) {
            this.add.configurationFive = res.data.content.五险一金;
            this.five();
            this.add.configurationSubsidyase = res.data.content.基本工资;
            this.add.configurationLast = res.data.content.最终结算;
            this.add.configurationPerformance = res.data.content.绩效工资;
            this.add.configurationSubsidy = res.data.content.补贴工资;
            this.findM();
            this.jobSalary();
          } else {
            this.$message.error("失败");
          }
        })
        .catch(() => {});
    },
    //提交
    tijiao() {
      // let five = this.$refs["five"].returnFormData(); //拿出数据
      let subsidyase = this.$refs["subsidyase"].returnFormData();
      let last = this.$refs["last"].returnFormData();
      let performance = this.$refs["performance"].returnFormData();
      let subsidy = this.$refs["subsidy"].returnFormData();

      let salaryCalculationDto = {}; //填写的数据
      Object.assign(
        salaryCalculationDto,
        // five,
        subsidyase,
        last,
        performance,
        subsidy
      );
      let enterDate = this.formData.enterDate;
      let staffDto = this.formData; //原人员的数据
      let time = this.formData.time
      //console.log(this.formData)
      //delete this.formData.time;
      let obj = { salaryCalculationDto, staffDto, enterDate, time };
      setFilesApi
        .save(obj)
        .then((res) => {
          if (res.success) {
            this.$message.success("保存成功！");
            this.getLayout();
          } else {
            this.$message.error("失败");
          }
        })
        .catch(() => {});

      // console.log(obj,'这是a');
      // console.log(five, subsidyase, last, performance, subsidy, 777777);
    },
  },

  mounted() {
    // this.as()
    this.getLayout();
  },
};
</script>


<style lang="scss" scoped>
// .app-container{
//   background-color: #eeeeee;
// }
.btbox {
  height: 40px;
  line-height: 40px;
}

.documents-title {
  text-align: center;
  font-size: 24px;
  padding-bottom: 20px;
  font-weight: bold;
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
</style>