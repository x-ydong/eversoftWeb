<template>
  <div class="layer_dialog bindForm">
    <div class="bind_head">
      <div class="head_option flex">
        <el-button
          size="mini"
          icon="el-icon-folder"
          :disabled="
            form.state !== 'SAVED' && form.state !== '' && form.state !== null
          "
          @click="save"
          :loading="saveLoading"
          >保存</el-button
        >
        <el-button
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
          size="mini"
          icon="el-icon-zoom-out"
          :disabled="form.state !== 'REVIEWED'"
          @click="disReview"
          >反审</el-button
        >
        <el-button
          size="mini"
          icon="el-icon-edit"
          :disabled="
            !(
              (form.state == 'SUBMITTED' || form.state == 'FINISHED') &&
              form.id
            )
          "
          @click="bindOrderChange"
          >修改</el-button
        >

        <el-button
          size="mini"
          :disabled="form.state === 'REVIEWED' || form.state === 'FINISHED'"
          @click="taskImportDialog"
          >导入任务</el-button
        >
        <el-button
          size="mini"
          :disabled="form.state === 'REVIEWED' || form.state === 'FINISHED'"
          @click="materialImportDialog"
          >导入物料</el-button
        >
        <el-button
          :loading="sendErpLoading"
          size="mini"
          :disabled="
            !(
              form.state === 'REVIEWED' ||
              form.state === 'FINISHED' ||
              form.state === 'SUBMITTED'
            ) || buttJointArr.length < 1
          "
          @click="sendErp"
          >发送到ERP</el-button
        >
        <el-button
          v-if="materialChangeFlag"
          :loading="materialChangeLoading"
          size="mini"
          @click="materialChange"
          >确认变更</el-button
        >
      </div>
      <div class="head_info flex">
        <div class="flex_item">
          <div class="head_info_item flex">
            <div class="info_label">组装单号</div>
            <div class="info_val text_hidden">
              {{ form.code }}
            </div>
          </div>
          <div class="head_info_item flex">
            <div class="info_label">订单号</div>
            <div class="info_val text_hidden">
              {{ form.orderCode }}
            </div>
          </div>
          <div class="head_info_item flex">
            <div class="info_label">成品名称</div>
            <div id="none_bg_bor_sel" class="info_val text_hidden">
              <el-tooltip class="item" effect="dark" :content="form.materialName" placement="top">
                <el-input
                  v-model="form.materialName"
                  readonly
                  :disabled="
                    form.state === 'REVIEWED' || form.state === 'FINISHED'
                  "
                  size="mini"
                  type="text"
                  @click.native="showMultipleName = true"
                />
              </el-tooltip>
            </div>
          </div>
          <div class="head_info_item flex">
            <div class="info_label">数量</div>
            <div id="none_bg_bor_sel" class="info_val">
              <el-input
                v-model="form.number"
                size="mini"
                onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                type="number"
                oninput="if(value.length>9)value=value.slice(0,9)"
                @blur="numberBlur"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 任务表 -->
    <div class="forming_box process_box" :style="{ height: '250px' }">
      <div class="left_option">
        <label>组装工单</label>
        <columnEditor
          :table-column="taskTableColumn"
          table-type="ext"
          @refreshColumn="refreshColumn"
        />
        <i
          class="el-icon-remove-outline option"
          @click="delTask(form.bindDetailList.length - 1)"
        />
      </div>
      <div class="bind_table">
        <el-table
          size="mini"
          stripe
          :data="form.bindDetailList"
          style="width: 100%"
          height="240px"
          max-height="240px"
        >
          <template v-for="(item, index) in taskTableColumn">
            <el-table-column
              v-if="item.display"
              :key="index"
              :prop="item.field"
              :label="item.title"
              :width="index === taskTableColumn.length - 1 ? null : item.width"
              align="center"
            >
              <template slot-scope="scope">
                <!-- 组装数 -->
                <div v-if="item.field === 'bindNum'" id="none_bg_bor_sel">
                  <el-input
                    v-model="scope.row.bindNum"
                    size="mini"
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    type="number"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                    @blur="checkBindNum(scope.row)"
                  />
                </div>
                <!-- 备注 -->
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
    </div>
    <!-- 工艺 -->
    <div class="forming_box process_box" :style="{ height: '180px' }">
      <div class="left_option">
        <label>工艺</label>
        <columnEditor
          :table-column="processTableColumn"
          table-type="ext"
          @refreshColumn="refreshColumn"
        />
        <i
          class="el-icon-edit-outline option"
          @click="openProcessDialog('BIND')"
        />
      </div>

      <div class="bind_table">
        <el-table
          size="mini"
          stripe
          :data="form.bindProcessDtos"
          style="width: 100%"
          height="170px"
          max-height="170px"
        >
          <template v-for="(item, index) in processTableColumn">
            <el-table-column
              v-if="item.display"
              :key="index"
              :prop="item.field"
              :label="item.title"
              :width="
                index === processTableColumn.length - 1 ? null : item.width
              "
              align="center"
            >
              <template slot-scope="scope">
                <!-- 数量 -->
                <div
                  v-if="item.field === 'number' || item.field === 'loss'"
                  id="none_bg_bor_sel"
                >
                  <el-input
                    v-model="scope.row[scope.column.property]"
                    size="mini"
                    onkeyup="this.value = this.value.replace(/[^\d.]/g,'');"
                    onkeypress="return( /[\d]/.test(String.fromCharCode(event.keyCode)))"
                    type="number"
                    oninput="if(value.length>9)value=value.slice(0,9)"
                  />
                </div>

                <!-- 备注 -->
                <div
                  v-else-if="item.field === 'remark' || item.field === 'model'"
                  id="none_bg_bor_sel"
                >
                  <el-input
                    v-model="scope.row[scope.column.property]"
                    size="mini"
                  />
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
            </template>
            <template slot-scope="scope">
              <el-button
                icon="el-icon-delete"
                size="mini"
                type="text"
                @click="delProcess(scope.$index)"
              />
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <!-- 物料表 -->
    <div class="forming_box process_box" :style="{ height: '180px' }">
      <div class="left_option">
        <label>用料</label>
        <columnEditor
          :table-column="materialTableColumn"
          table-type="ext"
          @refreshColumn="refreshColumn"
        />
        <!-- <i class="el-icon-circle-plus-outline option" /> -->
        <i
          class="el-icon-remove-outline option"
          @click="delMat(form.bindMaterialList.length - 1)"
        />
      </div>

      <div class="bind_table">
        <el-table
          size="mini"
          stripe
          :data="form.bindMaterialList"
          style="width: 100%"
          height="170px"
          max-height="170px"
        >
          <template v-for="(item, index) in materialTableColumn">
            <el-table-column
              v-if="item.display"
              :key="index"
              :prop="item.field"
              :label="item.title"
              :width="
                index === materialTableColumn.length - 1 ? null : item.width
              "
              align="center"
            >
              <template slot-scope="scope">
                <!-- 数量  采购数-->
                <div
                  v-if="item.field === 'number' || item.field == 'purNumber'"
                  id="none_bg_bor_sel"
                >
                  <el-input
                    v-model="scope.row[scope.column.property]"
                    size="mini"
                    oninput="value=value.replace(/^\D*(\d*(?:\.\d{0,2})?).*$/g,'$1')"
                  />
                </div>
                <!-- 关联工艺 -->
                <div v-else-if="item.field === 'relevanceProcessName'" id="none_bg_bor_sel">
                  <el-select
                    size="mini"
                    v-model="scope.row.relevanceProcessId"
                    @change="selectRelevanceProcess"
                    placeholder="请选择"
                  >
                      <el-option
                        v-for="item in relevanceProcessList"
                        :key="item.processId"
                        :label="item.processName"
                        :value="item.processId"
                      />
                  </el-select>
                </div>
                <!-- 备注 -->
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
            </template>
            <template slot-scope="scope">
              <el-button
                icon="el-icon-delete"
                size="mini"
                type="text"
                @click="delMat(scope.$index)"
              />
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <div class="footer">
      <div class="remark flex">
        <div class="remark_label">备注:</div>
        <el-input v-model="form.remark" size="mini" />
      </div>
      <div class="remark_info flex">
        <div class="remark_item flex_row">
          <div class="item_label">创建时间:</div>
          <div class="item_val">
            {{ form.gmtCreate }}
          </div>
        </div>
        <div class="remark_item flex_row">
          <div class="item_label">开单人:</div>
          <div class="item_val">
            {{ form.writeManName }}
          </div>
        </div>
        <div class="remark_item flex_row">
          <div class="item_label">审核人:</div>
          <div class="item_val">
            {{ form.reviewManName }}
          </div>
        </div>
      </div>
    </div>

    <!-- 任务选择弹窗 -->
    <taskDialog ref="taskForm" />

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
      <!-- form.bindMaterialList -->
      <material :father-material="[]" @reception="reception" />
    </el-dialog>
    <!-- 点击成品名称选择物料 -->
    <el-dialog
      v-if="showMultipleName"
      class="material-dialog multiple-material"
      title="选择物料"
      append-to-body
      :visible.sync="showMultipleName"
      width="60%"
      lock-scroll
    >
      <material
        :material-type="['PRODUCT']"
        :father-material="[]"
        @reception="receptionName"
      />
    </el-dialog>

    <processSelector ref="prcstr" :mach-process-list="machProcessList" />
  </div>
