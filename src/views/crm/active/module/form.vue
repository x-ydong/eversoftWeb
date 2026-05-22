<template>
  <div style="margin-top:20px;padding:20px;width:100%">
    <p class="tabs_title">基本信息</p>
    <el-form
      class="form"
      :model="form"
      ref="ruleform"
      :rules="rules"
      label-position="top"
    >
      <el-form-item label="活动名称" prop="name">
        <el-input v-model="form.name"></el-input>
      </el-form-item>

      <el-form-item label="活动类型" prop="activityTypeId">
        <el-select
          style="width: 100%"
          v-model="form.activityTypeId"
          placeholder="请选择"
        >
          <el-option
            v-for="item in typedata"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="开始日期" prop="beginDate">
        <el-date-picker
          style="width: 100%"
          @change="changeDate"
          v-model="form.beginDate"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请输入"
        >
        </el-date-picker>
      </el-form-item>

      <el-form-item label="结束日期" prop="endDate">
        <el-date-picker
          @change="changeDate"
          style="width: 100%"
          v-model="form.endDate"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请输入"
        >
        </el-date-picker>
      </el-form-item>

      <el-form-item label="活动地点">
        <el-input v-model="form.location"></el-input>
      </el-form-item>

      <el-form-item label="负责人" prop="leaderId">
        <el-select
          style="width: 100%"
          v-model="form.leaderId"
          placeholder="请选择"
        >
          <el-option
            v-for="item in userdata"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="预计成本">
        <el-input type="number" v-model="form.expectedCost"></el-input>
      </el-form-item>

      <!-- <el-form-item label="实际成本">
            <el-input type="number" v-model.number="form.actualCost"></el-input>
          </el-form-item> -->

      <el-form-item label="预计收入">
        <el-input type="number" v-model.number="form.expectedIncome"></el-input>
      </el-form-item>

      <!-- <el-form-item label="实际收入">
            <el-input type="number" v-model.number="form.actualIncome"></el-input>
          </el-form-item> -->

      <!-- 
          <el-form-item label="负责人" prop="leaderId">
            <el-select
              style="width: 100%"
              v-model="form.leaderId"
              placeholder="请选择"
            >
              <el-option
                v-for="item in userdata"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
         -->

      <el-form-item label="备注">
        <el-input
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4 }"
          v-model="form.remark"
        ></el-input>
      </el-form-item>

      <div style="width: 100%; text-align: right">
        <el-button type="primary" @click="save">确定</el-button>
      </div>
    </el-form>
  </div>
</template>
<script>

import { save, gettype, getuser, getstate } from "@/api/crm/activity";
import bus from "@/utils/bus";

export default {
  props: {
    formData: {
      type: Object,
      default: null,
    },
    layerid:{
       type:String,
       default:null
    }
     
  },
  name: "form",
  data() {
    return {
      typedata: [],
      userdata: [],
      statedata: [],
      options: [],
      form: {
        remark: "",
        location: "",
        leader: "",
        //预计成本
        expectedCost: "",
        // 预计收入
        expectedIncome: "",
        beginDate: "",
        endDate: "",
        actualCost: "",
        actualIncome: "",
        activityState: "",
        //活动类型id
        activityTypeId: "",
        //活动状态id
        // activityStateId: "",
        name: "",
        leaderId: "",
        leader: "",
        //活动类型
        activityType: "",
      },
      rules: {
        name: [
          { required: true, message: "请输入", trigger: "blur" }
        ],
        activityTypeId: [
          { required: true, message: "请输入", trigger: "blur" },
        ],
        beginDate: [
          { required: true, message: "请选择开始时间", trigger: "change" },
          {
            validator: (rulue, value, callback) => {
              if (!this.form.beginDate || !this.form.endDate) {
                callback();
                return;
              }
              if (this.form.beginDate > this.form.endDate) {
                callback(new Error("开始时间不能晚于结束时间"));
              } else {
                callback();
              }
            },
            trigger: "change",
          },
        ],
        endDate: [
          { required: true, message: "请选择结束时间", trigger: "change" },
          {
            validator: (rulue, value, callback) => {
              if (!this.form.beginDate || !this.form.endDate) {
                callback();
                return;
              }
              if (this.form.beginDate > this.form.endDate) {
                callback(new Error("结束时间不能早于开始时间"));
              } else {
                callback();
              }
            },
            trigger: "change",
          },
        ],
        leaderId: [{ required: true, message: "请输入", trigger: "blur" }],
        activityStateId: [
          { required: true, message: "请输入", trigger: "blur" },
        ],
      },
    };
  },
   destroyed() {
    bus.$off("refresh");
  },
  created() {
    bus.$on("refresh",this.init);
    this.init();
  },
  mounted() {
    console.log(this.$refs["ruleform"]);
    if (this.formData != null) {
      this.form = this.formData;
    }
  },
  methods: {
    changeDate() {
      this.$refs.ruleform.validateField("endDate");
      this.$refs.ruleform.validateField("beginDate");
    },
    async init() {
      let typedata = await gettype();
      let user = await getuser();
      let state = await getstate();
      this.typedata = typedata.data.content;
      this.userdata = user.data.content;
      this.statedata = state.data.content;
    },
    getname() {
      this.typedata.forEach((v) => {
        if (v.value == this.form.activityTypeId) {
          this.form.activityType = v.label;
        }
      });
      this.userdata.forEach((v) => {
        if (v.value == this.form.leaderId) {
          this.form.leader = v.label;
        }
      });
      this.statedata.forEach((v) => {
        if (v.value == this.form.activityStateId) {
          this.form.activityState = v.label;
        }
      });
    },
    save() {

      this.$refs["ruleform"].validate(async (v) => {
        if (v) {
          this.getname();
          if(this.form.id){
               this.form['modifiedPeopleId']   =   this.$store.state.user.user.id
               this.form['modifiedPeople']   =   this.$store.state.user.user.username

          }
          let add = await save(this.form);
          if (add.success) {
            if (this.form.id) {
              this.$message({
                message: "编辑成功",
                type: "success",
              });
            } else {
              this.$message({
                message: "添加成功",
                type: "success",
              });
            }
            this.$emit("handleAddTrue", true);
            this.$layer.close(this.layerid)
          }
        } else {
        }
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.tabs_title {
  display: inline-block;
  font-weight: bold;
  color: black;
  &::before {
    content: "";
    display: inline-block;
    width: 4px;
    margin: 0px 10px;
    height: 14px;
    background-color: #1d92ff;
  }
}
.form {
  padding: 22px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  > .el-form-item {
    width: 48%;
    box-sizing: border-box;
  }
  
}
</style>