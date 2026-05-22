<template>
  <div style="padding: 20px; width: 100%">
    <template v-if="activeName == 'order'">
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
            <el-form-item label="客户" prop="customerId">
              <el-select
                style="width: 100%"
                filterable
                v-model="form.customerId"
                placeholder="请选择"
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
            <el-form-item label="业务员" prop="salesmanId">
              <el-select
                style="width: 100%"
                v-model="form.salesmanId"
                placeholder="请选择"
                filterable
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
          <el-col :span="8">
            <el-form-item label="配合人">
              <el-select
                style="width: 100%"
                v-model="form.cooperator"
                placeholder="请选择"
              >
                <el-option
                  v-for="item in users"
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
            <el-form-item label="区域" prop="regionId">
              <el-select v-model="form.regionId" placeholder="请选择">
                <el-option
                  v-for="item in regions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="交付日期" prop="deliveryDate">
              <el-date-picker
                v-model="form.deliveryDate"
                type="datetime"
                placeholder="选择日期"
                value-format="yyyy-MM-dd HH:mm:ss"
              >
              </el-date-picker>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="订单编号">
              <el-input v-model="form.orderCode" disabled></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="订单金额(元)" prop="orderAmount">
              <el-input
                type="number"
                v-model.number="form.orderAmount"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="成交日期" prop="dealDate">
              <el-date-picker
                v-model="form.dealDate"
                type="datetime"
                placeholder="选择日期时间"
                value-format="yyyy-MM-dd HH:mm:ss"
              >
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="合同生效时间">
              <el-date-picker
                v-model="form.contractDate"
                type="datetime"
                placeholder="选择日期"
                value-format="yyyy-MM-dd HH:mm:ss"
              >
              </el-date-picker>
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
          ></el-input>
        </el-form-item>
      </el-form>
      <p class="tabs_title" style="margin-bottom: 20px">订单明细</p>
      <div
        style="
          width: 100%;
          text-align: right;
          margin-bottom: 10px;
          padding: 0px 22px 0px 22px;
        "
      >
        <el-button
          size="mini"
          @click="addProduct"
          type="primary"
          :disabled="state != 'SAVED'"
          >添加产品</el-button
        >
      </div>
      <div style="padding: 22px">
        <el-table
          :data="form.orderDetailsDtoList"
          stripe
          border
          style="width: 100%"
        >
          <el-table-column label="产品和服务" width="180">
            <template slot-scope="scope">
              <el-input
                type="text"
                size="mini"
                v-model="scope.row.material"
                @click.native="showImportMaterial(scope.$index)"
              >
              </el-input>
            </template>
          </el-table-column>
          <el-table-column label="基本单位">
            <template slot-scope="scope">
              <el-input type="text" size="mini" v-model="scope.row.unit">
              </el-input>
            </template>
          </el-table-column>
          <el-table-column label="标准价格">
            <template slot-scope="scope">
              <el-input
                type="text"
                size="mini"
                v-model="scope.row.standardPrice"
              >
              </el-input>
            </template>
          </el-table-column>
          <el-table-column label="售价">
            <template slot-scope="scope">
              <el-input
                type="text"
                size="mini"
                @input="handleAmout(scope.$index, scope.row)"
                v-model="scope.row.price"
              >
              </el-input>
            </template>
          </el-table-column>
          <el-table-column label="数量">
            <template slot-scope="scope">
              <el-input
                type="text"
                @input="handleAmout(scope.$index, scope.row)"
                size="mini"
                v-model="scope.row.number"
              >
              </el-input>
            </template>
          </el-table-column>
          <el-table-column label="合计">
            <template slot-scope="scope">
              <el-input type="text" size="mini" v-model="scope.row.amount">
              </el-input>
            </template>
          </el-table-column>
          <el-table-column fixed="right" label="操作" width="50">
            <template slot-scope="scope">
              <el-button
                @click="delTableCol(scope.$index, scope.row)"
                type="text"
                :disabled="state != 'SAVED'"
                size="small"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
        <div
          style="
            width: 100%;
            text-align: right;
            margin-bottom: 10px;
            margin-top: 20px;
          "
        >
          <el-button
            size="mini"
            :disabled="
              state == 'DELETED' || state == 'FINISHED' || state == 'REVIEWED'
            "
            @click="save"
            type="primary"
            >保存</el-button
          >
          <el-button
            size="mini"
            :disabled="state != 'SAVED'"
            type="info"
            @click="handleReview"
            >审核</el-button
          >
        </div>
      </div>
    </template>
    <template v-else>
      <el-form
        class="form"
        :model="backform"
        ref="backrules"
        :rules="backrules"
        label-position="left"
        inline
      >
        <el-row>
          <el-col :span="8">
            <el-form-item label="客户">
              <el-input readonly v-model="backdata.customerName"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="订单编号">
              <el-input readonly v-model="backform.orderId"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="负责人" prop="leaderId">
              <el-select
                style="width: 100%"
                v-model="backform.leaderId"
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
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="回款方式" prop="payStyleId">
              <el-select
                style="width: 100%"
                v-model="backform.payStyleId"
                placeholder="请选择"
              >
                <el-option
                  v-for="item in paymethods"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="回款金额(元)" prop="amount">
              <el-input v-model="backform.amount"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="回款日期" prop="date">
              <el-date-picker
                v-model="backform.date"
                type="datetime"
                placeholder="选择日期"
                value-format="yyyy-MM-dd HH:mm:ss"
              >
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="备注" style="width: 100%">
          <el-input
            style="width: 500px"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 4 }"
            placeholder="请输入内容"
            v-model="backform.remark"
          ></el-input>
        </el-form-item>

        <el-form-item style="text-align: right; width: 100%">
          <el-button type="primary" @click="backsave">确认</el-button>
        </el-form-item>
      </el-form>
    </template>
  </div>