</template>

<script>
import material from "@/components/material";
import columnEditor from "@/components/ColumnEditor2";
import crudBind from "@/api/bind/bindTask";
import taskDialog from "./taskDialog";
import processSelector from "@/components/processSelector";
import { buttJoinGet, buttJoinPost } from "@/api/buttJoin";
export default {
  name: "LayerDialog",
  components: {
    columnEditor,
    taskDialog,
    material,
    processSelector
  },
  props: {
    layerid: {
      // 自动注入的layerid
      type: String,
      default: ""
    },
    postData: {
      type: Object,
      default: () => {
        return {};
      }
    },
    processList: {
      type: Array
    },
    buttJointArr: {
      type: Array
    },
    materialChangeFlag: {
      type: Boolean
    }
  },
  data() {
    return {
      saveLoading: false,
      reviewDisable: true,
      showMultiple: false,
      showMultipleName: false,
      form: {
        state: null,
        bindDetailList: [],
        bindMaterialList: [],
        bindProcessDtos: []
      },
      taskTableColumn: [],
      materialTableColumn: [],
      processTableColumn: [],
      machProcessList: [],
      sendErpLoading: false,
      materialChangeLoading: false,
      // 关联工艺选项
      relevanceProcessList: [],
    };
  },
  watch: {
    postData: {
      handler: function() {
        this.taskTableColumn = this.postData.taskTableColumn;
        this.materialTableColumn = this.postData.materialTableColumn;
        this.processTableColumn = this.postData.processTableColumn;
        this.postData.form ? (this.form = this.postData.form) : "";
      },
      deep: true,
      immediate: true
    },
    processList: {
      handler: function() {
        console.log('222');
      },
    },
    "form.state": {
      handler() {
        this.form.state !== "SAVED" && this.form.state !== "REVIEWED"
          ? (this.reviewDisable = true)
          : (this.reviewDisable = false);
      }
    }
  },
  created() {
    this.relevanceProcessList = this.processList;
  },
  methods: {
    confirm() {
      if (this.form.bindDetailList.length > 0) {
        let flag = 0;
        this.form.bindDetailList.forEach(item => {
          if (
            item.bindNum === null ||
            item.bindNum === "" ||
            item.bindNum === 0
          ) {
            flag = 1;
          }
        });
        if (flag === 1) {
          this.$message.warning("请填写组装数量！");
          return;
        }
      }
      if (this.form.finishedNum === this.form.number) {
        this.$message.warning("目前数量已完成！");
        return;
      }
      if (
        parseInt(this.form.thisFinishedNum) +
          (parseInt(this.form.finishedNum) || 0) >
        this.form.number
      ) {
        this.$message.warning("本次完成数超出最大值");
        return;
      }
      crudBind.sure(this.form).then(res => {
        if (res.success) {
          this.$message.success("操作成功！");
          this.form.finishedNum = res.data.content.finishedNum;
          this.form.thisFinishedNum = 0;
        }
      });
    },

    checkThisFinishNum() {
      if (
        parseInt(this.form.thisFinishedNum) +
          (parseInt(this.form.finishedNum) || 0) >
        this.form.number
      ) {
        this.$message.warning("本次完成数超出最大值");
        // this.form.thisFinishedNum = this.form.number - this.form.finishedNum
      }
    },

    checkBindNum(row) {
      if (row.bindNum > row.taskNum) {
        this.$message.warning("组装数不可以大于任务数");
        row.bindNum = row.taskNum;
        this.numberBlur();
      }
    },

    numberBlur() {
      let allNum = 0;
      this.form.bindDetailList.forEach(item => {
        allNum += item.bindNum * 1;
      });
      if (this.form.number > allNum) {
        this.$message.warning("数量不可以大于组装数");
        this.form.number = allNum;
      }
    },

    save() {
      if (this.form.bindDetailList.length === 0) {
        this.$message.warning("请至少选择一条任务");
        return;
      }
      console.log(this.form);
      this.form.bindDetailList.forEach(item => {
        if (item.bindNum > item.taskNum) {
          this.$message({
            message: `组装数不能大于任务数`,
            type: "warning"
          });
          return;
        }
      });
      this.saveLoading = true;
      if (this.form.id) {
        crudBind
          .update(this.form)
          .then(res => {
            if (res.success) {
              this.$message.success("操作成功！");
              this.form = res.data.content;
              this.saveLoading = false;
            } else {
              this.saveLoading = false;
            }
          })
          .catch(() => {
            this.saveLoading = false;
          });
      } else {
        crudBind
          .add(this.form)
          .then(res => {
            if (res.success) {
              this.$message.success("操作成功！");
              this.form = res.data.content;
              setTimeout(() => {
                this.saveLoading = false;
              }, 1500);
            } else {
              this.saveLoading = false;
            }
          })
          .catch(() => {
            this.saveLoading = false;
          });
      }
    },

    review() {
      crudBind.review(this.form.id).then(res => {
        if (res.success) {
          this.buttJointArr.forEach(async item => {
            if (item.triggerNode === "REVIEW") {
              const r = await buttJoinGet(item, {
                id: this.form.id,
                flag: false
              });
            }
          });
          this.$message.success("操作成功！");
          this.form = res.data.content;
          this.$forceUpdate();
        }
      });
    },
    // 发送到erp
    sendErp() {
      this.sendErpLoading = true;
      this.buttJointArr.forEach(async item => {
        if (item.triggerNode === "FINISH") {
          const r = await buttJoinGet(item, { id: this.form.id, flag: true });
          if (r.success) {
            this.sendErpLoading = false;
            this.$message.success("发送成功！");
          } else {
            this.sendErpLoading = false;
          }
        }
      });
    },
    disReview() {
      crudBind.disReview(this.form.id).then(res => {
        if (res.success) {
          this.$message.success("操作成功！");
          this.form = res.data.content;
        }
      });
    },

    finish() {
      crudBind.finish(this.form.id).then(res => {
        if (res.success) {
          this.$message.success("操作成功！");
          this.form.state = "FINISHED";
        }
      });
    },
    // 点击导入物料选择物料
    reception(val) {
      if (!val) return (this.showMultiple = false);
      if (val.length > 0) {
        const arr = val.map(item => {
          item.id = null;
          return {
            ...item,
            materialName: item.name,
            spec: item.size,
            number: "",
            bindNum: item.unit,
            remark: ""
          };
        });
        this.form.bindMaterialList = [...this.form.bindMaterialList, ...arr];
        this.showMultiple = false;
      }
    },
    // 点击成品名称选择物料回调
    receptionName(val) {
      if (!val) return (this.showMultipleName = false);
      if (val.length > 0) {
        this.form.materialName = val[0].name;
        this.form.materialId = val[0].id;
        this.showMultipleName = false;
      }
    },
    // 用料-关联工艺选择
    selectRelevanceProcess() {
      this.form.bindMaterialList.forEach(item => {
        if (item.relevanceProcessId && item.relevanceProcessId != '') {
          let list = this.relevanceProcessList.filter(ele => ele.processId == item.relevanceProcessId);
          item.relevanceProcessName = list[0].processName;
        }
      })
    },
    delTask(index) {
      console.log(index);
      this.form.bindDetailList = this.form.bindDetailList.filter(
        (item, idx) => {
          return idx !== index;
        }
      );
      if (this.form.bindDetailList.length === 0) {
        this.form.orderCode = "";
        // this.form.prodName = ''
      }
    },
    delProcess(index) {
      this.form.bindProcessDtos = this.form.bindProcessDtos.filter(
        (item, idx) => {
          return idx !== index;
        }
      );
    },
    delMat(index) {
      this.form.bindMaterialList = this.form.bindMaterialList.filter(
        (item, idx) => {
          return idx !== index;
        }
      );
    },

    materialImportDialog() {
      this.showMultiple = true;
    },

    taskImportDialog() {
      this.$refs.taskForm.openDialog(this.form.bindDetailList);
    },

    // 接收选择的任务
    getTask(list) {
      const a = JSON.stringify(list);
      const arr = JSON.parse(a);
      arr.forEach(item => {
        item.bindNum = item.taskNum - item.bindNum;
      });
      if (this.form.bindDetailList.length > 0) {
        this.form.bindDetailList = [...this.form.bindDetailList, ...arr];
      } else {
        this.form.bindDetailList = [...arr];

        this.$set(this.form, "number", 0);
        this.form.orderCode = arr[0].orderCode;
        this.form.orderId = arr[0].orderId;
      }
      let flag = true;
      const resolvePid = this.form.bindDetailList[0].resolvePid;
      this.form.bindDetailList.some(item => {
        if (item.resolvePid !== resolvePid) {
          flag = false;
          return true;
        }
      });
      if (flag && arr[0].resolveProdName) {
        this.form.materialName = arr[0].resolveProdName;
        this.form.materialId = arr[0].resolveProdId;
      }
    },
    // 选择工艺
    openProcessDialog(type) {
      this.machProcessList = [...this.form.bindProcessDtos];
      this.$nextTick(() => {
        this.$refs.prcstr.openProcessDialog();
        this.$refs.prcstr.getTypeByGroup(type);
      });
    },
    // 选择工艺回调
    finishProcessSelect(arr) {
      const a = arr.map(item => {
        return {
          processId: item.processId,
          processName: item.processName,
          number: 0,
          loss: 0,
          model: "",
          remark: "",
          sort: item.sort
        };
      });
      this.form.bindProcessDtos = [...a];
      // 关联工艺列表
      this.relevanceProcessList = this.form.bindProcessDtos.map(item => {
        return {
          processId: item.processId,
          processName: item.processName,
        }
      });
    },
    refreshColumn(tableData) {},
    // 物料变更
    async materialChange() {
      const res = await crudBind.materialChange(
        this.form.bindMaterialList,
        this.form.id
      );
      if (res.success) {
        this.$message.success("物料变更成功");
        this.buttJointArr.forEach(async item => {
          if (item.triggerNode === "REVIEW") {
            const r = await buttJoinGet(item, {
              id: this.form.id,
              flag: false
            });
          }
        });
        this.$message.success("操作成功！");
      }
    },
    // 改单
    async bindOrderChange() {
      const res = await crudBind.bindOrderChange(this.form.id);
      if (res.success) {
        this.form = res.data.content;
      }
    }
  }
};
</script>

