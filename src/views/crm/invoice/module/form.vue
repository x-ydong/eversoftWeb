<template>
  <div style="box-sizing: border-box">
    <template>
      <el-form
        class="form"
        :model="form"
        ref="ruleform"
        :rules="rules"
        label-position="left"
        label-width="80px"
      >
        <p class="tabs_title">基本信息</p>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="客户名称" prop="customerId">
              <el-select
                filterable
                style="width: 100%"
                v-model="form.customerId"
                placeholder="请选择"
                @change="customerIdChang"
              >
                <el-option
                  v-for="item in customers"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="订单" prop="orderCode">
              <el-input
                readonly
                style="width: 100%"
                v-model="form.orderCode"
                placeholder="请输入内容"
              >
                <template slot="append"
                  ><i
                    style="cursor: pointer"
                    @click="addOrder"
                    class="el-icon-plus"
                  ></i
                ></template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="开票金额(元)" prop="amount">
              <el-input v-model="form.amount"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="开票日期" prop="date">
              <el-date-picker
                v-model="form.date"
                type="datetime"
                placeholder="选择日期"
                value-format="yyyy-MM-dd HH:mm:ss"
              >
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="开票类型" prop="invoiceStyleId">
              <el-select
                filterable
                style="width: 100%"
                v-model="form.invoiceStyleId"
                placeholder="请选择"
              >
                <el-option
                  v-for="item in invoiceStyles"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="负责人" prop="leaderId">
              <el-select
                filterable
                style="width: 100%"
                v-model="form.leaderId"
                placeholder="请选择"
              >
                <el-option
                  v-for="item in salesmans"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <p class="tabs_title">发票信息</p>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="税号" prop="taxCode">
              <el-input v-model="form.taxCode"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开票地址" prop="receiptAddress">
              <el-input v-model="form.receiptAddress"></el-input>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="8"> </el-col> -->
        </el-row>

        <!-- <el-form-item label="开票抬头" class="marLr" prop="title">
          <el-input v-model="form.title"></el-input>
        </el-form-item> -->

        <!-- <el-form-item label="电话"   prop="phone">
          <el-input type="number" v-model.number="form.phone"></el-input>
        </el-form-item> -->

        <!--
         
            <el-form-item label="开户银行" prop="bank">
              <el-input v-model="form.bank"></el-input>
            </el-form-item>
          
         
            <el-form-item label="开户账号" prop="account">
              <el-input v-model="form.account"></el-input>
            </el-form-item>
          
         -->

        <!-- <p class="tabs_title">寄送信息</p>

       
         
            <el-form-item label="联系人">
              <el-input v-model="form.linkman"></el-input>
            </el-form-item>
          
         
            <el-form-item label="联系方式">
              <el-input v-model="form.phone"></el-input>
            </el-form-item>
          
        
       
          <el-col :span="24">
            <el-form-item label="邮寄地址">
              <el-input
                type="textarea"
                :rows="2"
                placeholder="请输入内容"
                v-model="form.mailAddress"
              ></el-input>
            </el-form-item>
          
         -->

        <div style="text-align: right; width: 100%">
          <el-button @click="save" type="primary">确认</el-button>
        </div>
      </el-form>
    </template>
    <template v-if="dialogOrder">
      <el-dialog
        style="padding: 20px"
        append-to-body
        title="订单"
        :visible.sync="dialogOrder"
        width="50%"
      >
        <el-table
          v-loading="dialogOrderLoding"
          :data="tableData"
          style="width: 100%"
        >
          <el-table-column type="index" width="50" label="序号">
          </el-table-column>
          <template v-for="item in tableConfiguration">
            <el-table-column
              v-if="item.display"
              :key="item.id"
              :prop="item.field"
              :label="item.title"
              :width="item.width"
              align="center"
              :show-overflow-tooltip="item.field !== 'enabled'"
            >
              <template slot-scope="scope">
                <span>{{ scope.row[scope.column.property] }}</span>
              </template>
            </el-table-column>
          </template>
          <el-table-column fixed="right" label="操作" width="70">
            <template slot-scope="scope">
              <el-button size="mini" type="primary" @click="select(scope.row)">
                选择
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-dialog>
    </template>
  </div>
