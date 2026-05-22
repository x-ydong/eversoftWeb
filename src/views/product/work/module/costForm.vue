<template>
  <el-dialog
    id="cost_sheet"
    append-to-body
    :close-on-click-modal="false"
    :before-close="beforeClose"
    :visible="dialogVisible"
    width="1280px"
  >
    <div class="header">
      <div class="h_title">
        <h3>成本核算</h3>
        <el-button type="text" class="close_btn ml-10" @click="beforeClose">
          <i class="el-icon-close" />
        </el-button>
      </div>
      <el-tabs v-model="activeTabVal" type="card" @tab-click="clickTab">
        <el-tab-pane
          v-for="item in tabs"
          :key="item.name"
          :label="item.label"
          :name="item.name"
        />
      </el-tabs>
      <div class="option flex">
        <div class="info_item flex">
          <div class="tit">客户名称</div>
          <div class="val text_hidden" style="width: 180px">
            {{ form.customerName || "" }}
          </div>
        </div>
        <div class="info_item flex ml-10">
          <div class="tit">成品名称</div>
          <div class="val text_hidden" style="width: 180px">
            {{ form.materialName || "" }}
          </div>
        </div>
        <div class="info_item flex ml-10">
          <div class="tit">数量</div>
          <div class="val text_hidden">
            {{ currentTab.number }}
          </div>
        </div>
        <div class="info_item flex ml-10">
          <div class="tit">单价</div>
          <div class="val text_hidden">
            {{ currentTab.price }}
          </div>
        </div>
        <div class="info_item flex ml-10">
          <div class="tit">金额</div>
          <div class="val text_hidden">
            {{ currentTab.amount }}
          </div>
        </div>
      </div>
    </div>

    <div class="table_box flex" style="height: 150px">
      <div class="left_tit flex">
        用料核算明细
        <columnEditor
          :table-column="matColumn"
          table-type="materils"
          @refreshColumn="refreshColumn"
        />
      </div>
      <div id="table" class="table">
        <el-table
          size="mini"
          :data="currentTab.costAccountingMaterialDtoList"
          style="width: 100%"
          height="142px"
        >
          <el-table-column label="序号" type="index" width="50" />
          <template v-for="(item, index) in matColumn">
            <el-table-column
              v-if="item.display"
              :key="index"
              :prop="item.field"
              :label="item.title"
              :width="index === matColumn.length - 1 ? null : item.width"
              :show-overflow-tooltip="true"
              align="center"
            />
          </template>
        </el-table>
      </div>
    </div>
    <div class="table_box flex" style="height: 150px">
      <div class="left_tit flex">
        工费核算明细
        <columnEditor
          :table-column="prsColumn"
          table-type="process"
          @refreshColumn="refreshColumn"
        />
      </div>
      <div id="table" class="table">
        <el-table
          size="mini"
          :data="currentTab.costAccountingProcessDtoList"
          style="width: 100%"
          height="142px"
        >
          <el-table-column label="序号" type="index" width="50" />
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
                <div v-if="item.field === 'machine'">
                  <el-select
                    v-model="scope.row.machineObj"
                    size="mini"
                    value-key="id"
                    @change="machChange($event, scope.row)"
                    @visible-change="queryMach($event, scope.row)"
                  >
                    <el-option
                      v-for="item in scope.row.machList"
                      :key="item.id"
                      :label="item.name"
                      :value="item"
                    />
                  </el-select>
                </div>
                <div v-else>
                  <span>{{ scope.row[scope.column.property] }}</span>
                </div>
              </template>
              <template slot-scope="scope">
                <el-input
                  v-if="
                    item.field === 'manualPrice' ||
                      item.field === 'manualNumber'
                  "
                  v-model="scope.row[scope.column.property]"
                  type="number"
                  size="mini"
                  @input="handleInput(scope)"
                />
                <span v-else-if="item.field === 'price'">{{
                  scope.row.price
                    ? scope.row.price.toFixed(priceDecimal)
                    : (0).toFixed(priceDecimal)
                }}</span>
                <span v-else-if="item.field === 'number'">{{
                  scope.row.number
                    ? scope.row.number.toFixed(numberDecimal)
                    : (0).toFixed(numberDecimal)
                }}</span>
                <span v-else-if="item.field === 'money'">{{
                  scope.row.money
                    ? scope.row.money.toFixed(amountDecimal)
                    : (0).toFixed(amountDecimal)
                }}</span>
                <span v-else>{{ scope.row[scope.column.property] }}</span>
              </template>
            </el-table-column>
          </template>
        </el-table>
      </div>
    </div>
    <div class="amount_total flex">
      <div class="label">料工总金额</div>
      <div class="val">
        <el-input v-model="totalAmount" size="mini" style="width: 100px" />
      </div>
      <div class="val">元</div>
    </div>
    <div class="table_box flex" style="height: 150px">
      <div class="left_tit flex">其他费用</div>
      <div class="content_box flex">
        <div class="price_content flex">
          <div class="price_item flex">
            模具费
            <el-input
              v-model="currentTab.costAccountingOtherDto.mould"
              size="mini"
              class="input_style"
              @blur="calcAccount"
            />
          </div>
          <div class="price_item flex">
            折旧费
            <el-input
              v-model="currentTab.costAccountingOtherDto.depreciation"
              size="mini"
              class="input_style"
              @blur="calcAccount"
            />
          </div>

          <div class="price_item flex">
            外发费
            <el-input
              v-model="currentTab.costAccountingOtherDto.out"
              size="mini"
              class="input_style"
              @blur="calcAccount"
            />
          </div>

          <div class="price_item flex">
            包装费
            <el-input
              v-model="currentTab.costAccountingOtherDto.packaging"
              size="mini"
              class="input_style"
              @blur="calcAccount"
            />
          </div>
          <div class="price_item flex">
            物流费
            <el-input
              v-model="currentTab.costAccountingOtherDto.transport"
              size="mini"
              class="input_style"
              @blur="calcAccount"
            />
          </div>
          <div class="price_item flex">
            综合耗材
            <el-input
              v-model="currentTab.costAccountingOtherDto.consumables"
              size="mini"
              class="input_style"
              @blur="calcAccount"
            />
          </div>
          <div class="price_item flex">
            税费
            <el-input
              v-model="currentTab.costAccountingOtherDto.rate"
              size="mini"
              class="input_style"
              @blur="calcAccount"
            />
          </div>
          <div class="price_item flex">
            其他费
            <el-input
              v-model="currentTab.costAccountingOtherDto.other"
              size="mini"
              class="input_style"
              @blur="calcAccount"
            />
          </div>
          <div class="price_item flex">
            管理系数
            <el-input
              v-model="currentTab.costAccountingOtherDto.managementCoefficient"
              readonly
              size="mini"
              class="input_style"
            >
              <span slot="suffix">%</span></el-input
            >
          </div>
          <div class="price_item flex">
            管理费
            <el-input
              v-model="currentTab.costAccountingOtherDto.management"
              size="mini"
              class="input_style"
              @blur="calcAccount"
            />
          </div>
          <div class="price_item flex">
            业务系数
            <el-input
              v-model="currentTab.costAccountingOtherDto.businessCoefficient"
              readonly
              size="mini"
              class="input_style"
            >
              <span slot="suffix">%</span>
            </el-input>
          </div>
          <div class="price_item flex">
            业务费
            <el-input
              v-model="currentTab.costAccountingOtherDto.business"
              size="mini"
              class="input_style"
              @blur="calcAccount"
            />
          </div>
        </div>
      </div>
    </div>
    <div class="table_box flex" style="height: 160px">
      <div class="left_tit flex">明细汇总</div>
      <div id="table" class="table">
        <el-table
          size="mini"
          :data="form.costAccountingSummaryDtoList"
          style="width: 100%"
          height="152px"
        >
          <el-table-column type="index" width="50" label="序号" />
          <template v-for="(item, index) in sumColumn">
            <el-table-column
              v-if="item.display"
              :key="index"
              :prop="item.field"
              :label="item.title"
              :width="index === sumColumn.length - 1 ? null : item.width"
              :show-overflow-tooltip="true"
              align="center"
            />
          </template>
        </el-table>
      </div>
    </div>
    <div class="btn_box flex">
      <el-button size="mini" @click="save" v-if="wworkState == 'FINISHED'">保存</el-button>
      <el-button size="mini" @click="beforeClose">关闭</el-button>
    </div>
  </el-dialog>
