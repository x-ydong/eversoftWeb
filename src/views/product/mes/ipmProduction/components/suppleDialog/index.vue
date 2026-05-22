<template>
  <div class="supple">
    <div class="buttons">
      <el-button
        size="mini"
        class="header_btn"
        @click="importMat"
        v-show="
          !(
            form.state === 'REVIEWED' ||
            form.state === 'DELETED' ||
            form.state === 'EDIT'
          )
        "
      >
        导入物料
      </el-button>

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
        v-permission="['admin', 'paperJobSupple:save']"
      >
        保存
      </el-button>

      <el-button
        v-show="form.state !== 'REVIEWED'"
        size="mini"
        class="header_btn"
        @click="review"
        v-permission="['admin', 'paperJobSupple:review']"
      >
        审核
      </el-button>

      <el-button
        v-show="form.state === 'REVIEWED'"
        size="mini"
        class="header_btn"
        @click="unReviewPlate"
        v-permission="['admin', 'paperJobSupple:reverReview']"
      >
        反审核
      </el-button>

      <el-button @click="editColumn" size="mini" class="header_btn">
        编辑列
      </el-button>

      <template-print
        style="box-sizing: border-box; margin-bottom: 5px"
        v-if="form.state == 'REVIEWED' || form.state == 'SAVED'"
        :module-name="'REPORT_SUPPLE'"
        :print-template="printTemplate"
      />
    </div>
    <div class="form">
      <el-form :inline="true" :model="form">
        <el-row>
          <el-col :span="6">
            <el-form-item label="补版单号">
              <el-input
                v-model="form.code"
                readonly
                placeholder="补版单号"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="工单号">
              <el-input
                v-model="form.workCode"
                readonly
                @click.native="workCodeClick"
                placeholder="工单号"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="产品名称">
              <el-input
                v-model="form.prodName"
                readonly
                placeholder="产品名称"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="部件名称">
              <el-input
                v-model="form.partName"
                readonly
                placeholder="部件名称"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="6">
            <el-form-item label="拼版策略">
              <el-input
                v-model="form.pasteupTypeDesc"
                readonly
                placeholder="拼版策略"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="开单时间">
              <el-input
                v-model="form.gmtCreate"
                readonly
                placeholder="开单时间"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="申请人">
              <el-input
                v-model="form.createrName"
                readonly
                placeholder="申请人"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <div class="table">
      <el-table
        size="mini"
        stripe
        :data="form.details"
        style="width: 100%"
        height="250px"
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
              <!-- 印机选择 -->
              <div v-if="item.fieldName === 'machName'">
                <el-select
                  v-model="scope.row.machId"
                  size="mini"
                  placeholder="请选择"
                  :disabled="
                    form.state === 'REVIEWED' || form.state === 'DELETED'
                  "
                  @visible-change="machineSelectVisible"
                >
                  <el-option
                    v-for="(ele, idxs) in currentMachines"
                    :key="idxs"
                    :label="ele.name"
                    :value="ele.id"
                  ></el-option>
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
                >
                  <el-option
                    v-for="(ele, idxs) in currentMachines"
                    :key="idxs"
                    :label="ele.name"
                    :value="ele.id"
                  >
                  </el-option>
                </el-select>
              </div>
              <div v-else-if="item.fieldName === 'duty'">
                <el-select
                  v-model="scope.row.duty"
                  size="mini"
                  placeholder="请选择"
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

              <div v-else-if="item.fieldName === 'color'">
                <!-- 正面印色 -->
                <el-select
                  v-model="scope.row.frontColor"
                  size="mini"
                  multiple
                  :disabled="
                    form.state === 'REVIEWED' || form.state === 'DELETED'
                  "
                  style="width:50%;"
                  placeholder="请选择"
                  @change="ColorChange(scope.row, $event)"
                >
                  <el-option
                    v-for="ele in colours"
                    :key="ele.id"
                    :label="ele.name"
                    :value="ele.id"
                  />
                </el-select>
                <!-- 反面印色 -->
                <el-select
                  v-model="scope.row.backColor"
                  size="mini"
                  multiple
                  placeholder="请选择"
                  style="width:50%;"
                  :disabled="
                    form.state === 'REVIEWED' || form.state === 'DELETED'
                  "
                  @change="ColorChange(scope.row, $event)"
                >
                  <el-option
                    v-for="ele in colours"
                    :key="ele.id"
                    :label="ele.name"
                    :value="ele.id"
                  />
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
              <div v-else-if="item.fieldName === 'tNum'">
                <el-input
                  v-model="scope.row.tnum"
                  size="mini"
                  :disabled="
                    form.state === 'REVIEWED' || form.state === 'DELETED'
                  "
                  onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                  onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                  oninput="if(value.length>9)value=value.slice(0,9)"
                  type="number"
                />
              </div>
              <div v-else-if="item.fieldName === 'zNum'">
                <el-input
                  v-model="scope.row.znum"
                  size="mini"
                  :disabled="
                    form.state === 'REVIEWED' || form.state === 'DELETED'
                  "
                  onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                  onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                  oninput="if(value.length>9)value=value.slice(0,9)"
                  type="number"
                />
              </div>
              <div v-else>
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
            <el-button size="mini" type="text" @click="delTask(scope.$index)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="remark flex">
      <span>备注：</span>
      <el-input
        v-model="form.remark"
        :disabled="form.state === 'REVIEWED' || form.state === 'DELETED'"
        size="mini"
      />
    </div>
    <el-dialog
      title="导入物料"
      append-to-body
      :close-on-click-modal="false"
      :visible="matVisb"
      width="60%"
      top="8vh"
      style="font-size:16px;"
      :before-close="closeMatDialog"
    >
      <mat :material-type="['PLATE']" @reception="reception" />
    </el-dialog>
    <el-dialog
      v-if="dbllook"
      class="process-dialog"
      title="工单补版信息选择"
      append-to-body
      :visible.sync="dbllook"
      width="60%"
      lock-scroll
      style="font-size: 16px"
    >
      <WorkQuery @dblprocessChanges="dblprocessChanges" />
    </el-dialog>
  </div>
