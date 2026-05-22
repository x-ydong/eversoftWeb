<template>
  <div class="layer_dialog">
    <div class="bind_head">
      <div class="head_option flex">
        <el-button
          v-permission="['admin', 'repair:add']"
          size="mini"
          icon="el-icon-folder"
          :disabled="
            form.state !== 'SAVED' && form.state !== '' && form.state !== null
          "
          @click="save"
          >保存</el-button
        >
        <el-button
          v-permission="['admin', 'repair:review']"
          size="mini"
          icon="el-icon-search"
          :disabled="
            form.state === null ||
            form.state === '' ||
            form.state !== 'SAVED' ||
            form.state === 'REVIEWED' ||
            form.state === 'FINISHED'
          "
          @click="review"
          >审核</el-button
        >
        <el-button
          v-permission="['admin', 'repair:unreview']"
          size="mini"
          icon="el-icon-zoom-out"
          :disabled="form.state !== 'REVIEWED'"
          @click="disReview"
          >反审</el-button
        >
        <el-button
          v-permission="['admin', 'repair:finish']"
          size="mini"
          icon="el-icon-circle-check"
          :disabled="
            form.state === 'FINISHED' ||
            form.state !== 'REVIEWED' ||
            form.state === '' ||
            form.state === null
          "
          @click="finish"
          >完成</el-button
        >

        <el-button
          size="mini"
          :disabled="form.state === 'REVIEWED' || form.state === 'FINISHED'"
          @click="materialImportDialog"
          >导入物料</el-button
        >
      </div>
      <div class="head_info flex">
        <div class="head_info_item flex" style="width: 220px">
          <div class="info_label">维修设备</div>
          <div class="info_val text_hidden" style="width: 130px">
            <bl-select
              v-model="form.machId"
              size="mini"
              :options="machList"
              :props="{ label: 'name', value: 'id' }"
              clearable
              filterable
              placeholder="设备"
            />
          </div>
        </div>
        <div class="head_info_item flex" style="width: 200px">
          <div class="info_label">维修类型</div>
          <div class="info_val text_hidden" style="width: 120px">
            <bl-select
              v-model="form.type"
              size="mini"
              :options="types"
              :props="{ label: 'name', value: 'id' }"
              clearable
              filterable
              placeholder="类型"
            />
          </div>
        </div>

        <div class="head_info_item flex" style="width: 170px">
          <div class="info_label">维修人</div>
          <div class="info_val text_hidden" style="width: 120px">
            <bl-select
              v-model="form.repairer"
              size="mini"
              :options="workers"
              :props="{ label: 'username', value: 'id' }"
              clearable
              filterable
              placeholder="维修人"
            />
          </div>
        </div>

        <div class="head_info_item flex" style="width: 220px">
          <div class="info_label">申请部门</div>
          <div
            class="info_val flex"
            style="align-items: center; width: 120px; line-height: 28px"
          >
            <treeselect
              v-model="form.deptId"
              :options="depts"
              placeholder="选择部门"
              style="width: 140px"
            />
          </div>
        </div>
        <div class="head_info_item flex" style="width: 180px">
          <div class="info_label">申请人</div>
          <div class="info_val text_hidden" style="width: 120px">
            <bl-select
              v-model="form.userId"
              :options="tenders"
              :props="{ label: 'username', value: 'id' }"
              clearable
              size="mini"
              filterable
              placeholder=""
              @visible-change="getTenderer"
            />
          </div>
        </div>
        <div class="head_info_item flex" style="width: 300px">
          <div class="info_label">维修时间</div>
          <div class="info_val" style="width: 220px">
            <el-date-picker
              v-model="form.repairTimeRange"
              prefix-icon=""
              value-format="yyyy-MM-dd HH:mm:ss"
              size="mini"
              style="width: 215px"
              type="datetimerange"
              placeholder="选择时间"
            />
          </div>
        </div>
      </div>
    </div>
    <!-- 表格 -->
    <div class="bind_table">
      <el-table
        size="mini"
        stripe
        :data="form.details"
        style="width: 100%"
        height="250px"
        max-height="250px"
      >
        <template v-for="(item, index) in tableColumn">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            :width="index === tableColumn.length - 1 ? null : item.width"
            align="center"
          >
            <template slot-scope="scope">
              <!-- 数量 -->
              <div v-if="item.field === 'number'" id="none_bg_bor_sel">
                <el-input
                  v-model="scope.row.number"
                  size="mini"
                  onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                  onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                  type="number"
                  oninput="if(value.length>9)value=value.slice(0,9)"
                  @input="numberPriceInput(scope.row)"
                />
              </div>
              <!-- 单价 -->
              <div v-else-if="item.field === 'price'" id="none_bg_bor_sel">
                <el-input
                  v-model="scope.row.price"
                  size="mini"
                  type="number"
                  @input="numberPriceInput(scope.row)"
                />
              </div>
              <!-- 金额 -->
              <div v-else-if="item.field === 'amount'" id="none_bg_bor_sel">
                <el-input
                  v-model="scope.row.amount"
                  readonly
                  size="mini"
                  type="number"
                  @change="amountChange"
                  @blur="amountChange"
                />
              </div>
              <!-- 厂商维修员 -->
              <div
                v-else-if="item.field === 'supplier_maintainer'"
                id="none_bg_bor_sel"
              >
                <el-input v-model="scope.row.supplierMaintainer" size="mini" />
              </div>
              <!-- 厂商名称 -->
              <div
                v-else-if="item.field === 'supplier_name'"
                id="none_bg_bor_sel"
              >
                <el-input v-model="scope.row.supplierName" size="mini" />
              </div>
              <!-- 说明 -->
              <div v-else-if="item.field === 'remark'" id="none_bg_bor_sel">
                <el-input v-model="scope.row.remark" size="mini" />
              </div>
              <div v-else>
                <span>{{ scope.row[scope.column.property] }}</span>
              </div>
            </template>
          </el-table-column>
        </template>

        <el-table-column align="center" width="80" fixed="right">
          <template slot="header">
            <span>操作</span>
            <columnEditor
              :table-column="tableColumn"
              table-type="ext"
              @refreshColumn="refreshColumn"
            />
          </template>
          <template slot-scope="scope">
            <el-button
              v-permission="['admin', 'repair:delete']"
              icon="el-icon-delete"
              size="mini"
              type="text"
              @click="delMat(scope.$index)"
            />
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="footer">
      <div class="remark flex">
        <div class="remark_label">故障表现:</div>
        <el-input v-model="form.faultPhenomenon" size="mini" />
      </div>
      <div class="remark flex">
        <div class="remark_label">预防措施:</div>
        <el-input v-model="form.prevention" size="mini" />
      </div>
      <div class="remark flex">
        <div class="remark_label">维修原因:</div>
        <el-input v-model="form.reason" size="mini" />
      </div>
      <div class="remark_info flex">
        <div class="print">
          <template-print :module-name="'REPAIR'" :print-template="print" />
        </div>
        <div class="info_right">
          <div class="remark_item flex_row">
            <div class="item_label">总金额:</div>
            <div class="item_val">
              {{ form.amount }}
            </div>
          </div>
          <div class="remark_item flex_row">
            <div class="item_label">创建时间:</div>
            <div class="item_val">
              {{ form.gmtCreate }}
            </div>
          </div>
          <div class="remark_item flex_row">
            <div class="item_label">开单人:</div>
            <div class="item_val">
              {{ form.createrName }}
            </div>
          </div>
          <div class="remark_item flex_row">
            <div class="item_label">审核人:</div>
            <div class="item_val">
              {{ form.reviewerName }}
            </div>
          </div>
        </div>
      </div>
      <!-- <div class="print">
        <template-print
          :module-name="'REPAIR'"
          :print-template="print"
        />
      </div> -->
    </div>

    <!-- 多选物料 -->
    <el-dialog
      v-if="showMultiple"
      class="material-dialog multiple-material"
      title="选择物料"
      append-to-body
      :visible.sync="showMultiple"
      width="60%"
      lock-scroll
    >
      <material @reception="reception" :father-material="materialDtos" />
    </el-dialog>
  </div>