<style lang="scss" scoped>
// 列设置
::v-deep .comp {
  display: inline;
}

.bindForm ::v-deep .el-input__inner {
  text-align: center;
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
      height: 20px;

      .flex_item {
        display: flex;
        .head_info_item {
          .head_info_btn {
            margin-right: 15px;
            line-height: 0;
          }
          .info_label {
            line-height: 20px;
            padding: 0 5px;
          }
          .info_val {
            width: 120px;
            line-height: 20px;
            padding: 0 5px;
            color: #000;
          }
          .text_hidden{
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
          }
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
  .process_box {
    padding: 3px;
    margin-top: 3px;
    width: 100%;
    background-color: #999da5;
    border-radius: 4px;
    border: solid 1px #ffffff;
    display: flex;
    .left_option {
      height: 100%;
      color: #fff;
      text-align: center;
      display: flex;
      justify-content: space-around;
      flex-direction: column;
      width: 25px;
      label {
        font-size: 14px;
        // margin-top: 10px;
      }
      .option {
        color: #fff;
        font-size: 12px;
        margin: 10px 0;
        &:hover {
          color: turquoise;
        }
        &:active {
          color: dodgerblue;
        }
      }
      .trans {
        margin-right: 2px;
        transform: rotate(90deg);
      }
    }
  }
  .bind_table {
    width: calc(100% - 25px);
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
        width: 50px;
        height: 28px;
        line-height: 28px;
        color: #666;
        font-size: 14px;
      }
    }
    .remark_info {
      justify-content: flex-end;
      padding: 5px;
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

.layer_dialog {
  .el-popper {
    z-index: 100001 !important;
  }
}
</style>