</template>

<script>
import crudAppend from "@/api/append";
import bus from "@/utils/bus";
import { findConfig } from "@/utils/configuration.js";
import { iframeLocation } from "@/utils/index.js";
import ColumnConfig from "@/components/ColumnConfig";
import { EnumToArray } from "@/utils/common-function";
import append from "@/api/append";
import mat from "@/components/material2";
import WorkQuery from "./model/workQuery.vue";
import { queryAllMachine } from "@/api/base/machine";
import TemplatePrint from "@/components/TemplatePrint";
import request from "@/utils/request";
export default {
  name: "Supple",
  components: { mat, WorkQuery, TemplatePrint },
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
      buttonList: [],
      configurationArr: [],
      add: {
        tableColumn: [],
      },
      form: { details: [] },
      matVisb: false,
      currentMachines: [],
      dutyList: [],
      colours: [],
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
  destroyed() {
    bus.$off("refresh");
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
      crudAppend.queryPleDetailById(id).then((res) => {
        if (res.success) {
          this.openDialog(res.data.content, "edit");
        }
      });
    } else {
      if (this.$route.name == "Supple") {
        setTimeout(() => {
          this.$store.dispatch(
            "tagsView/updateVisitedView",
            Object.assign({}, this.$route, { title: "补版编辑" })
          );
        }, 0);
      }
      this.addSupplement();
    }
  },
  methods: {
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

    hanleLayoutData() {
      // 原始数据
      const mockData = findConfig("1662");
      // 处理后数据(select数据+操作项添加)
      const data1 = JSON.parse(JSON.stringify(mockData));
      this.add.tableColumn = data1.layoutDetailsDtos;
      this.configurationArr = [mockData];
      console.log(data1);
    },
    // 获取对接接口
    async getApis() {
      const res = await append.getApis("REPORT_SUPPLE");
      if (res.success) {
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
      append.reviewPlate(this.form).then((res) => {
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
    // 反审核
    unReviewPlate() {
      append.unReviewPlate(this.form.id).then((res) => {
        if (res.success) {
          this.$message.success("反审核成功！");
          this.form.state = res.data.content;
          this.initEdit();
          this.printParams();
        }
      });
    },
    print() {},

    closeMatDialog() {
      this.matVisb = false;
    },

    confirm() {
      append.producePlate(this.form).then((res) => {
        if (res.success) {
          this.$message.success("保存成功！");
          this.form = res.data.content;
          this.initEdit();
          this.printParams();
        }
      });
    },
    initEdit() {
      if (this.form.state === "SAVED") {
        this.form.state = "EDIT";
      }
      if (this.$route.name == "Supple") {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "补版查看" })
        );
      }
    },
    delTask(index) {
      this.form.details.splice(index, 1);
    },

    // 印机选择框下拉触发回调
    machineSelectVisible(e) {
      if (e) {
        this.queryMachine();
      }
    },

    // 查询印机
    queryMachine() {
      queryAllMachine().then((res) => {
        if (res.success) {
          this.currentMachines = res.data.content;
        }
      });
    },

    async getDuty() {
      const res = await append.queryDuty();
      if (res.success) {
        this.dutyList = EnumToArray(res.data);
      }
      // append.queryDuty().then(res => {
      //   if (res.success) {
      //     this.dutyList = EnumToArray(res.data)
      //   }
      // })
    },

    importMat() {
      this.matVisb = true;
    },

    async openDialog(task, flag) {
      await this.getDuty();
      this.getColors();
      this.queryMachine();
      if (flag === "edit") {
        this.form = task;
        this.initEdit();
        this.printParams();
      } else {
        append.createPlate(task).then((res) => {
          if (res.success) {
            if (res.data.content.details == null) {
              res.data.content.details = [];
            }
            this.form = res.data.content;
            this.printParams();
          }
        });
      }
    },
    // 补纸补版页面补纸新增
    addSupplement() {
      this.getDuty();
      this.getColors();
      this.queryMachine();
    },
    // 接收数据
    async dblprocessChanges(val) {
      const details = this.form.details;
      this.dbllook = false;
      this.form = JSON.parse(JSON.stringify(val));
      console.log(this.form);
      this.form.id = null;
      this.form.workId = val.id;
      this.form.openSize = val.size;
      this.form.state = "SAVED";
      this.form.details = details;
    },
    getColors() {
      append.queryColor().then((res) => {
        if (res.success) {
          this.colours = res.data.content;
        }
      });
    },

    reception(val) {
      if (val && val.length > 0) {
        this.form.details = val.map((item) => {
          return {
            materialName: item.name,
            materialSize: item.size,
            machId: "",
            machName: "",
            color: "",
            remark: "",
            reason: "",
            materialId: item.materialId,
            duty: "",
            znum: "",
            tnum: "",
          };
        });
      }
      this.matVisb = false;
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
      });
      delete printDataObj.details;
      this.printTemplate.main.push(printDataObj);
      // -----------------------------打印数据end
    },
    // 正反印色下拉改变
    ColorChange(row, e) {
      row.znum = row.frontColor.length + row.backColor.length;
    },
    workCodeClick() {
      if (this.isProduce || this.form.state == "REVIEWED") return;
      this.dbllook = true;
    },
    edit() {
      this.form.state = "SAVED";
      if (this.$route.name == "Supple") {
        this.$store.dispatch(
          "tagsView/updateVisitedView",
          Object.assign({}, this.$route, { title: "补版编辑" })
        );
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.supple {
  font-size: 16px;
  display: flex;
  flex-direction: column;
  gap: 15px 0;
  width: 100%;
  padding: 20px;
  font-size: 16px;
  background: #f3f3f3;
  > div {
    background-color: #ffffff;
  }
  .buttons {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    padding: 14px 28px;
    .header_btn {
      color: #909399;
      background-color: #f4f4f5;
      &:hover {
        color: #fff;
        background: #909399;
        border-color: #606266;
      }
    }
    ::v-deep .advanced-form-print {
      margin-bottom: 2px !important;
    }
  }
  .form {
    padding: 30px 12px 12px;
    .el-form {
      ::v-deep.el-form-item {
        display: flex;
        align-items: center;
        .el-form-item__label {
          white-space: nowrap;
          flex: 0 0 80px;
          font-weight: bold;
          font-size: 14px;
          color: #1d2129;
        }
      }
    }
  }
  .table {
    padding: 14px 20px;
    ::v-deep.el-table__header th {
      background-color: #f5f7fa !important;
      height: 55px !important;
      font-weight: bold;
      font-size: 14px;
      color: #1d2129;
    }
  }
  .remark {
    display: flex;
    align-items: center;
    padding: 14px 28px;
    span {
      flex: 0 0 50px;
      font-weight: bold;
      font-size: 14px;
      color: #606266;
    }
  }
}
</style>