</template>

<script>
import pieChart from "@/components/Echarts/PieChart";
import columnEditor from "@/components/ColumnEditor2";
import crudCost from "@/api/production/cost";
// import { res } from "@/test";
import { queryAll, queryByProcessId } from "@/api/base/machine";
import { accMul, accAdd, accDevide } from "@/utils/math.js";
export default {
  name: "PricingForm",
  components: { columnEditor, pieChart },
  data() {
    return {
      dialogVisible: false,
      totalAmount: "",
      tableData: [],
      form: {
        costAccountingDetailsDtoList: [],
        costAccountingSummaryDtoList: []
      },
      currentTab: {
        costAccountingMaterialDtoList: [],
        costAccountingProcessDtoList: [],
        costAccountingOtherDto: {}
      },
      matColumn: [],
      prsColumn: [],
      sumColumn: [],
      activeTabVal: "1",
      allMachList: [],
      machList: [],
      tabs: [
        { name: "1", label: "订单明细" },
        { name: "2", label: "工单明细" },
        { name: "3", label: "成本明细" }
      ],
      wworkState: "",
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal")
    };
  },

  methods: {
    handleInput(scope) {
      let sum = 0;
      this.currentTab.costAccountingProcessDtoList[
        scope.$index
      ].manualMoney = accMul(
        Number(scope.row.manualPrice),
        Number(scope.row.manualNumber),
        this.amountDecimal
      );

      this.form.pricingCostProcessDtoList.forEach(item => {
        item.manualMoney = accMul(
          Number(item.manualPrice),
          Number(item.manualNumber),
          this.amountDecimal
        );
        sum = sum + Number(item.manualMoney);
      });
      // console.log(sum, "1")
      this.form.pricingCostMaterialDtoList.forEach(item => {
        sum = sum + Number(item.money);
      });
      // console.log(sum, "2")
      this.form.money = sum;
    },
    machChange(e, row) {
      console.log(e);
      this.$set(row, "machine", e.name);
      this.$set(row, "machineId", e.id);
    },

    clickTab(e) {
      this.currentTab = this.form.costAccountingDetailsDtoList.find(
        item => item.type === e.label
      );
      this.calcMoney();
    },

    calcAccount() {
      this.calcBs();
      this.calcMn();
      const account = this.calcOtherAccount() + (Number(this.totalAmount) || 0);
      this.currentTab.amount = accMul(account, 1, this.amountDecimal);
      this.currentTab.price = accDevide(
        account,
        this.currentTab.number,
        this.priceDecimal
      );
    },
    // 费用合计
    calcOtherAccount() {
      const rst =
        (Number(this.currentTab.money) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.transport) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.rate) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.packaging) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.other) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.mould) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.management) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.installed) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.depreciation) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.consumables) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.business) || 0);
      return rst;
    },
    // 计算管理费
    calcMn() {
      if (!this.currentTab.costAccountingOtherDto.managementCoefficient) {
        this.currentTab.costAccountingOtherDto.managementCoefficient = 0;
      }
      const rst =
        (Number(this.totalAmount) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.transport) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.rate) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.packaging) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.other) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.mould) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.installed) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.depreciation) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.consumables) || 0);
      this.currentTab.costAccountingOtherDto.management = accMul(
        rst,
        Number(this.currentTab.costAccountingOtherDto.managementCoefficient) /
          100,
        this.amountDecimal
      );
    },
    // 计算业务费
    calcBs() {
      if (!this.currentTab.costAccountingOtherDto.businessCoefficient) {
        this.currentTab.costAccountingOtherDto.businessCoefficient = 0;
      }
      const rst =
        (Number(this.totalAmount) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.transport) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.rate) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.packaging) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.other) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.mould) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.management) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.installed) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.depreciation) || 0) +
        (Number(this.currentTab.costAccountingOtherDto.consumables) || 0);
      this.currentTab.costAccountingOtherDto.business = accMul(
        rst,
        Number(this.currentTab.costAccountingOtherDto.businessCoefficient) /
          100,
        this.amountDecimal
      );
    },

    calcMoney() {
      let num1 = Number(0);
      let num2 = Number(0);
      if (
        this.currentTab.costAccountingMaterialDtoList &&
        this.currentTab.costAccountingMaterialDtoList.length > 0
      ) {
        this.currentTab.costAccountingMaterialDtoList.forEach(item => {
          num1 += item.amount;
        });
      }
      if (
        this.currentTab.costAccountingProcessDtoList &&
        this.currentTab.costAccountingProcessDtoList.length > 0
      ) {
        this.currentTab.costAccountingProcessDtoList.forEach(item => {
          num2 += item.amount;
        });
      }
      this.totalAmount = (num1 + num2).toFixed(this.amountDecimal);
    },

    // 须刷新
    refreshColumn(type) {},

    queryMach(e, row) {
      if (e) {
        queryByProcessId(row.processId).then(res => {
          if (res.success) {
            this.$set(row, "machList", res.data.content);
          }
        });
      }
    },

    openDialog(id, state) {
      this.dialogVisible = true;
      this.wworkState = state;
      this.getMatCloumn();
      this.getPrsCloumn();
      this.getSumCloumn();
      this.getMachine();
      crudCost.queryFormCost(id).then(res => {
        if (res.success) {
          this.form = res.data.content;
          this.form.costAccountingDetailsDtoList.forEach(item => {
            if (item.costAccountingOtherDto === null) {
              item.costAccountingOtherDto = {};
            }
            item.costAccountingProcessDtoList.forEach(ele => {
              this.$set(ele, "machList", this.allMachList);
              const obj = {
                name: ele.machine,
                id: ele.machineId
              };
              this.$set(ele, "machineObj", obj);
            });
          });
          this.activeTabVal = "1";
          this.currentTab = this.form.costAccountingDetailsDtoList.find(
            item => item.type === "订单明细"
          );
          this.calcMoney();
        }
      });
    },

    getMachine() {
      queryAll().then(res => {
        if (res.success) {
          this.allMachList = res.data.content;
          /* this.currentTab.costAccountingProcessDtoList.forEach(item => {
            this.$set(item, "machList", res.data.content);
          }); */
        }
      });
    },

    getMatCloumn() {
      crudCost.matTableColumn().then(res => {
        if (res.success) {
          this.matColumn = res.data.content;
        }
      });
    },

    getPrsCloumn() {
      crudCost.prsTableColumn().then(res => {
        if (res.success) {
          this.prsColumn = res.data.content;
        }
      });
    },

    getSumCloumn() {
      crudCost.sumTableColumn().then(res => {
        if (res.success) {
          this.sumColumn = res.data.content;
        }
      });
    },

    save() {
      let flag = 0;
      this.form.costAccountingDetailsDtoList.forEach(item => {
        item.costAccountingProcessDtoList.forEach(ele => {
          if (!ele.machineId || ele.machineId === "") {
            flag = 1;
          }
        });
      });
      if (flag === 1) {
        this.$message.warning("有印机未选择！");
        return;
      }
      crudCost.save(this.form).then(res => {
        if (res.success) {
          this.$message.success("保存成功！");
          this.dialogVisible = false;
        }
      });
    },

    beforeClose() {
      this.dialogVisible = false;
      this.currentTab = {
        costAccountingMaterialDtoList: [],
        costAccountingProcessDtoList: [],
        costAccountingOtherDto: {}
      };
    }
  }
};
</script>

