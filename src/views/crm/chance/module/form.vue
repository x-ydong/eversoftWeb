<template>
  <div style="margin-top: 20px">
    <p class="tabs_title">基本信息</p>
    <el-form
      class="form"
      :model="form"
      ref="ruleform"
      :rules="rules"
      label-position="left"
      inline
    >
      <el-row>
        <el-col :span="8">
          <el-form-item label="客户名称" prop="customerName">
            <el-select
              allow-create
              filterable
              v-model="form.customerName"
              placeholder="请选择"
              style="width: 160px"
            >
              <el-option
                v-for="item in customers"
                :key="item.value"
                :label="item.label"
                :value="item.label"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="客户级别" prop="customerLvId">
            <el-select
              v-model="form.customerLvId"
              placeholder="请选择"
              style="width: 160px"
            >
              <el-option
                v-for="item in customerLvs"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item v-if="activeName == 'chance'" label="客户来源">
            <el-select
              v-model="form.customerSourceId"
              placeholder="请选择"
              style="width: 160px"
            >
              <el-option
                v-for="item in clueSources"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row>
        <el-col :span="8">
          <el-form-item label="客户行业" label-width="77px">
            <el-select
              v-model="form.tradeId"
              placeholder="请选择"
              style="width: 160px"
            >
              <el-option
                v-for="item in trades"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="项目预算" label-width="77px">
            <el-input
              type="number"
              v-model.number="form.budget"
              style="width: 160px"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item
            v-if="activeName == 'chance'"
            label="负责人"
            :prop="activeName == 'chance' ? 'salesmanId' : ''"
          >
            <el-select
              v-model="form.salesmanId"
              placeholder="请选择"
              :disabled="activeName != 'chance'"
              style="width: 160px"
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
        </el-col>
      </el-row>

      <el-row>
        <el-col :span="10">
          <el-form-item label="下次联系时间">
            <el-date-picker
              style="width: 190px"
              v-model="form.nextLinkTime"
              type="datetime"
              placeholder="选择日期时间"
              value-format="yyyy-MM-dd HH:mm:ss"
            >
            </el-date-picker>
          </el-form-item>
        </el-col>
        <el-col :span="14">
          <el-form-item label="详细地址">
            <el-input v-model="form.address" style="width: 345px"></el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="备注" style="width: 100%">
        <el-input
          style="width: 700px"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 4 }"
          placeholder="请输入内容"
          v-model="form.remark"
        >
        </el-input>
      </el-form-item>

      <div style="text-align: right; width: 100%">
        <el-button type="primary" @click="save">确定</el-button>
      </div>
    </el-form>
  </div>
</template>
<script>
import bus from "@/utils/bus";

