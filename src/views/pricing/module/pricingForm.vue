<template>
  <el-dialog
    id="nuclear_sheet"
    append-to-body
    :close-on-click-modal="false"
    :before-close="beforeClose"
    :visible="dialogVisible"
    width="1280px"
  >
    <div class="header">
      <div class="h_title">
        <h3>
          核报价费用明细
        </h3>
        <el-button
          type="text"
          class="close_btn ml-10"
          @click="beforeClose"
        >
          <i class="el-icon-close" />
        </el-button>
      </div>
      <div class="option flex">
        <div class="info_item flex">
          <div class="tit">
            客户名称
          </div>
          <div
            class="val text_hidden"
            style="width:180px"
          >
            {{ form.customerName || "" }}
          </div>
        </div>
        <div class="info_item flex ml-10">
          <div class="tit">
            成品名称
          </div>
          <div
            class="val text_hidden"
            style="width:180px"
          >
            {{ form.materialName || "" }}
          </div>
        </div>
        <div class="info_item flex ml-10">
          <div class="tit">
            数量
          </div>
          <div class="val text_hidden">
            {{ form.number }}
          </div>
        </div>
        <div class="info_item flex ml-10">
          <div class="tit">
            单价
          </div>
          <div class="val text_hidden">
            {{ form.price }}
          </div>
        </div>
        <div class="info_item flex ml-10">
          <div class="tit">
            金额
          </div>
          <div class="val text_hidden">
            {{ form.amount }}
          </div>
        </div>
        <div class="info_item flex ml-10">
          <div class="tit">
            最终确认价
          </div>
          <div
            id="header_input"
            style="width:80px"
          >
            <el-input
              size="mini"
              type="number"
              v-model="form.finalMoney"
              @blur="finalChange"
            ></el-input>
          </div>
        </div>
        <div class="info_item flex ml-10">
          <div class="tit">
            盈亏%
          </div>
          <div
            id="header_input"
            style="width:80px"
          >
            <el-input
              size="mini"
              readonly
              v-model="form.profitLossCoefficient"
            ></el-input>
          </div>
        </div>
      </div>
    </div>
    <div
      class="table_box flex"
      style="height: 150px;"
    >
      <div class="left_tit flex">
        用料核算明细
        <columnEditor
          :table-column="matColumn"
          table-type="materils"
          @refreshColumn="refreshColumn"
        />
      </div>
      <div
        class="table"
        id="table"
      >
        <el-table
          size="mini"
          :data="form.pricingCostMaterialDtoList"
          style="width: 100%;"
          height="142px"
        >
          <el-table-column
            label="序号"
            type="index"
            width="50"
          >
          </el-table-column>
          <template v-for="(item, index) in matColumn">
            <el-table-column
              v-if="item.display"
              :key="index"
              :prop="item.field"
              :label="item.title"
              :width="index === matColumn.length - 1 ? null : item.width"
              :show-overflow-tooltip="true"
              align="center"
            >
              <template slot-scope="scope">
                <el-input
                  v-if="item.field === 'stockPrice'||item.field === 'managementCoefficient'"
                  type="number"
                  size="mini"
                  v-model="scope.row[scope.column.property]"
                  @input="(val) => {settlementAmountCalc(val, scope.$index)}"
                >
                </el-input>
                <span
                  v-else-if="item.field === 'price'"
                >{{scope.row.price.toFixed(priceDecimal)}}
                </span>
                <span
                  v-else-if="item.field === 'number'"
                >{{scope.row.number.toFixed(numberDecimal)}}</span>
                <span
                  v-else-if="item.field === 'money'"
                >{{scope.row.money.toFixed(amountDecimal)}}</span>
                <span v-else>{{ scope.row[scope.column.property] }}</span>
              </template>
            </el-table-column>
          </template>
        </el-table>
      </div>
    </div>
    <div
      class="table_box flex"
      style="height: 150px;"
    >
      <div class="left_tit flex">
        工费核算明细
        <columnEditor
          :table-column="prsColumn"
          table-type="process"
          @refreshColumn="refreshColumn"
        />
      </div>
      <div
        class="table"
        id="table"
      >
        <el-table
          size="mini"
          :data="form.pricingCostProcessDtoList"
          style="width: 100%;"
          height="142px"
        >
          <el-table-column
            label="序号"
            type="index"
            width="50"
          >
          </el-table-column>
          <template v-for="(item, index) in prsColumn">
            <el-table-column
              v-if="item.display"
              :key="index"
              :prop="item.field"
              :label="item.title"
              :width="index === prsColumn.length - 1 ? null : item.width"
              :show-overflow-tooltip="true"
              align="center"
            >
              <template slot-scope="scope">
                <el-input
                  v-if="
                    item.field === 'manualPrice' ||
                      item.field === 'manualNumber'
                    // ||item.field === 'manualMoney'
                  "
                  type="number"
                  size="mini"
                  v-model="scope.row[scope.column.property]"
                  @input="handleInput"
                >
                </el-input>
                <span
                  v-else-if="item.field === 'price'"
                >{{scope.row.price ? scope.row.price.toFixed(priceDecimal) : (0).toFixed(priceDecimal)}}</span>
                <span
                  v-else-if="item.field === 'number'"
                >{{scope.row.number?scope.row.number.toFixed(numberDecimal):(0).toFixed(numberDecimal)}}</span>
                <span
                  v-else-if="item.field === 'money'"
                >{{scope.row.money?scope.row.money.toFixed(amountDecimal):(0).toFixed(amountDecimal)}}</span>
                <span v-else>{{ scope.row[scope.column.property] }}</span>
              </template>
            </el-table-column>
          </template>
        </el-table>
      </div>
    </div>
    <div class="amount_total flex">
      <div class="label">
        料工总金额
      </div>
      <div class="val">
        <el-input
          size="mini"
          v-model="form.money"
          style="width:100px"
          readonly
        ></el-input>
      </div>
      <div class="val">
        元
      </div>
    </div>
    <div
      class="table_box flex"
      style="height: 250px;"
    >
      <div class="left_tit flex">
        其他费用
      </div>
      <div class="content_box flex">
        <div class="price_content flex">
          <div class="price_item flex">
            <span>模具费 </span>
            <el-input
              size="mini"
              class="input_style"
              v-model="form.pricingCostOtherDto.mould"
              @blur="calcAccount"
            ></el-input>
          </div>
          <div class="price_item flex">
            <span>折旧费</span>
            <el-input
              size="mini"
              class="input_style"
              v-model="form.pricingCostOtherDto.depreciation"
              @blur="calcAccount"
            ></el-input>
          </div>

          <div class="price_item flex">
            <span>装版费 </span>
            <el-input
              size="mini"
              class="input_style"
              @blur="calcAccount"
              v-model="form.pricingCostOtherDto.installed"
            ></el-input>
          </div>

          <div class="price_item flex">
            <span>包装费 </span>
            <el-input
              size="mini"
              @blur="calcAccount"
              v-model="form.pricingCostOtherDto.packaging"
              class="input_style"
            ></el-input>
          </div>
          <div class="price_item flex">
            <span>物流费 </span>
            <el-input
              @blur="calcAccount"
              v-model="form.pricingCostOtherDto.transport"
              size="mini"
              class="input_style"
            ></el-input>
          </div>
          <div class="price_item flex">
            <span>综合耗材 </span>
            <el-input
              @blur="calcAccount"
              v-model="form.pricingCostOtherDto.consumables"
              size="mini"
              class="input_style"
            ></el-input>
          </div>
          <div class="price_item flex">
            <span> 税费 </span>
            <el-input
              size="mini"
              @blur="calcAccount"
              v-model="form.pricingCostOtherDto.rate"
              class="input_style"
            ></el-input>
          </div>
          <div class="price_item flex">
            <span>其他费 </span>
            <el-input
              @blur="calcAccount"
              v-model="form.pricingCostOtherDto.other"
              size="mini"
              class="input_style"
            ></el-input>
          </div>
          <div class="price_item flex">
            <span>管理系数 </span>
            <el-input
              v-model="form.pricingCostOtherDto.managementCoefficient"
              size="mini"
              class="input_style"
              readonly
            >
              <span slot="suffix">%</span>
            </el-input>
          </div>
          <div class="price_item flex">
            <span>管理费 </span>
            <el-input
              @blur="calcAccount"
              size="mini"
              class="input_style"
              v-model="form.pricingCostOtherDto.management"
            ></el-input>
          </div>
          <div class="price_item flex">
            <span>业务系数 </span>
            <el-input
              v-model="form.pricingCostOtherDto.businessCoefficient"
              size="mini"
              class="input_style"
              readonly
            >
              <span slot="suffix">%</span>
            </el-input>
          </div>
          <div class="price_item flex">
            <span>业务费 </span>
            <el-input
              @blur="calcAccount"
              v-model="form.pricingCostOtherDto.business"
              size="mini"
              class="input_style"
            ></el-input>
          </div>
        </div>
        <div class="chart_box">
          <pieChart
            :height="'250px'"
            :propData="pieChartData"
            ref="pc"
          ></pieChart>
        </div>
      </div>
    </div>
    <div
      class="table_box flex"
      style="height:160px"
    >
      <div class="left_tit flex">
        明细汇总
      </div>
      <div
        class="table"
        id="table"
        style="width:calc(100% - 400px)"
      >
        <el-table
          size="mini"
          :data="form.pricingCostSummaryDtoList"
          style="width: 100%;"
          height="152px"
        >
          <el-table-column
            type="index"
            width="50"
            label="序号"
          >
          </el-table-column>
          <el-table-column
            prop="partName"
            label="部件名称"
            width="180"
          >
          </el-table-column>
          <el-table-column
            prop="number"
            label="数量"
            width="180"
          >
          </el-table-column>
          <el-table-column
            prop="materialTotal"
            label="纸张费用合计"
          >
          </el-table-column>
          <el-table-column
            prop="processTotal"
            label="工艺费用合计"
          >
          </el-table-column>
          <el-table-column
            prop="total"
            label="总计"
          > </el-table-column>
        </el-table>
      </div>
      <div class="price_account">
        <div class="list_item flex">
          <div class="label">
            数量
            <el-input
              size="mini"
              style="width:80px"
              v-model="form.pricingCostOfferDto.number1"
            ></el-input>
          </div>
          <div class="label">
            金额
            <el-input
              size="mini"
              style="width:80px"
              v-model="form.pricingCostOfferDto.money1"
            ></el-input>
          </div>
          <div class="label">
            单价
            <el-input
              size="mini"
              style="width:80px"
              v-model="form.pricingCostOfferDto.price1"
            ></el-input>
          </div>
        </div>
        <div class="list_item flex">
          <div class="label">
            数量
            <el-input
              size="mini"
              style="width:80px"
              v-model="form.pricingCostOfferDto.number2"
            ></el-input>
          </div>
          <div class="label">
            金额
            <el-input
              size="mini"
              style="width:80px"
              v-model="form.pricingCostOfferDto.money2"
            ></el-input>
          </div>
          <div class="label">
            单价
            <el-input
              size="mini"
              style="width:80px"
              v-model="form.pricingCostOfferDto.price2"
            ></el-input>
          </div>
        </div>
        <div class="list_item flex">
          <div class="label">
            数量
            <el-input
              size="mini"
              style="width:80px"
              v-model="form.pricingCostOfferDto.number3"
            ></el-input>
          </div>
          <div class="label">
            金额
            <el-input
              size="mini"
              style="width:80px"
              v-model="form.pricingCostOfferDto.money3"
            ></el-input>
          </div>
          <div class="label">
            单价
            <el-input
              size="mini"
              style="width:80px"
              v-model="form.pricingCostOfferDto.price3"
            ></el-input>
          </div>
        </div>
      </div>
    </div>
    <div class="btn_box flex">
      <el-button
        size="mini"
        :disabled="!canSave"
        @click="save"
      >保存</el-button>
      <!-- <el-button size="mini">打印</el-button> -->
      <el-button
        size="mini"
        @click="beforeClose"
      >关闭</el-button>
    </div>
  </el-dialog>
