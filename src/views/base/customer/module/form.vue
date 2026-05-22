<template>
  <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :before-close="crud.cancelCU"
    :visible="crud.status.cu > 0"
    :title="crud.status.title"
    width="700px"
  >
    <el-form
      ref="form"
      :inline="true"
      :model="form"
      :rules="rules"
      size="small"
      label-width="80px"
    >
      <el-form-item label="客户类型" prop="customerTypeId">
        <el-select
          v-model="form.customerTypeId"
          placeholder="请选择"
          style="width: 200px"
          @visible-change="queryCus($event)"
        >
          <el-option
            v-for="item in customerType"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="客户编号">
        <el-input v-model="form.code" style="width: 200px" />
      </el-form-item>

      <el-form-item label="客户名称" prop="name">
        <el-input v-model="form.name" style="width: 490px" />
      </el-form-item>

      <!-- 编辑状态下下拉选择联系人 -->
      <el-form-item v-if="crud.status.edit === 1" label="联系人">
        <el-select
          v-model="form.linkman"
          placeholder="请选择"
          style="width: 170px; margin-right: 5px;"
          @change="linkChange"
          @visible-change="getLinkMan($event)"
        >
          <el-option
            v-for="item in linkMan"
            :key="item.id"
            :label="item.linkman"
            :value="item.linkman"
          />
        </el-select>
        <el-tooltip content="新增联系人" placement="top">
          <el-button :disabled="!form.id" type="text" @click="addNewLink" style="padding: 0;"
            ><i class="el-icon-circle-plus-outline" />
          </el-button>
        </el-tooltip>
      </el-form-item>
      <!-- 新增 -->
      <el-form-item v-else label="联系人" prop="linkman">
        <el-input v-model="form.linkman" clearable style="width: 170px; margin-right: 5px;" />
        <el-tooltip content="新增联系人" placement="top">
          <el-button :disabled="!form.id" type="text" @click="addNewLink" style="padding: 0;"
            ><i class="el-icon-circle-plus-outline" />
          </el-button>
        </el-tooltip>
      </el-form-item>

      <el-form-item label="客户简称" prop="shortName">
        <el-input v-model="form.shortName" style="width: 200px" />
      </el-form-item>

      <el-form-item label="职位" prop="position">
        <el-input v-model="form.position" style="width: 200px" />
      </el-form-item>
      <el-form-item label="结算方式" prop="settleStyleId">
        <el-select
          v-model="form.settleStyleId"
          placeholder="请选择"
          style="width: 200px"
          @visible-change="getSettleStyle"
        >
          <el-option
            v-for="item in settleStyle"
            :key="item.key"
            :label="item.label"
            :value="item.key"
            :disabled="item.enableLocation"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="联系电话" clearable prop="tel">
        <el-input v-model="form.tel" style="width: 200px" />
      </el-form-item>
      <el-form-item label="付款方式" prop="payStyleId">
        <el-select
          v-model="form.payStyleId"
          placeholder="请选择"
          style="width: 200px"
          @visible-change="getPayStyle"
        >
          <el-option
            v-for="item in payStyle"
            :key="item.key"
            :label="item.label"
            :value="item.key"
            :disabled="item.enableLocation"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="交货方式" prop="arriveStyleId">
        <el-select
          v-model="form.arriveStyleId"
          placeholder="请选择"
          style="width: 200px"
          @visible-change="getArriveStyle"
        >
          <el-option
            v-for="item in arriveStyle"
            :key="item.key"
            :label="item.label"
            :value="item.value"
            :disabled="item.enableLocation"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="运费承担" prop="freightPay">
        <el-select
          v-model="form.freightPay"
          placeholder="请选择"
          style="width: 200px"
          @visible-change="getFreightPay"
        >
          <el-option
            v-for="item in freightPay"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            :disabled="item.enableLocation"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="业务员" prop="salesmanIds">
        <el-select
          v-model="form.salesmanIds"
          multiple
          placeholder="请选择"
          style="width: 200px"
        >
          <el-option
            v-for="item in counterMan"
            :key="item.id"
            :label="item.username"
            :value="item.id"
            :disabled="!item.enabled"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="跟单员" prop="salesmanId">
        <el-select
          v-model="form.followIds"
          multiple
          placeholder="请选择"
          style="width: 200px"
        >
          <el-option
            v-for="item in followMan"
            :key="item.id"
            :label="item.username"
            :value="item.id"
            :disabled="!item.enabled"
          />
        </el-select>
      </el-form-item>

      <el-form-item v-if="crud.status.edit === 1" label="客户地址">
        <el-select clearable v-model="form.addressId" placeholder="请选择" style="width: 200px" @visible-change="getAddress($event)" @change="changeAdress">
          <el-option v-for="item in customerAdress" :key="item.id" :label="item.address" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item v-else label="客户地址" prop="address">
        <el-input v-model="form.address" clearable placeholder="请选择" style="width: 200px" />
      </el-form-item>
      
      <el-form-item label="开票方式" prop="invoiceStyleId">
        <el-select
          v-model="form.invoiceStyleId"
          placeholder="请选择"
          style="width: 200px"
          @visible-change="getInvoiceStyle"
        >
          <el-option
            v-for="item in invoiceStyle"
            :key="item.key"
            :label="item.label"
            :value="item.key"
            :disabled="item.enableLocation"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="开票单位" clearable>
        <el-input v-model="form.customerInvoice" style="width: 200px" type="text" />
      </el-form-item>
      <el-form-item label="开票地址" clearable>
        <el-input v-model="form.invoiceAddress" style="width: 200px" type="text" />
      </el-form-item>

      <el-form-item label="税号" clearable>
        <el-input v-model="form.taxCode" style="width: 200px" type="text" />
      </el-form-item>
      <el-form-item label="开票电话" clearable>
        <el-input v-model="form.invoiceTel" style="width: 200px" type="text" />
      </el-form-item>

      <el-form-item label="银行名称" clearable>
        <el-input v-model="form.bankName" style="width: 200px" type="text" />
      </el-form-item>
      <el-form-item label="开票邮箱" clearable>
        <el-input v-model="form.invoiceEmail" style="width: 200px" type="text" />
      </el-form-item>

      <el-form-item label="银行账户" clearable>
        <el-input v-model="form.bankCode" style="width: 200px" type="text" />
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="crud.cancelCU"> 取消 </el-button>
      <el-button
        :loading="crud.status.cu === 2"
        type="primary"
        @click="crud.submitCU"
      >
        确认
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import bus from "@/utils/bus";
import { form } from "@crud/crud";
import { buttonPermission } from "@/utils/permission";
import {
  getSettleStyle,
  getInvoiceStyle,
  getPayStyle,
  getFreightPay,
  getArriveStyle,
} from "@/api/base/customer";
import CRUD, { presenter } from '@crud/crud'
const defaultForm = {
  id: null,
  code: "",
  name: "",
  linkman: "",
  customerTypeId: null,
  shortName: "",
  giftRate: "",
  tel: "",
  position: "",
  salesmanIds: [],
  enabled: true,
  address: "",
  customerLvId: "",
  followIds: [],
  salesmanList: [],
  followList: [],
  customerInvoice: null, // 开票单位
  taxCode: null, // 税号
  bankCode: null, // 银行账户
  cooperationDate: null, // 盒子日期
  bankName: null, // 银行名称
  settleStyleId: null, // 结算方式id
  invoiceStyleId: null, // 开票方式id
  payStyleId: null, // 付款方式id
  arriveStyleId: null, // 交货方式
  freightPay: null, // 运费承担
  nextMonth: null, // 下几月
  openAccountDay: null, // 立账日
  creditPeriod: null, // 信用期限
  receiptDay: null, // 收款日
  creditLimit: null, // 信用额度
  invoiceAddress: null, // 开票地址
  invoiceTel: null, // 开票电话
  invoiceEmail: null, // 开票邮箱
};
export default {
  mixins: [form(defaultForm)],
  props: {
    customerAdress: {
      type: Array,
      required: true
    },
    customers: {
      type: Array,
      required: true,
    },
    customerType: {
      type: Array,
      required: true,
    },
    counterMan: {
      type: Array,
      required: true,
    },
    followMan: {
      type: Array,
      required: true,
    },
    customer: {
      type: Array,
      required: true,
    },
    customerLvArray: {
      type: Array,
      required: true,
    },
    // 客户区域
    customerRegionArray: {
      type: Array,
      required: true,
    },
    // 客户所属行业
    tradeArray: {
      type: Array,
      required: true,
    },
    linkMan: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      rules: {
        customerTypeId: [
          { required: true, message: "请选择客户类型", trigger: "change" },
        ],
        name: [{ required: true, message: "请输入名称", trigger: "blur" }],
        // code: [{ required: true, message: '请输入档案编号', trigger: 'blur' }],
        linkman: [
          { required: true, message: "请选择联系人", trigger: "change" },
        ],
        addressId: [{ required: true, message: "请选择客户地址", trigger: "change" }],
        tel: [{ required: true, message: "请输入联系电话", trigger: "blur" }],
        invoiceStyleId: [
          { required: true, message: "请输入开票方式", trigger: "blur" },
        ],
      },
      settleStyle: [],
      invoiceStyle: [],
      payStyle: [],
      freightPay: [],
      arriveStyle: [],
      oldNewArray: [
        {
          value: "旧",
          label: "旧",
        },
        {
          value: "新",
          label: "新",
        },
      ],
      isOldNew: buttonPermission("customer:oldNew"),
    };
  },
  created() {
    this.$parent.getCustomerType();
    this.$parent.getCounterman();
    this.$parent.getCustomerLvDict();
    this.$parent.getFollowman();
    this.$parent.getCustomerSource();
    this.$parent.getCustomerRegion();
    this.$parent.getTrade();
    this.getSettleStyle();
    this.getInvoiceStyle();
    this.getPayStyle();
    this.getFreightPay();
    this.getArriveStyle();
  },
  mounted() {
    bus.$on('refresh', this.refresh)
    // this.$parent.getLinkById(this.form.id)
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off('refresh')
  },
  methods: {
    [CRUD.HOOK.afterToCU](crud, form) {
      this.$parent.getAddress(form.id);
    },
    changeAdress(val) {
      if (val && val != '') {
        console.log(val);
        let list = this.customerAdress.filter(i => i.id == val);
        this.form.address = list[0].address;
      } else {
        this.form.address = "";
      }
    },
    refresh() {
      this.$emit("refresh")
    },
    addNewLink() {
      this.$parent.openLink(this.form.id);
    },

    getAddress(e) {
      if (e) {
        if (this.form.id) {
          this.$parent.getAddress(this.form.id);
        }
      }
    },

    // 联系人选择改变时
    linkChange(e) {
      const list = this.linkMan;
      const linkman = list.filter((item) => {
        return item.linkman === e;
      });
      this.form.tel = linkman[0].tel;
      this.form.position = linkman[0].position;
    },

    queryCus(e) {
      if (e && this.$parent.getCustomerType) {
        this.$parent.getCustomerType();
      }
    },

    getLinkMan(e) {
      if (e) {
        if (this.form.id) {
          this.$parent.getLinkMan(this.form.id);
        }
      }
    },

    getCounterman(e) {
      if (e && this.$parent.getCounterman) {
        this.$parent.getCounterman();
      }
    },
    getCustomerLvDict(e) {
      if (e && this.$parent.getCustomerLvDict) {
        this.$parent.getCustomerLvDict();
      }
    },
    getCustomerRegion(e) {
      if (e && this.$parent.getCustomerRegion) {
        this.$parent.getCustomerRegion();
      }
    },
    getTrade(e) {
      if (e && this.$parent.getTrade) {
        this.$parent.getTrade();
      }
    },
    // 结算方式
    async getSettleStyle() {
      const res = await getSettleStyle();
      if (res.success) {
        this.settleStyle = res.data.content;
      }
    },
    // 开票方式
    async getInvoiceStyle() {
      const res = await getInvoiceStyle();
      if (res.success) {
        this.invoiceStyle = res.data.content;
      }
    },
    // 支付方式
    async getPayStyle() {
      const res = await getPayStyle();
      if (res.success) {
        this.payStyle = res.data.content;
      }
    },
    // 运费承担
    async getFreightPay() {
      const res = await getFreightPay();
      if (res.success) {
        this.freightPay = res.data.content;
      }
    },
    // 交货方式
    async getArriveStyle() {
      const res = await getArriveStyle();
      if (res.success) {
        this.arriveStyle = res.data.content;
      }
    },
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>
