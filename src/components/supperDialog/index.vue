<template>
  <div id="suppleDialog">
    <div class="add">
      <div class="header">
        <div class="buttons-bar">
          <div class="buttons">
            <el-button
              size="mini"
              class="header_btn"
              v-if="form.state === 'EDIT'"
              @click="edit"
            >
              编辑
            </el-button>

            <el-button
              size="mini"
              class="header_btn"
              v-show="
                !(
                  form.state === 'REVIEWED' ||
                  form.state === 'DELETED' ||
                  form.state === 'EDIT'
                )
              "
              @click="confirm"
              v-permission="['admin', 'paperJobSupper:save']"
            >
              保存
            </el-button>

            <el-button
              v-show="form.state !== 'REVIEWED'"
              size="mini"
              class="header_btn"
              @click="review"
              v-permission="['admin', 'paperJobSupper:review']"
            >
              审核
            </el-button>

            <el-button
              v-show="form.state === 'REVIEWED'"
              size="mini"
              class="header_btn"
              @click="unReviewPaper"
              v-permission="['admin', 'paperJobSupper:reverReview']"
            >
              反审核
            </el-button>

            <el-button @click="editColumn" size="mini" class="header_btn">
              编辑列
            </el-button>

            <template-print
              style="box-sizing: border-box; margin-bottom: 5px"
              v-if="form.state == 'REVIEWED' || form.state == 'SAVED'"
              :module-name="'REPORT_SUPPER'"
              :print-template="printTemplate"
            />
          </div>

          <div class="info">
            <div class="info_content">
              <div class="info_item">
                <span class="lab">补纸单号:</span>
                <span class="val text_hidden">{{ form.code }}</span>
              </div>
              <div
                class="info_item flex"
                style="width: 130px; cursor: pointer"
                @click="workCodeClick"
              >
                <span class="lab" style="width: 50px">工单号:</span>
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="form.workCode"
                  placement="top-start"
                >
                  <span class="val text_hidden">{{ form.workCode }}</span>
                </el-tooltip>
              </div>
              <div class="info_item">
                <span class="lab">产品名称:</span>
                <span class="val text_hidden">{{ form.prodName }}</span>
              </div>
              <div class="info_item">
                <span class="lab">部件名称:</span
                ><span class="val text_hidden">{{ form.partName }}</span>
              </div>
              <div class="info_item">
                <span class="lab">部件尺寸:</span
                ><span class="val text_hidden">{{ form.partSize }}</span>
              </div>
              <div class="info_item">
                <span class="lab">部件生产数:</span
                ><span class="val text_hidden">{{ form.partWorkNum }}</span>
              </div>
              <div class="info_item">
                <span class="lab">小料开数:</span>
                <span class="val text_hidden">{{ form.openNumber }}</span>
              </div>
              <div class="info_item">
                <span class="lab">小料尺寸:</span>
                <span class="val text_hidden">{{ form.openSize }}</span>
              </div>
              <div class="info_item">
                <span class="lab">开单时间:</span>
                <span class="val text_hidden">{{ form.gmtCreate }}</span>
              </div>
              <div class="info_item">
                <span class="lab">申请人：</span>
                <span class="val text_hidden">{{ form.createrName }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="main">
      <div class="table">
        <el-table
          size="mini"
          stripe
          :data="form.details"
          style="width: 100%"
          height="600px"
          max-height="600px"
        >
          <template v-for="(item, index) in add.tableColumn">
            <el-table-column
              v-if="item.visible"
              :key="index"
              :prop="item.fieldName"
              :label="item.label"
              :width="index === add.tableColumn.length - 1 ? null : item.width"
              align="center"
            >
              <template slot-scope="scope">
                <div v-if="item.fieldName === 'duty'">
                  <el-select
                    v-model="scope.row.duty"
                    size="mini"
                    placeholder="请选择"
                    style="width: 92%"
                    :disabled="
                      form.state === 'REVIEWED' || form.state === 'DELETED'
                    "
                    @visible-change="getDuty"
                  >
                    <el-option
                      v-for="ele in dutyList"
                      :key="ele.value"
                      :label="ele.label"
                      :value="ele.value"
                    />
                  </el-select>
                </div>
                <!-- 设备选择 -->
                <div v-else-if="item.fieldName === 'machineId'">
                  <el-select
                    v-model="scope.row.machineId"
                    size="mini"
                    placeholder="请选择"
                    :disabled="
                      form.state === 'REVIEWED' || form.state === 'DELETED'
                    "
                    style="width: 92%"
                    popper-class="double_select_container w250"
                    @visible-change="machineSelectVisible"
                  >
                    <div class="select_header">
                      <span>设备</span>
                      <span class="fr">产能空闲</span>
                    </div>
                    <el-option
                      v-for="(ele, idxs) in currentMachines"
                      :key="idxs"
                      :label="ele.name"
                      :value="ele.id"
                    >
                      <span class="fl">{{ ele.name }}</span>
                      <span
                        class="fr"
                        style="color: #8492a6; font-size: 12px"
                        >{{ ele.workEndTime }}</span
                      >
                    </el-option>
                  </el-select>
                </div>
                <div
                  v-else-if="
                    item.fieldName === 'materialName' ||
                    item.fieldName === 'materialSize'
                  "
                >
                  <span>{{ scope.row[scope.column.property] }}</span>
                </div>
                <div
                  v-else-if="item.fieldName === 'largeNum'"
                  id="none_bg_bor_sel"
                >
                  <el-input
                    v-model="scope.row.largeNum"
                    size="mini"
                    :disabled="
                      form.state === 'REVIEWED' || form.state === 'DELETED'
                    "
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    type="number"
                    @change="lnumChange($event, scope.row)"
                  />
                </div>
                <div
                  v-else-if="item.fieldName === 'smallNum'"
                  id="none_bg_bor_sel"
                >
                  <el-input
                    v-model="scope.row.smallNum"
                    size="mini"
                    :disabled="
                      form.state === 'REVIEWED' || form.state === 'DELETED'
                    "
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    type="number"
                    @change="snumChange($event, scope.row)"
                  />
                </div>
                <div v-else-if="item.fieldName === 'toTask'">
                  <el-select
                    v-model="scope.row.toTask"
                    size="mini"
                    multiple
                    placeholder="请选择"
                    :disabled="
                      form.state === 'REVIEWED' || form.state === 'DELETED'
                    "
                    style="width: 92%"
                    @visible-change="getDuty"
                  >
                    <el-option
                      v-for="ele in papers"
                      :key="ele.value"
                      :label="ele.label"
                      :value="ele.value"
                    />
                  </el-select>
                </div>
                <div v-else id="none_bg_bor_sel">
                  <el-input
                    v-model="scope.row[scope.column.property]"
                    size="mini"
                    :disabled="
                      form.state === 'REVIEWED' || form.state === 'DELETED'
                    "
                  />
                </div>
              </template>
            </el-table-column>
          </template>

          <el-table-column align="center" width="80" fixed="right">
            <template slot="header">
              <span>操作</span>
            </template>
            <template slot-scope="scope">
              <el-button
                icon="el-icon-delete"
                size="mini"
                type="text"
                @click="delTask(scope.$index)"
              />
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="header">
        <div class="remark flex">
          <span>备注：</span>
          <el-input
            v-model="form.remark"
            :disabled="form.state === 'REVIEWED' || form.state === 'DELETED'"
            size="mini"
          />
        </div>
      </div>
    </div>
    <!-- 备注双击选择 -->
    <el-dialog
      v-if="dbllook"
      class="process-dialog"
      title="工单补纸信息选择"
      append-to-body
      :visible.sync="dbllook"
      width="60%"
      lock-scroll
    >
      <WorkQuery @dblprocessChanges="dblprocessChanges" />
    </el-dialog>
  </div>
</template>

<script>
import bus from "@/utils/bus";
import { findConfig } from "@/utils/configuration.js";
import { iframeLocation } from "@/utils/index.js";
import ColumnConfig from "@/components/ColumnConfig";
import crudAppend from "@/api/append";
import { EnumToArray } from "@/utils/common-function";
import append from "@/api/append";
import { getWorkCut } from "@/api/base/machine";
import WorkQuery from "./model/workQuery.vue";
import TemplatePrint from "@/components/TemplatePrint";
import request from "@/utils/request";
export default {
  name: "Supper",
  components: { WorkQuery, TemplatePrint },
  props: {
    currentTask: {
      type: Object,
      default() {
        return {};
      },
    },
    //是否是执行端打开
    isProduce: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      configurationArr: [],
      add: {
        tableColumn: [],
      },
      suppleVisible: false,
      form: { details: [] },
      currentMachines: [],
      dutyList: [],
      colours: [],
      backDetails: [],
      papers: [],
      dbllook: false,
      printTemplate: {
        // 打印数据
        main: [],
        details: [],
      },
      // 对接接口数据
      apiArr: [],
    };
  },
  mounted() {
    bus.$on("refresh", this.hanleLayoutData);
    this.hanleLayoutData();
    this.getApis();
    if (this.isProduce) {
      this.openDialog(this.currentTask);
      return;
    }
    const { id } = this.$route.query;
    if (id) {
      crudAppend.queryPerDetailById(id).then((res) => {
        if (res.success) {
          this.openDialog(res.data.content, "edit");
        }
      });
    } else {
      if (this.$route.name == "Supper") {
        setTimeout(() => {
          this.$store.dispatch(
            "tagsView/updateVisitedView",
            Object.assign({}, this.$route, { title: "补纸编辑" })
          );
        }, 0);
      }

      this.addSupplement();
    }
  },
  destroyed() {
    bus.$off("refresh");
  },
  methods: {
    initEdit() {
      if (this.form.state === "SAVED") {
        this.form.state = "EDIT";
      }
      if (this.$route.name == "Supper") {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "补纸查看" })
        );
      }
    },

    // 获取对接接口
    async getApis() {
      const res = await append.getApis("REPORT_SUPPER");
      if (res.success) {
        // console.log(res)
        this.apiArr = res.data.content;
      }
    },
    // 对接请求封装
    requestTemplate(item) {
      return request({
        url: `${item.url}?id=${this.form.id}`,
        method: "get",
      });
    },
    review() {
      append.reviewPaper(this.form).then((res) => {
        if (res.success) {
          this.$message.success("审核成功！");
          this.form.state = res.data.content;
          this.printParams();
          if (this.apiArr.length > 0) {
            this.apiArr.forEach(async (item) => {
              if (item.triggerNode === "REVIEW") {
                const itemR = await this.requestTemplate(item);
                if (itemR.success) {
                  console.log(itemR);
                }
              }
            });
          }
        }
      });
    },
    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig("1663");
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      this.add.tableColumn = data1.layoutDetailsDtos;
      this.configurationArr = [mockData];
      console.log(data1);
      
    },
    editColumn() {
      this.$layer.iframe({
        content: {
          content: ColumnConfig,
          parent: this,
          data: {
            formData: this.configurationArr,
          },
        },
        area: ["900px", "650px"],
        title: "栏目设置",
        shade: true,
        shadeClose: false,
        offset: iframeLocation(900, 650),
        maxmin: true, // 开启最大化最小化
        minBtnOnly: true, // 默认false 在  maxmin: true前提下，开启minBtnOnly表示只显示最小化按钮
      });
    },

    // 反审核
    unReviewPaper() {
      append.unReviewPaper(this.form.id).then((res) => {
        if (res.success) {
          this.$message.success("反审核成功！");
          this.form.state = res.data.content;
          this.initEdit();
          this.printParams();
        }
      });
    },
    // print() {},

    closeMatDialog() {
      this.suppleVisible = false;
    },

    confirm() {
      append.producePaper(this.form).then((res) => {
        if (res.success) {
          this.$message.success("保存成功！");
          this.form = res.data.content;
          this.initEdit();
          this.printParams();
        }
      });
    },

    async getPapers() {
      const res = await append.queryPaper();
      if (res.success) {
        this.papers = EnumToArray(res.data);
      }
    },

    dealRst(val) {
      const rst = isNaN(val);
      rst || val === Infinity ? (val = 0) : "";
      return val;
    },

    lnumChange(val, row) {
      const snum = this.dealRst(Math.ceil(val * this.form.openNumber));
      this.$set(row, "smallNum", snum);
    },

    snumChange(val, row) {
      const lnum = this.dealRst(Math.ceil(val / this.form.openNumber));
      this.$set(row, "largeNum", lnum);
    },

    delTask(index) {
      this.form.details = this.form.details.filter((item, idx) => {
        return idx !== index;
      });
    },

    rest() {
      this.$confirm("确认恢复初始创建数据?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.form.details = this.backDetails;
      });
    },
    async getDuty() {
      const res = await append.queryDuty();
      if (res.success) {
        this.dutyList = EnumToArray(res.data);
      }
    },
    async openDialog(task, flag) {
      await this.getDuty();
      this.getColors();
      await this.getPapers();
      if (flag === "edit") {
        this.form = task;
        this.initEdit();
        this.printParams();
      } else {
        // console.log('补纸')
        append.createPaper(task).then((res) => {
          if (res.success) {
            console.log(res);
            this.form = res.data.content;
            this.suppleVisible = true;
            this.printParams();
          }
        });
      }
    },
    // 补纸补版页面补纸新增
    addSupplement() {
      this.getDuty();
      this.getColors();
      this.getPapers();
    },
    // 接收数据
    async dblprocessChanges(val) {
      console.log(val);
      this.dbllook = false;
      this.form = JSON.parse(JSON.stringify(val));
      this.form.id = null;
      this.form.workId = val.id;
      this.form.openSize = val.size;
      this.form.state = "SAVED";
    },
    cloesDialog() {
      this.addType = false;
      this.suppleVisible = false;
      this.form = { details: [] };
    },

    getColors() {
      append.queryColor().then((res) => {
        if (res.success) {
          this.colours = res.data.content;
        }
      });
    },
    /**
     * 打印数据
     */
    printParams() {
      this.printTemplate.main = [];
      this.printTemplate.details = [];
      // ------------打印数据start
      const printDataObj = JSON.parse(JSON.stringify(this.form));
      this.printTemplate.details = JSON.parse(
        JSON.stringify(this.form.details)
      );
      this.printTemplate.details.forEach((item) => {
        const copyDuty = this.dutyList.filter((p) => p.value == item.duty);
        item.copyDuty = copyDuty && copyDuty.length ? copyDuty[0].label : "";

        let copyToTask = [];
        if (item.toTask) {
          item.toTask.map((t) => {
            let papers = this.papers.filter((f) => f.value == t);
            console.log(papers, t, "333333");
            if (papers[0].value == t) {
              copyToTask.push(papers[0].label);
            }
          });
        }

        item.copyToTask = copyToTask;
      });
      console.log(this.printTemplate.details, "this.printTemplate.details");
      delete printDataObj.details;
      this.printTemplate.main.push(printDataObj);
      // -----------------------------打印数据end

      console.log(this.dutyList, "责任划分", this.papers, "任务去向");
    },
    machineSelectVisible(e) {
      if (e) {
        getWorkCut().then((res) => {
          if (res.success) {
            this.currentMachines = res.data.content;
          }
        });
      }
    },
    workCodeClick() {
      if (this.isProduce || this.form.state == "REVIEWED") return;
      this.dbllook = true;
    },
    edit() {
      this.form.state = "SAVED";
      if (this.$route.name == "Supper") {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "补纸编辑" })
        );
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.buttons-bar {
  background: rgb(226, 225, 225);
  margin-bottom: 10px;
  border-radius: 3px;
  .buttons {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    border-radius: 3px;
    padding: 5px 0 5px 12px;
    position: sticky;
    width: 100%;
    top: 0px;
    left: 0;
    z-index: 4;
    background: rgb(226, 225, 225);
    .header_btn {
      color: #909399;
      background-color: #f4f4f5;
      &:hover {
        color: #fff;
        background: #909399;
        border-color: #606266;
      }
    }
  }
}