</template>

<script>
import pieChart from "@/components/Echarts/PieChart";
import crudPrice from "@/api/pricing";
import columnEditor from "@/components/ColumnEditor2";
import { accMul, accAdd, accDevide } from "@/utils/math.js";
export default {
  name: "pricingForm",
  components: { columnEditor, pieChart },
  data() {
    return {
      dialogVisible: false,
      totalAmount: "",
      tableData: [],
      form: {
        pricingCostMaterialDtoList: [],
        pricingCostOtherDto: {},
        pricingCostProcessDtoList: [],
        pricingCostSummaryDtoList: [],
        pricingCostOfferDto: {},
      },
      matColumn: [],
      prsColumn: [],
      sumColumn: [],
      pieChartData: {
        matPrice: 0,
        prosPrice: 0,
      },
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
    };
  },
  props: {
    canSave: {
      type: Boolean,
      default: true,
    },
  },
  methods: {
    finalChange() {
      if (this.form.finalMoney) {
        //正常算法
        //let rst = Number(this.form.finalMoney) / Number(this.form.price) - 1;
        //盈亏系数=最终确认价/[核价单价/(1+管理系数)]-1
        //御天算法
        let rst =
          (this.form.finalMoney /
            (this.form.price /
              (1 + this.form.pricingCostOtherDto.managementCoefficient / 100)) -
            1) *
          100;
        this.$set(this.form, "profitLossCoefficient", rst.toFixed(2)); //盈亏系数
      }
    },

    //计算用料结算单价
    settlementAmountCalc(val, index) {
      const row = this.form.pricingCostMaterialDtoList[index];
      let rst = accMul(
        Number(row.stockPrice) || 0,
        (Number(row.managementCoefficient) || 0) / 100 + 1,
        this.priceDecimal
      );
      let s_amount = accMul(rst,row.number,this.amountDecimal);
      this.$nextTick(() => {
        this.$set(row, "price", parseFloat(rst));
        this.$set(row, "money", parseFloat(s_amount));
      });
    },

    calcAccount() {
      this.calManagement();
      this.calBusiness();
      let account = this.calcOtherAccount() + (Number(this.form.money) || 0);
      this.form.number = this.form.number.toFixed(this.numberDecimal);
      this.form.amount = account.toFixed(this.amountDecimal);
      this.form.price = accDevide(account, this.form.number, this.priceDecimal);
      this.pieChartData = Object.assign({}, this.form.pricingCostOtherDto);
      this.calcMoney();
      this.$nextTick(() => {
        this.$refs.pc.initChart();
      });
    },
    //计算管理费
    calManagement() {
      let rst =
        (Number(this.form.money) || 0) +
        (Number(this.form.pricingCostOtherDto.transport) || 0) +
        (Number(this.form.pricingCostOtherDto.rate) || 0) +
        (Number(this.form.pricingCostOtherDto.packaging) || 0) +
        (Number(this.form.pricingCostOtherDto.other) || 0) +
        (Number(this.form.pricingCostOtherDto.mould) || 0) +
        (Number(this.form.pricingCostOtherDto.installed) || 0) +
        (Number(this.form.pricingCostOtherDto.depreciation) || 0) +
        (Number(this.form.pricingCostOtherDto.consumables) || 0);
      this.form.pricingCostOtherDto.management = accMul(
        rst,
        Number(this.form.pricingCostOtherDto.managementCoefficient) / 100,
        this.amountDecimal
      );
    },
    //计算业务费
    calBusiness() {
      let rst =
        (Number(this.form.money) || 0) +
        (Number(this.form.pricingCostOtherDto.transport) || 0) +
        (Number(this.form.pricingCostOtherDto.rate) || 0) +
        (Number(this.form.pricingCostOtherDto.packaging) || 0) +
        (Number(this.form.pricingCostOtherDto.other) || 0) +
        (Number(this.form.pricingCostOtherDto.mould) || 0) +
        (Number(this.form.pricingCostOtherDto.installed) || 0) +
        (Number(this.form.pricingCostOtherDto.depreciation) || 0) +
        (Number(this.form.pricingCostOtherDto.consumables) || 0) +
        (Number(this.form.pricingCostOtherDto.management) || 0);
      this.form.pricingCostOtherDto.business = accMul(
        rst,
        Number(this.form.pricingCostOtherDto.businessCoefficient) / 100,
        this.amountDecimal
      );
    },
    //计算总费用
    calcOtherAccount() {
      let rst =
        (Number(this.form.pricingCostOtherDto.transport) || 0) +
        (Number(this.form.pricingCostOtherDto.rate) || 0) +
        (Number(this.form.pricingCostOtherDto.packaging) || 0) +
        (Number(this.form.pricingCostOtherDto.other) || 0) +
        (Number(this.form.pricingCostOtherDto.mould) || 0) +
        (Number(this.form.pricingCostOtherDto.management) || 0) +
        (Number(this.form.pricingCostOtherDto.installed) || 0) +
        (Number(this.form.pricingCostOtherDto.depreciation) || 0) +
        (Number(this.form.pricingCostOtherDto.consumables) || 0) +
        (Number(this.form.pricingCostOtherDto.business) || 0);
      return rst;
    },

    calcMoney() {
      let num1 = Number(0);
      let num2 = Number(0);
      if (this.form.pricingCostMaterialDtoList.length > 0) {
        this.form.pricingCostMaterialDtoList.forEach((item) => {
          num1 += item.money;
        });
        this.pieChartData.matPrice = num1;
      }
      if (this.form.pricingCostProcessDtoList.length > 0) {
        this.form.pricingCostProcessDtoList.forEach((item) => {
          num2 += item.money;
        });
        this.pieChartData.prosPrice = num2;
      }
      this.totalAmount = num1 + num2;
    },

    handleInput() {
      let sum = 0;
      this.form.pricingCostProcessDtoList.forEach((item) => {
        item.manualMoney = accMul(
          Number(item.manualPrice),
          Number(item.manualNumber),
          this.amountDecimal
        );
        sum = sum + Number(item.manualMoney);
      });
      //console.log(sum, "1")
      this.form.pricingCostMaterialDtoList.forEach((item) => {
        sum = sum + Number(item.money);
      });
      //console.log(sum, "2")
      this.form.money = sum;
    },

    // 须刷新
    refreshColumn(type) {},

    fetchData(id) {
      crudPrice.cost(id).then((res) => {
        if (res.success) {
          this.form = res.data.content;
          this.form.pricingCostOfferDto.number1=this.form.pricingCostOfferDto.number1.toFixed(this.numberDecimal)
          this.form.pricingCostOfferDto.number2=this.form.pricingCostOfferDto.number2.toFixed(this.numberDecimal)
          this.form.pricingCostOfferDto.number3=this.form.pricingCostOfferDto.number3.toFixed(this.numberDecimal)
          this.form.pricingCostOfferDto.money1=this.form.pricingCostOfferDto.money1.toFixed(this.amountDecimal)
          this.form.pricingCostOfferDto.money2=this.form.pricingCostOfferDto.money2.toFixed(this.amountDecimal)
          this.form.pricingCostOfferDto.money3=this.form.pricingCostOfferDto.money3.toFixed(this.amountDecimal)
          this.form.pricingCostOfferDto.price1=this.form.pricingCostOfferDto.price1.toFixed(this.priceDecimal)
          this.form.pricingCostOfferDto.price2=this.form.pricingCostOfferDto.price2.toFixed(this.priceDecimal)
          this.form.pricingCostOfferDto.price3=this.form.pricingCostOfferDto.price3.toFixed(this.priceDecimal)
          if (!this.form.pricingCostOtherDto) {
            this.form.pricingCostOtherDto = {};
          }
          if (!this.form.pricingCostOfferDto) {
            this.form.pricingCostOfferDto = {
              number1: 0,
              number2: 0,
              number3: 0,
              money1: 0,
              money2: 0,
              money3: 0,
              price1: 0,
              price2: 0,
              price3: 0,
            };
          }
          this.calcAccount();
          this.finalChange();
          // this.pieChartData = Object.assign(
          //   {},
          //   this.pieChartData,
          //   res.data.content.pricingCostOtherDto
          // );
        }
      });
    },

    openDialog(id) {
      this.dialogVisible = true;
      this.getMatCloumn();
      this.getPrsCloumn();
      this.fetchData(id);
    },

    getMatCloumn() {
      crudPrice.materialTableColumn().then((res) => {
        if (res.success) {
          this.matColumn = res.data.content;
        }
      });
    },

    getPrsCloumn() {
      crudPrice.processTableColumn().then((res) => {
        if (res.success) {
          this.prsColumn = res.data.content;
        }
      });
    },

    save() {
      crudPrice.costSave(this.form).then((res) => {
        if (res.success) {
          this.$message.success("保存成功！");
          this.form = res.data.content;
          if (!this.form.pricingCostOtherDto) {
            this.form.pricingCostOtherDto = {};
          }
          if (!this.form.pricingCostOfferDto) {
            this.form.pricingCostOfferDto = {
              number1: 0,
              number2: 0,
              number3: 0,
              money1: 0,
              money2: 0,
              money3: 0,
              price1: 0,
              price2: 0,
              price3: 0,
            };
          }
          this.calcAccount();
          this.finalChange();
          this.$parent.querySheet(this.$parent.form.id)
        }
      });
    },

    beforeClose() {
      // this.$parent.refresh();
      this.dialogVisible = false;
    },
  },
  mounted: function () {},
};
</script>