</template>

<script>
import TemplatePrint from "@/components/TemplatePrint";
import { excuteResult } from "@/utils/common-function";
import crudmr from "@/api/base/machineR";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import material from "@/components/material";
import columnEditor from "@/components/ColumnEditor2";
import { initData } from "@/api/data";
export default {
  name: "LayerDialog",
  components: {
    columnEditor,
    material,
    Treeselect,
    TemplatePrint,
  },
  props: {
    layerid: {
      // 自动注入的layerid
      type: String,
      default: "",
    },
    postData: {
      type: Object,
      default: () => {
        return {};
      },
    },
  },
  data() {
    return {
      reviewDisable: true,
      showMultiple: false,
      form: {
        state: null,
        details: [],
      },
      tableColumn: [],
      machList: [],
      depts: [],
      tenders: [],
      types: [],
      workers: [],
      print: {
        // 打印数据
        main: [],
        details: [],
      },
      // 当前任务的物料
      materialDtos: [],

      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
    };
  },
  watch: {
    postData: {
      handler: function () {
        this.tableColumn = this.postData.tableColumn;
        this.machList = this.postData.machList;
        this.depts = this.postData.depts;
        this.tenders = this.postData.tenders;
        if (this.postData.form) {
          if (!this.postData.form.details) {
            this.postData.form.details = [];
          }
          this.form = this.postData.form;
          // 解决来自手机端金额不计算
          if (this.form.details && this.form.details.length) {
            this.form.details.forEach((item) => {
              item.amount = excuteResult(item.number * item.price).toFixed(
                this.amountDecimal
              );
            });
          }
          const list = [];
          list.push(this.form.begin);
          list.push(this.form.end);
          this.$set(this.form, "repairTimeRange", list);
        }
        this.getRepairType();
        this.getWorkers();
        this.getTenderer();
      },
      deep: true,
      immediate: true,
    },
    "form.state": {
      handler() {
        this.form.state !== "SAVED" && this.form.state !== "REVIEWED"
          ? (this.reviewDisable = true)
          : (this.reviewDisable = false);
      },
    },
  },
  mounted() {
    this.printTemplate();
  },
  methods: {
    printTemplate() {
      const printTemplates = JSON.parse(JSON.stringify(this.form));
      if (printTemplates.details) {
        this.print.details = [...printTemplates.details];
      } else {
        this.print.details = [];
      }
      delete printTemplates.details;
      this.print.main.push(printTemplates);
    },
    // 金额
    numberPriceInput(row) {
      row.amount = parseInt(row.number) * Number(row.price) || 0;
      this.amountChange();
    },
    // 获取维修类型
    getRepairType() {
      crudmr.queryAllType().then((res) => {
        if (res.success) {
          this.types = res.data.content;
        }
      });
    },

    // 获取维修人
    getWorkers() {
      crudmr.queryAllWorkPeople().then((res) => {
        if (res.success) {
          this.workers = res.data.content;
        }
      });
    },

    // 获取申请人
    getTenderer() {
      const url = "/acl/user";
      const params = {
        deptId: this.form.deptId,
      };
      initData(url, params).then((res) => {
        if (res.success) {
          this.tenders = res.data.content;
        }
      });
    },

    // 计算总金额
    amountChange() {
      let count = 0;
      if (this.form.details) {
        this.form.details.forEach((item) => {
          if (item.amount) {
            count += parseInt(item.amount);
          } else {
            count += parseInt(0);
          }
        });
      }

      this.$set(this.form, "amount", count);
    },

    save() {
      if (this.form.repairTimeRange) {
        this.$set(this.form, "begin", this.form.repairTimeRange[0]);
        this.$set(this.form, "end", this.form.repairTimeRange[1]);
      }
      this.amountChange();
      console.log(this.form.repairer, "维修人");
      if (this.form.machId == undefined) {
        this.$message({
          message: "请选择维修设备!",
          type: "warning",
        });
      } else if (this.form.repairer == undefined) {
        this.$message({
          message: "请选择维修人!",
          type: "warning",
        });
      } else {
        if (this.form.prevention == undefined) {
          this.$message({
            message: "请输入预防措施!",
            type: "warning",
          });
        } else {
          if (this.form.reason == undefined) {
            this.$message({
              message: "请输入维修原因!",
              type: "warning",
            });
          } else {
            crudmr.save(this.form).then((res) => {
              if (res.success) {
                const list = [];
                list.push(res.data.content.begin);
                list.push(res.data.content.end);
                this.$message.success("保存成功！");
                this.form = res.data.content;
                this.$set(this.form, "repairTimeRange", list);

                this.$parent.fetchData();
              }
            });
          }
        }
      }
    },

    review() {
      crudmr.review(this.form.id).then((res) => {
        if (res.success) {
          const list = [];
          list.push(res.data.content.begin);
          list.push(res.data.content.end);
          this.form = res.data.content;
          this.$set(this.form, "repairTimeRange", list);
          this.$message.success("审核成功！");
          this.$forceUpdate();
        }
      });
    },

    disReview() {
      crudmr.disReview(this.form.id).then((res) => {
        if (res.success) {
          const list = [];
          list.push(res.data.content.begin);
          list.push(res.data.content.end);
          this.form = res.data.content;
          this.$set(this.form, "repairTimeRange", list);
          this.$message.success("反审核成功！");
        }
      });
    },

    finish() {
      crudmr.finish(this.form.id).then((res) => {
        if (res.success) {
          this.$message.success("完成成功！");
          this.form.state = "FINISHED";
        }
      });
    },

    reception(val) {
      console.log("val", val);
      if (!val) return (this.showMultiple = false);
      if (val.length > 0) {
        const arr = [];
        val.forEach((item) => {
          arr.push({
            materialId: item.materialId,
            materialName: item.name,
            materialSize: item.size,
            materialUnit: item.unit,
            amount:
              item.amount || Number(item.amount) * Number(item.number) || 0,
            number: item.number || 0,
            price: item.price ? item.price : 0,
            code: item.code,
            weight: item.weight,
          });
        });
        this.form.details = arr;
        this.showMultiple = false;
      }
    },

    delMat(index) {
      this.form.details = this.form.details.filter((item, idx) => {
        return idx !== index;
      });
      this.amountChange();
    },

    materialImportDialog() {
      this.showMultiple = true;
      if (this.form.details.length) {
        this.materialDtos = this.form.details.map((item) => {
          return {
            materialId: item.materialId,
            name: item.materialName,
            size: item.materialSize,
            unit: item.materialUnit,
            number: item.number,
            code: item.code,
            weight: item.weight,
          };
        });
      }
    },

    refreshColumn(tableData) {},
  },
};
</script>