import {
  customer,
  save,
  getuser,
  customerLv,
  chancePoolget,
  chancePoolDowndata,
  trade,
  city,
  clueSource,
} from "@/api/crm/chance";
export default {
  props: {
    formData: {
      type: Object,
      default: null,
    },
    activeName: {
      type: String,
      default: "chance",
    },
    layerid: {
      type: String,
      default: null,
    },
  },
  name: "form11",
  data() {
    return {
      props: {
        lazy: true,
        async lazyLoad(node, resolve) {
          let { data, level } = node;
          if (!data) {
            let res = await city();
            let datas = res.data.content.map((v) => ({
              value: v.label,
              key: v.key,
              label: v.label,
              leaf: level >= 2,
            }));
            resolve(datas);
          } else {
            let res = await city(data.key);
            let datas = res.data.content.map((v) => ({
              value: v.label,
              key: v.key,
              label: v.label,
              leaf: level >= 2,
            }));
            resolve(datas);
          }
        },
      },
      customers: [],
      clueSources: [],
      typedata: [],
      userdata: [],
      customerLvs: [],
      chancepools: [],
      trades: [],
      citys: [],
      form: {
        customerLv: "",
        customerSource: "",
        customerSourceId: "",
        customerLvId: "",
        customerName: "",
        tradeId: "",
        trade: "",
        linkman: "",
        phone: "",
        budget: "",
        //省市区
        city: "",
        province: "",
        region: "",
        address: "",
        nextLinkTime: "",
        chancePoolId: "",
        salesmanId: "",
        salesman: "",
        modifiedPeopleId: "",
      },
      rules: {
        customerName: [{ required: true, message: "请输入", trigger: "blur" }],

        linkman: [
          { required: true, message: "请输入", trigger: "blur" },
          {
            validator: (rule, value, callback) => {
              if (value.search(/\d/) == -1) {
                callback();
              } else {
                callback(new Error("不能含有数字"));
              }
            },
            trigger: "blur",
          },
        ],

        customerLvId: [{ required: true, message: "请输入", trigger: "blur" }],
        salesmanId: [{ required: true, message: "请输入", trigger: "blur" }],
        chancePoolId: [{ required: true, message: "请输入", trigger: "blur" }],
      },
    };
  },
  created() {
    bus.$on("refresh", this.init);
    this.init();
  },
  mounted() {
    if (this.formData != null) {
      this.form = this.formData;
    }
    if (this.activeName != "chance") {
      delete this.form.salesman;
      delete this.form.salesmanId;
    }
  },
  destroyed() {
    this.$layer.closeAll();

    bus.$off("refresh");
  },
  methods: {
    getcity(e) {
      console.log(e);
    },
    checkPhone() {
      let regPhone = /^1[3456789]\d{9}$/;
      if (this.form.phone != "" && !regPhone.test(this.form.phone)) {
        this.$message.error("手机号格式不正确");
        this.form.phone = "";
      }
    },
    //省市区
    getCheckedNodes(data) {
      console.log(data, "data");
    },
    async init() {
      //获取下拉数据
      let customerLvs = await customerLv();
      let getusers = await getuser();
      let pools = await chancePoolDowndata();
      let trades = await trade();
      let clueSources = await clueSource();
      let customers = await customer();
      this.customers = customers.data.content;
      this.clueSources = clueSources.data.content;
      // let citys = await city();
      // this.citys = citys.data.content;
      this.trades = trades.data.content;
      this.chancepools = pools.data.content;
      this.customerLvs = customerLvs.data.content;
      this.userdata = getusers.data.content;
    },
    getname() {
      for (let v of this.trades) {
        if (v.value == this.form.tradeId) {
          this.form.trade = v.label;
          break;
        }
      }
      for (let v of this.customerLvs) {
        if (v.value == this.form.customerLvId) {
          this.form.customerLv = v.label;
          break;
        }
      }
      for (let v of this.userdata) {
        if (v.value == this.form.salesmanId) {
          this.form.salesman = v.label;
          break;
        }
      }
      for (let v of this.clueSources) {
        if (v.value == this.form.customerSourceId) {
          this.form.customerSource = v.label;
          break;
        }
      }
      // this.trades.forEach((v) => {
      //     if (v.value == this.form.tradeId) {
      //     this.form.trade = v.label;
      //     break;
      //   }
      // });
      // this.customerLvs.forEach((v) => {
      //   if (v.value == this.form.customerLvId) {
      //     this.form.customerLv = v.label;
      //   }
      // });
      // this.userdata.forEach((v) => {
      //   if (v.value == this.form.salesmanId) {
      //     this.form.salesman = v.label;
      //   }
      // });
      // this.clueSources.forEach((v) => {
      //   if (v.value == this.form.customerSourceId) {
      //     this.form.customerSource = v.label;
      //   }
      // });
    },
    save() {
      // this.form["province"] = this.citys[0];
      // this.form["city"] = this.citys[1];
      // this.form["region"] = this.citys[2];
      this.$refs["ruleform"].validate(async (v) => {
        if (v) {
          this.getname();
          let id = this.form.id;
          //修改人
          if (id) {
            let modifiedPeopleId = this.$store.state.user.user.id;
            this.form.modifiedPeopleId = modifiedPeopleId;
          }
          //未选中负责人id
          if (this.form.salesmanId == "") {
            let factoryId = this.$store.state.user.user.id;
            this.form.salesmanId = factoryId;
          }
          console.log(this.form, "this.form");
          let add = await save(this.form);
          if (add.success) {
            if (id) {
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
            this.$layer.close(this.layerid);

            this.$emit("handleAddTrue", true);
          }
        } else {
        }
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.el-date-editor.el-input,
.el-date-editor.el-input__inner {
  width: 100%;
}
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
  // display: flex;
  // flex-wrap: wrap;
  // justify-content: space-between;
  > .el-form-item {
    width: 50%;
    box-sizing: border-box;
  }
  // > .el-form-item:nth-child(2n) {
  //   margin-left: 20px;
  // }
}
</style>
