<template>
  <div class="sheet_form">
    <el-dialog id="work_sheet" append-to-body :close-on-click-modal="false" :visible="suppleVisible"
      :before-close="closeMatDialog" width="1280px" style="height: 490px">
      <!-- 头部 -->
      <div class="sheet_header">
        <div class="options">
          <div class="sheet_num inlineBlock">报纸计价界面</div>
          <el-button type="text" class="close_btn ml-10" @click="closeMatDialog">
            <i class="el-icon-close" />
          </el-button>
        </div>
        <div class="sheet_info">
          <div class="sheet_info_label fl">施工单号</div>
          <div id="none_bg_bor_sel" class="order_num_input fl pl-10">
            {{ detail.workCode }}
          </div>
          <div id="kh" class="sheet_info_label fl">客户名称</div>
          <div class="cus_name_selector fl pl-10">
            {{ detail.customerName }}
          </div>
          <div id="none_bg_bor_sel" class="sheet_info_label fl">出版日期</div>
          <div id="none_bg_bor_sel" class="sheet_info_label fl">
            {{ detail.gmtCreate }}
          </div>
        </div>
        <div class="sheet_info">
          <div class="sheet_info_label fl">成品名称</div>
          <div id="none_bg_bor_sel" class="order_num_input fl pl-10">
            {{ detail.prodName }}
          </div>
          <div id="kh" class="sheet_info_label fl">成品开数</div>
          <div id="none_bg_bor_sel" class="order_num_input fl pl-10">
            {{ detail.prodOpen }}
          </div>
          <div id="none_bg_bor_sel" class="sheet_info_label fl">版面数量</div>
          <div id="none_bg_bor_sel" class="order_num_input fl pl-10">
            {{ detail.plateNumber }}
          </div>
          <div id="none_bg_bor_sel" class="sheet_info_label fl">生产数量</div>
          <div id="none_bg_bor_sel" class="order_num_input fl pl-10">
            {{ detail.prodNumber }}
          </div>
          <div id="none_bg_bor_sel" class="sheet_info_label fl">总单价</div>
          <div id="none_bg_bor_sel" class="order_num_input fl pl-10">
            {{ unitPrice || detail.unitPrice }}
          </div>
          <div id="none_bg_bor_sel" class="sheet_info_label fl">总金额</div>
          <div id="none_bg_bor_sel" class="order_num_input fl pl-10">
            {{ totalPrice || detail.totalPrice }}
          </div>
        </div>
      </div>

      <div class="right_sider fl">
        <!-- 报纸计价明细 -->
        <div class="after_print_paperValuation_box process_box">
          <div class="left_option">
            <label>报纸计价明细</label>
            <columnEditor :table-column="prepressColumn" table-type="after" />
          </div>
          <div id="proc_table" class="process_table">
            <el-table id="table" ref="afterTable" size="mini" stripe :data="tableData" style="width: 100%"
              height="164px" min-height="164px">
              <el-table-column type="index" width="60" label="序号" />
              <template v-for="(item, index) in prepressColumn">
                <el-table-column v-if="item.display" :key="index" :prop="item.field" :label="item.title" align="center">
                  <template slot-scope="scope">
                    <!-- 部件名称 -->
                    <div id="none_bg_bor_sel" v-if="item.field == 'partName'">
                      <el-input size="mini" readonly v-model="scope.row.partName" />
                    </div>
                    <!-- 工艺名称 -->
                    <div id="none_bg_bor_sel" v-if="item.field == 'processName'">
                      <el-input size="mini" readonly v-model="scope.row.processName" />
                    </div>
                    <!-- 正面印色 -->
                    <div id="none_bg_bor_sel" v-if="item.field == 'frontC'">
                      <el-input size="mini" readonly v-model="scope.row.frontC" />
                    </div>
                    <!-- 反面印色 -->
                    <div id="none_bg_bor_sel" v-if="item.field == 'backC'">
                      <el-input size="mini" readonly v-model="scope.row.backC" />
                    </div>
                    <!-- 对开印张 -->
                    <div id="none_bg_bor_sel" v-if="item.field == 'dkyz'">
                      <el-input size="mini" readonly v-model="scope.row.dkyz" />
                    </div>
                    <!-- 对开张数 -->
                    <div id="none_bg_bor_sel" v-if="item.field == 'dkzs'">
                      <el-input size="mini" readonly v-model="scope.row.dkzs" />
                    </div>
                    <!-- 单价-->
                    <div id="none_bg_bor_sel" v-if="item.field == 'unitPrice'">
                      <el-input size="mini" readonly v-model="scope.row.unitPrice" />
                    </div>
                    <!-- 版面数量 -->
                    <div id="none_bg_bor_sel" v-if="item.field == 'plateNumber'">
                      <el-input size="mini" readonly v-model="scope.row.plateNumber" />
                    </div>
                    <!-- 金额 -->
                    <div id="none_bg_bor_sel" v-if="item.field == 'totalPrice'">
                      <el-input size="mini" readonly v-model="scope.row.totalPrice" />
                    </div>
                  </template>
                </el-table-column>
              </template>
            </el-table>
          </div>
        </div>
        <!-- 运输费，板材费，材料费 -->
        <div class="after_print_paperValuation_box process_box" style="height: 100px">
          <div class="left_option"></div>
          <div id="proc_table" class="process_table" style="background: white; padding-left: 20px">
            <el-form ref="form" :inline="true" :model="detail">
              <el-form-item label="运输费用">
                <el-input size="mini" style="width: 160px" :disabled="detail.state == 'REVIEWED'"
                  v-model="detail.trafficExpense" />
              </el-form-item>
              <el-form-item label="板材费">
                <el-input size="mini" style="width: 160px" :disabled="detail.state == 'REVIEWED'"
                  v-model="detail.platePrice" />
              </el-form-item>
              <el-form-item label="材料费">
                <el-input size="mini" style="width: 160px" :disabled="detail.state == 'REVIEWED'"
                  v-model="detail.materialPrice" />
              </el-form-item>
            </el-form>
          </div>
        </div>
        <!-- 按钮 -->
        <div class="footer">
          <div class="buttons-bar">
            <div class="buttons">
              <template v-for="(item, index) in footerList">
                <el-button :key="index" style="margin: 5px" size="mini" @click="handleClick(item.value)"
                  v-if="item.status.includes(detail.state || detail)">{{ item.label }}</el-button>
              </template>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  reviewWorkPrice,
  workPriceDetailTable,
  upDataWorkPrice,
  getWorkPriceDetail,
  unReviewWorkPrice
} from "@/api/paperWork/workPrice";
import columnEditor from "@/components/ColumnEditor2";
export default {
  data() {
    return {
      suppleVisible: false,
      prepressColumn: [],
      tableData: "",
      detail: "",
      footerList: [
        {
          label: "保存", value: "save",
          status: ["SAVED"],
        },
        {
          label: "审核", value: "review",
          status: ["SAVED"]
        },
        {
          label: "反审核", value: "unreview",
          status: ["REVIEWED"],
        },
        {
          label: "关闭", value: "close",
          status: ["SAVED","REVIEWED"]
        },
      ],
    };
  },
  components: {
    columnEditor,
  },
  computed: {
    totalPrice() {
      let unitPrice = 0;
      this.tableData.forEach((item) => {
        unitPrice += item.totalPrice;
      });
      //总金额 = 印刷每个金额之和+运输费+版材费+材料费
      return (
        Number(this.detail.materialPrice) +
        Number(this.detail.platePrice) +
        Number(this.detail.trafficExpense) +
        unitPrice
      );
    },
    unitPrice() {
      // 总金额 / 生产数量
      return this.totalPrice / this.detail.prodNumber
    }

  },
  mounted() {
    this.workPriceDetailTable();
  },
  methods: {
    handleClick(val) {
      switch (val) {
        case "close":
          this.closeMatDialog();
          break;
        case "save":
          this.savePaper();
          break;
        case "review":
          this.reviewWork();
          break;
        case "unreview":
          this.unReviewWork();
          break;
      }
    },
    // 保存
    savePaper() {
      this.detail.totalPrice = this.totalPrice;
      this.detail.unitPrice = this.unitPrice
      this.detail.workPriceDetailDtoList = this.tableData;
      upDataWorkPrice(this.detail).then((res) => {
        if (res.success) {
          this.$message.success("保存成功！");
          this.detail = res.data.content
        } else {
          this.$message.warning(rse.message);
        }
      });
    },
    // 审核
    reviewWork() {
      reviewWorkPrice(this.detail.id).then((res) => {
        if (res.success) {
          this.$message.success("审核成功");
          this.detail = res.data.content
        } else {
          this.$message.warning(rse.message);
        }
      });
    },
    // 反审核
    unReviewWork() {
      unReviewWorkPrice(this.detail.id).then((res) => {
        if (res.success) {
          this.$message.success("操作成功");
          this.detail = res.data.content
        } else {
          this.$message.warning(res.message);
        }
      })
    },

    closeMatDialog() {
      this.suppleVisible = false;
    },
    // 详情
    async openDialog(task, flag) {
      // this.detail = task;
      const { workCode, id } = task;
      const { data } = await getWorkPriceDetail(id);
      console.log(data);
      this.detail = data.content;
      this.tableData = data.content.workPriceDetailDtoList;
      this.suppleVisible = true;
    },
    workPriceDetailTable() {
      workPriceDetailTable().then((res) => {
        console.log('res.data.content', res.data.content)
        this.prepressColumn = res.data.content;
      });
    },
  },
};
</script>


<style lang="scss" scoped>
@import "./style/form/scoped.scss";
</style>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>

<style rel="stylesheet/scss" lang="scss">
@import "./style/form/cover.scss";
</style>