<style lang="scss" scoped>
// 列设置
::v-deep .comp {
  display: inline;
}

.layer_dialog {
  width: 100%;

  .bind_head {
    padding: 2px 0;
    margin: 0 2px;
    border-radius: 4px;
    background-image: linear-gradient(90deg, #e2e1e1 68%, #ececec 100%),
      linear-gradient(#d7e4fb, #d7e4fb);

    .head_info {
      background: #fff;
      color: #888;
      border-radius: 4px;
      border: solid 1px #b6b6b6;
      margin: 0 5px;
      font-size: 12px;
      height: 40px;
      justify-content: space-between;
      align-items: center;
      padding: 0 10px;

      .head_info_item {
        .head_info_btn {
          margin-right: 15px;
          line-height: 0;
        }

        .info_label {
          line-height: 40px;
        }

        .info_val {
          line-height: 40px;
          padding: 0 5px;
          color: #000;
        }
      }
    }

    .head_option {
      font-size: 14px;
      width: 100%;

      .option_btn {
        color: #666;
        border-color: none;
        background-color: transparent;

        &:hover {
          color: #1890ff;
        }
      }
    }
  }

  .bind_table {
    padding: 2px 0;
    margin: 0 2px;
  }

  .footer {
    padding: 2px 0;
    margin: 0 2px;
    border-radius: 4px;
    background-image: linear-gradient(90deg, #e2e1e1 68%, #ececec 100%),
      linear-gradient(#d7e4fb, #d7e4fb);

    .remark {
      margin: 2px;
      height: 28px;

      .remark_label {
        padding-left: 5px;
        width: 70px;
        height: 28px;
        line-height: 28px;
        color: #666;
        font-size: 14px;
      }
    }

    .remark_info {
      padding: 5px;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .info_right {
        display: flex;
      }

      .remark_item {
        .item_label {
          font-size: 12px;
          color: #666;
        }

        .item_val {
          margin-left: 10px;
          font-size: 12px;
          width: 120px;
        }
      }
    }
  }
}
</style>

<style rel="stylesheet/scss" lang="scss">
.head_option {
  .el-button--mini {
    border: none;
    background: none;
  }
}

// 无边框背景输入/下拉
#none_bg_bor_sel {
  .el-input--mini .el-input__inner {
    height: 18px;
    line-height: 18px;
    border: none !important;
    background: none !important;
    padding: 0 5px;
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

// 复写表格
.bind_table {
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

.layer_dialog {
  .el-popper {
    z-index: 100001 !important;
  }
}

.print > #app {
  text-align: left;
}
</style>