// 列设置
::v-deep .comp {
  display: inline;
}

.header {
  padding: 3px;
  border-radius: 3px;
  width: 100%;
  background-image: linear-gradient(90deg, #e2e1e1 68%, #ececec 100%),
    linear-gradient(#d7e4fb, #d7e4fb);

  .tit {
    height: 30px;
    justify-content: flex-start;
    line-height: 30px;
    .title_box {
      font-size: 14px;
      padding: 0 20px;
      font-weight: 600;
    }
    .btn_box {
      justify-content: space-around;
    }
  }
  .info {
    width: 99%;
    font-size: 14px;
    margin-left: 8px;
    .info_content {
      color: #606266;
      flex-wrap: wrap;
      background-color: #fff;
      border: 1px solid #ccc;
      border-radius: 5px;
      padding: 5px 5px 0;
      display: flex;
      .info_item {
        flex: 0 0 20%;
        display: flex;
        align-items: center;
        padding: 3px 0;
      }
    }
  }

  .remark {
    padding: 5px;
    font-size: 14px;
    span {
      height: 28px;
      width: 44px;
      line-height: 28px;
    }
  }
}
.main {
  .table {
    margin-top: 10px;
  }
  .desc {
    margin-top: 10px;
    .proposer {
      padding-top: 10px;
      justify-content: flex-end;
    }
  }
}

// 两列下拉框内容头部样式
.select_header {
  min-width: 249px;
  font-size: 14px;
  box-sizing: border-box;
  font-size: 14px;
  color: #888;
  position: fixed;
  z-index: 99;
  background: #fff;
  height: 30px;
  line-height: 30px;
  border-bottom: 1px solid #ddd;
  margin-top: -6px;
  border-radius: 4px 4px 0 0;
  padding: 0 20px;
}
</style>

<style rel="stylesheet/scss" lang="scss">
// 下拉容器不在当前页面body内
.w250 {
  width: 250px;
}
.w100 {
  width: 100px;
}

#suppleDialog {
  width: 100%;
  padding: 10px;
  font-size: 16px;
  .el-dialog__headerbtn {
    z-index: 5;
    top: 9px;
  }

  // 复写表格
  .table {
    .el-input {
      top: 1px;
    }

    .el-input--mini {
      // width: calc(100% - 20px);
      .el-input__inner {
        height: 18px !important;
        line-height: 18px !important;
      }

      .el-input__icon {
        height: 21px;
        line-height: 21px;
        width: 10px;
      }
    }

    .el-input--suffix .el-input__inner {
      padding-right: 20px;
    }

    // 多选显示的标签样式
    .el-select .el-tag {
      margin: 0px 0px 0px 5px;
    }

    .el-tag--mini {
      height: 14px;
      line-height: 14px;
    }

    .el-select__tags {
      flex-wrap: unset;
      overflow: hidden;
    }

    .el-select__tags-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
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

    /* .el-table__empty-block{
    width:100% !important
} */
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
.double_select_container {
  .el-select-dropdown__list > div + li {
    margin-top: 30px;
  }

  .el-select-dropdown__item {
    font-size: 12px;
    height: 22px;
    line-height: 22px;
  }

  // 垂直滚动条调整
  .el-scrollbar__bar.is-vertical {
    top: 32px;
  }
}
</style>