</template>
<script>
import Material from "@/components/material";
import {
  save,
  salesman,
  customerLv,
  chancePoolget,
  chancePoolDowndata,
  trade,
  customer,
  city,
  backsave,
  user,
  material,
  paymethod,
  region,
  review,
} from "@/api/crm/order";
import bus from "@/utils/bus";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
export default {
  props: {
    formData: {
      type: Object,
      default: null,
    },
    activeName: {
      type: String,
      default: "order",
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
  name: "eform",
  data() {
    return {
      state: "SAVED",
      regions: [],
      customers: [],
      users: [],
      props: {
        lazy: true,
        emitPath: false,
        async lazyLoad(node, resolve) {
          let { data } = node;
          let res = await city(data.key || null);
          if (res.data.content.length == 0) {
            resolve("");
          } else {
            resolve(res.data.content);
          }
        },
      },
      paymethods: [],
      materials: [],
      typedata: [],
      userdata: [],
      customerLvs: [],
      chancepools: [],
      trades: [],
      citys: [],
      form: {
        orderCode: "",
        modifiedPeopleId: "",
        customerId: "",
        customerName: "",
        dealDate: "",
        orderAmount: "",
        contractDate: "",
        deliveryDate: "",
        region: "",
        regionId: "",

        salesmanId: "",
        salesman: "",
        cooperator: "",
        remark: "",
        orderDetailsDtoList: [],
      },
      backform: {
        amount: "",
        createPeopleId: "",
        date: "",
        payStyleId: "",
        leaderId: "",
        remark: "",
        orderId: "",
      },
      rules: {
        customerId: [{ required: true, message: "请输入", trigger: "blur" }],
        // orderCode: [{ required: true, message: "请输入", trigger: "blur" }],

        customerLvId: [{ required: true, message: "请输入", trigger: "blur" }],
        salesmanId: [{ required: true, message: "请输入", trigger: "blur" }],
        chancePoolId: [{ required: true, message: "请输入", trigger: "blur" }],
        dealDate: [{ required: true, message: "请输入", trigger: "blur" }],
        deliveryDate: [{ required: true, message: "请输入", trigger: "blur" }],
        orderAmount: [{ required: true, message: "请输入", trigger: "blur" }],
        regionId: [{ required: true, message: "请输入", trigger: "blur" }],
      },
      backrules: {
        // customerId: [{ required: true, message: "请输入", trigger: "blur" }],
        payStyleId: [{ required: true, message: "请输入", trigger: "blur" }],
        amount: [{ required: true, message: "请输入", trigger: "blur" }],
        leaderId: [{ required: true, message: "请输入", trigger: "blur" }],
        date: [{ required: true, message: "请输入", trigger: "blur" }],
      },
      rowIndex: -1,
    };
  },
  created() {
    // 物料选择
    bus.$on("reception", this.reception);
    if (this.backdata) {
      this.backform.orderId = this.backdata.orderId;
    }
    this.init();
  },
  destroyed() {
    // 关闭bus时间监听，防止事件多次注册，回调异常
    bus.$off("reception");
  },
  mounted() {
    if (this.activeName == "order") {
      console.log(this.formData, "data");
      this.form = Object.assign(this.form, this.formData);
      this.state = this.form.state;
    } else {
      this.backform = this.backdata;
    }
  },
  methods: {
    reception(val) {
      if (val.length) {
        this.form.orderDetailsDtoList[this.rowIndex].materialId =
          val[0].materialId;
        this.form.orderDetailsDtoList[this.rowIndex].material = val[0].name;
        this.form.orderDetailsDtoList[this.rowIndex].unit = val[0].unit;
      }
    },
    showImportMaterial(index) {
      this.rowIndex = index;
      // 拿对应的dialog数据
      this.layerId = this.$layer.iframe({
        content: {
          content: Material,
          parent: this,
          data: {
            multiple: false,
          },
        },
        area: ["1000px", "740px"],
        title: "导入物料",
        shade: false,
        shadeClose: false,
        offset: iframeLocation(1000, 740),
        maxmin: false, // 开启最大化最小化
        resize: true, // 允许拉伸
      });
    },
    backsave() {
      this.$refs["backrules"].validate(async (v) => {
        if (v) {
          console.log(this.backform, "backform");
          let res = await backsave(this.backform);
          if (res.success) {
            this.$message.success("回款成功");
            this.$emit("handleAddTrue", true);
          }
        }
      });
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
    addProduct() {
      this.form["orderDetailsDtoList"].push({
        amount: 0,
        chanceId: "",
        createPeople: "",
        createPeopleId: "",
        gmtCreate: "",
        id: "",
        material: "",
        materialId: "",
        modifiedPeople: "",
        modifiedPeopleId: "",
        number: "",
        pid: "",
        price: "",
        standardPrice: 0,
        unit: "",
      });
    },
    //省市区
    getCheckedNodes(data) {
      console.log(data, "data");
    },
    async init() {
      //获取下拉数据
      let regions = await region();
      let getusers = await salesman();
      let customers = await customer();
      let users = await user();
      let materials = await material();
      let paymethods = await paymethod();
      this.regions = regions.data.content;
      this.paymethods = paymethods.data.content;
      this.materials = materials.data.content;
      this.users = users.data.content;
      this.customers = customers.data.content;
      //业务员
      this.userdata = getusers.data.content;
    },
    getname() {
      this.customers.forEach((v) => {
        if (v.value == this.form.customerId) {
          this.form.customerName = v.label;
        }
      });
      for (const item of this.regions) {
        if (item.key == this.form.regionId) {
          this.form["region"] = item.label;
          break;
        }
      }
      this.userdata.forEach((v) => {
        if (v.value == this.form.salesmanId) {
          this.form.salesman = v.label;
        }
      });
    },
    // 审核
    async handleReview() {
      if (this.form.orderAmount < 1) {
        return this.$message.warning("请填写订单金额!");
      }
      let res = await review(this.form);
      if (res.success) {
        this.state = res.data.content.state;
        this.$message.success("已审核");
      }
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
          if (this.form.salesmanId == "") {
            let factoryId = this.$store.state.user.user.id;
            this.form.salesmanId = factoryId;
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

            this.state = res.data.content.state;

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
  > p {
    width: 100%;
  }
  > .el-form-item {
    width: 48%;
    box-sizing: border-box;
  }
}
</style>