<style lang="scss" scoped>
@import "./style/form/scoped.scss";
#nuclear_sheet {
  .el-dialog {
    height: 850px;
  }
}

.header {
  border-radius: 3px;
  background-image: linear-gradient(90deg, #e2e1e1 68%, #ececec 100%),
    linear-gradient(#d7e4fb, #d7e4fb);
  .h_title {
    display: flex;
    position: relative;
    .close_btn {
      font-size: 14px;
      position: absolute;
      right: 5px;
      top: -7px;
      &:hover {
        color: blue;
      }
    }
  }
  .option {
    height: 30px;
    line-height: 30px;
    width: 100%;
    padding: 5px 0;
    .info_item {
      height: 20px;
      line-height: 20px;
      .tit {
        color: #000;
      }
      .val {
        width: 100px;
        margin-left: 5px;
        color: #666;
        background: #fff;
        padding: 0 10px;
        border-radius: 3px;
      }
    }
  }
}

.table_box {
  background-color: #999da5;
  border-radius: 4px;
  border: solid 1px #ffffff;

  padding: 3px 3px 3px 0;
  .left_tit {
    text-align: center;
    color: #fff;
    width: 20px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .table {
    width: calc(100% - 20px);
  }
  .price_account {
    border-left: 2px solid #999da5;
    width: 380px;
    background-color: #fafafa;
    .list_item {
      justify-content: space-around;
      align-items: center;
      height: 28px;
      margin-top: 10px;
      .val {
        margin-left: 5px;
      }
    }
  }
  .content_box {
    background-color: #fafafa;
    height: 100%;
    width: 100%;
    .price_content {
      flex-wrap: wrap;
      // padding-right: 130px;
      width: 70%;
      align-content: flex-start;
      .price_item {
        font-size: 16px;
        justify-content: space-around;
        align-items: center;
        height: 38px;
        line-height: 38px;
        padding: 0 10px;
        span {
          width: 70px;
        }
        .input_style {
          width: 100px;
          margin-left: 5px;
        }
      }
    }
    .chart_box {
      width: 30%;
    }
  }
}

.btn_box {
  justify-content: center;
  padding: 4px;
}

.amount_total {
  margin: 5px 0 5px 8px;
  line-height: 28px;
  .val {
    margin-left: 5px;
  }
}
</style>

<style rel="stylesheet/scss" lang="scss">
#header_input {
  .el-input--mini .el-input__inner {
    height: 20px;
    line-height: 20px;
  }

  .el-input__suffix {
    top: 1px;
  }

  .el-input--mini .el-input__icon {
    line-height: 20px;
  }

  .el-select .el-input .el-select__caret {
    font-size: 12px;
  }
}
#table {
  tbody {
    background-color: #ececec;
  }

  .el-table__body-wrapper {
    border-radius: 4px;
    background: #fafafa;
  }

  .el-table {
    background-color: transparent;
  }

  .el-table th.is-leaf,
  .el-table td {
    border-bottom: none;
  }

  .el-table::before,
  .el-table--group::after,
  .el-table--border::after {
    content: "";
    position: absolute;
    background-color: transparent;
    z-index: 1;
  }

  .el-table tr {
    height: 21px;
    line-height: 21px;
    background-color: transparent;
  }

  .el-table th {
    background-color: #999da5;
    color: #fff;
  }

  .el-table th > .cell {
    border-radius: 2px;
    border: solid 1px rgba(0, 0, 0, 0.15);
  }

  .el-table--mini th,
  .el-table--mini td {
    padding: 0;
  }

  .el-table-column--selection .cell {
    padding-left: 10px;
    padding-right: 10px;
  }

  .el-table__row--striped {
    background: #ececec;
  }

  .el-checkbox__inner {
    width: 12px;
    height: 12px;
  }

  // 没有数据时显示文字颜色
  .el-table__empty-text {
    color: #888;
  }

  .el-table .cell {
    line-height: 21px;
    // 表头文字过长省略
    word-break: keep-all;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