<style lang="scss" scoped>
@import "./style/form/scoped.scss";
#cost_sheet {
  .header {
    border-radius: 3px;
    background-image: linear-gradient(90deg, #e2e1e1 68%, #ececec 100%),
      linear-gradient(#d7e4fb, #d7e4fb);
    .h_title {
      display: flex;
      position: relative;
      padding-left: 3px;
      margin-bottom: 5px;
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
        .label {
        }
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
        padding-right: 130px;
        align-content: flex-start;
        .price_item {
          font-size: 16px;
          justify-content: space-around;
          align-items: center;
          height: 38px;
          line-height: 38px;
          padding: 0 10px;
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
}
</style>

<style rel="stylesheet/scss" lang="scss">
#cost_sheet {
  .el-dialog {
    height: 780px;
  }
  .el-dialog__body {
    padding: 9px 6px 8px 10px;
    background-color: #eee;
  }
  .el-dialog__header {
    padding: 0;
    padding-bottom: 0;

    .el-dialog__headerbtn {
      top: 14px;
      right: 12px;
      display: none;
    }
  }

  .el-tabs__item {
    transition: all 0.5s;
    height: 27px;
    line-height: 27px;
    font-size: 14px;
    font-family: MicrosoftYaHei;
    border-radius: 4px 4px 0 0;
    border: solid 1px rgba(153, 157, 165, 0.64);

    &:hover {
      color: rgb(138, 137, 137);
    }
  }

  .el-tabs__item.is-active {
    background-image: linear-gradient(0deg, #f58500 86%, #ff990e 100%),
      linear-gradient(#999da5, #999da5);
    color: white;
  }

  .el-tabs--card > .el-tabs__header .el-tabs__item.is-active {
    border-bottom: none;
  }

  .el-tabs--card > .el-tabs__header .el-tabs__nav {
    border-bottom: 1px solid #dfe4ed;
  }

  .el-tabs--card > .el-tabs__header {
    border-bottom: none;
  }

  .el-tabs {
    width: 80%;
    margin-bottom: 3px;
  }

  .el-tabs__header {
    margin: 0;
  }

  .el-tabs__nav-next,
  .el-tabs__nav-prev {
    line-height: 30px;
  }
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

    // 滚动条所影响样式
    .el-table__body,
    .el-table__footer {
      // width: calc(100% - 3px) !important;
    }

    .el-table__header {
      // width: calc(100% + 17px) !important;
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
}
</style>