</template>
<script>
import { getconfig } from "@/api/crm/order";
import {
  save,
  salesman,
  invoiceStyle,
  customer,
  orderquery,
  billquery,
} from "@/api/crm/invoice";
import { getClient } from "@/api/production/schedule";
export default {
  props: {
    formData: {
      type: Object,
      default: null,
    },
    activeName: {
      type: String,
      default: "invoice",
    },
    backdata: {
      type: Object,
      default: null,
    },
    layerid: {
      type: String,
      default: null,
    },
  },
  name: "form",
  data() {
    return {
      dialogOrderLoding: false,
      tableConfiguration: [],
      tableData: [],
      dialogOrder: false,
      orderquerys: [],
      customers: [],
      invoiceStyles: [],
      users: [],
      salesmans: [],
      // props: {
      //   lazy: true,
      //   emitPath: false,
      //   async lazyLoad(node, resolve) {
      //     let { data } = node;
      //     let res = await city(data.key || null);
      //     if (res.data.content.length == 0) {
      //       resolve("");
      //     } else {
      //       resolve(res.data.content);
      //     }
      //   },
      // },
      paymethods: [],
      materials: [],
      typedata: [],
      userdata: [],
      customerLvs: [],
      chancepools: [],
      trades: [],
      citys: [],
      form: {
        customerId: "",
        customerName: "",
        leaderId: "",
        orderCode: "",
        leader: "",
        invoiceStyle: "",
        invoiceStyleId: "",
        linkman: "",
        modifiedPeopleId: "",
        receiptAddress: "",
        taxCode: "",
        phone: "",
        account: "",
        amount: "",
        bank: "",
        mailAddress: "",
        invoiceTitle: "",
        date: "",
      },
      rules: {
        customerId: [{ required: true, message: "请输入", trigger: "blur" }],
        // invoiceStyleId: [{ required: true, message: "请输入", trigger: "blur" }],
        date: [{ required: true, message: "请输入", trigger: "blur" }],
        dealDate: [{ required: true, message: "请输入", trigger: "blur" }],
        amount: [{ required: true, message: "请输入", trigger: "blur" }],
        leaderId: [{ required: true, message: "请输入", trigger: "blur" }],
        orderCode: [{ required: true, message: "请输入", trigger: "change" }],
        bank: [{ required: true, message: "请输入", trigger: "change" }],
        account: [
          { required: true, message: "请输入", trigger: "change" },
          {
            validator: (rule, value, callback) => {
              if (value.search(/[\u4e00-\u9fa5]+/g) == -1) {
                callback();
              } else {
                callback(new Error("不能含有中文"));
              }
            },
            trigger: "change",
          },
        ],
        // title: [
        //   { required: true, message: "请输入", trigger: "change" },
        // ],
        taxCode: [
          { required: true, message: "请输入", trigger: "change" },
          {
            validator: (rule, value, callback) => {
              if (value.search(/[\u4e00-\u9fa5]+/g) == -1) {
                callback();
              } else {
                callback(new Error("不能含有中文"));
              }
            },
            trigger: "change",
          },
        ],
        receiptAddress: [
          { required: true, message: "请输入", trigger: "change" },
        ],
        // phone: [
        //   { required: true, message: "请输入", trigger: "change" },
        //   {
        //     validator: (rule, value, callback) => {
        //       if (!/^1[3456789]\d{9}$/.test(value)) {
        //         callback(new Error("手机号格式不正确"));
        //       } else {
        //         callback();
        //       }
        //     },
        //     trigger: "blur",
        //   },
        // ],
      },
    };
  },
  created() {
    this.init();
  },
  mounted() {
    if (this.formData != {}) {
      console.log(this.formData);
      this.form = Object.assign(this.form, this.formData);
    }
  },
  methods: {
    async customerIdChang(val) {
      const res = this.customers.filter((item) => item.key == val);
      if (!res.length) return;

      const clientRes = await getClient({
        current: 1,
        size: 10,
        sort: "id,desc",
        enabled: 1,
        blurry: res[0].label,
      });
      if (!clientRes.success) return;
      const customer = clientRes.data.content[0];
      // 开票类型
      this.form.invoiceStyleId = customer.invoiceStyleId;
      // 税号
      this.form.taxCode = customer.taxCode;
      // 开票地址
      this.form.receiptAddress = customer.customerInvoice;
    },
    select(data) {
      this.form.customerId = data.customerId;
      this.form.orderCode = data.orderCode;
      this.form.amount = data.amount;
      this.form.orderId = data.orderId;
      this.dialogOrder = false;
      this.customerIdChang(data.customerId);
    },
    async addOrder() {
      this.dialogOrderLoding = true;
      this.dialogOrder = true;
      let resconfig = await getconfig();
      let resdata = await billquery({
        size: 100,
      });
      this.tableConfiguration = resconfig.data.content;
      this.filters(resdata.data.content);
    },
    handleAmout(index, row) {
      let number = row.number || 0;
      let price = row.price || 0;
      let amount = number * 1 * (price * 1);
      this.form.orderDetailsDtoList[index].amount = amount;
    },
    delTableCol(index, row) {
      this.form.orderDetailsDtoList.splice(index, 1);
    },

    //省市区
    getCheckedNodes(data) {
      console.log(data, "data");
    },
    filters(data) {
      let datas = data;
      datas.forEach((element) => {
        switch (element.state) {
          case "FINISHED":
            element.state = "完成";
            break;
          case "SAVED":
            element.state = "保存";
            break;
          case "OVER":
            element.state = "终止";
            break;
        }
      });

      this.tableData = datas;
      this.dialogOrderLoding = false;
    },
    async init() {
      //获取下拉数据
      let orderquerys = await orderquery();
      let getusers = await salesman();
      let invoiceStyles = await invoiceStyle();
      let customers = await customer();
      let salesmans = await salesman();
      this.orderquerys = orderquerys.data.content;
      this.salesmans = salesmans.data.content;
      this.customers = customers.data.content;
      this.invoiceStyles = invoiceStyles.data.content;
      //业务员
      this.userdata = getusers.data.content;
    },
    getname() {
      this.customers.forEach((v) => {
        if (v.value == this.form.customerId) {
          this.form.customerName = v.label;
        }
      });

      this.userdata.forEach((v) => {
        if (v.value == this.form.salesmanId) {
          this.form.salesman = v.label;
        }
      });
      this.salesmans.forEach((v) => {
        if (v.value == this.form.leaderId) {
          this.form.leader = v.label;
        }
      });
    },
    save() {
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
          if (this.form.leaderId == "") {
            let factoryId = this.$store.state.user.user.id;
            this.form.leaderId = factoryId;
          }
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
    height: 14px;
    margin-right: 10px;
    background-color: #1d92ff;
  }
}
.form {
  padding: 22px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  > p {
    width: 100%;
  }
  > .el-form-item {
    width: 48%;
    box-sizing: border-box;
  }
  // > .el-form-item:nth-child(2n-1) {
  //   margin-left: 20px;
  // }
}
// .marLr{
//    margin-left: 0px !important;
// }
</style>
