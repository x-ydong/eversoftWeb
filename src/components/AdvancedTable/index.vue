<template>
  <div id="app" class="advanced-form">
    <!----------------------- table ---------------------------------------->
    <div :class="[funType == 'search' ? '' : 'table-th']">
      <el-form :ref="formName" :model="tableData" size="mini" class="tableForm">
        <el-row style="margin-top: 0px">
          <div class="my_table" style="width: 100%">
            <u-table
              big-data-checkbox
              ref="report-table"
              use-virtual
              v-loading="loading"
              border
              :height="minHeight ? minHeight : 500"
              :data="tableData.content"
              :size="size ? size : 'mini'"
              stripe
              :row-key="getRowKey"
              highlight-current-row
              :rowHeight="rowHeight"
              :max-height="tableHeight"
              :row-class-name="tableRowClassName"
              @selection-change="selectionChange"
              @select="onTableSelect"
              @select-all="onAllTableSelect"
              @header-dragend="handleHeaderDragend"
              :show-summary="summary"
              :summary-method="getSummaries"
            >
              <slot name="selection" />
              <template v-if="showIndex">
                <u-table-column type="index" label="序号" width="55" />
              </template>
              <template v-for="(item, index) in configuration">
                <u-table-column
                  v-if="item.visible"
                  :key="index"
                  :label="item.label"
                  :prop="item.fieldName"
                  :show-overflow-tooltip="true"
                  :width="item.width"
                  :sortable="item.sortable"
                  :fixed="item.inputType === 'operate' ? 'right' : false"
                >
                  <template v-slot="scope">
                    <el-form-item
                      :prop="'content.' + scope.$index + '.' + item.fieldName"
                      :rules="item.validateRules"
                    >
                      <div v-if="item.inputType === 'input'">
                        <el-tooltip
                          class="item"
                          effect="dark"
                          :content="String(scope.row[item.fieldName])"
                          placement="top"
                          :disabled="
                            String(scope.row[item.fieldName]).length < 15
                          "
                        >
                          <el-input
                            v-model="scope.row[item.fieldName]"
                            placeholder="请输入内容"
                            size="mini"
                            clearable
                            :disabled="item.readonly"
                            @change="
                              handleTableChange(
                                scope.row,
                                item.fieldName,
                                scope.$index
                              )
                            "
                            @blur="
                              handleTableBlur(
                                scope.row,
                                item.fieldName,
                                scope.$index
                              )
                            "
                            @focus="
                              handleTableFocus(
                                scope.row,
                                item.fieldName,
                                scope.$index
                              )
                            "
                            @input="
                              (val) => {
                                handleTableInputChange(val, item, scope.$index);
                              }
                            "
                          />
                        </el-tooltip>
                      </div>
                      <div v-else-if="item.inputType === 'icon'">
                        <el-button
                          type="text"
                          icon="el-icon-tickets"
                          @click="toFullView(scope.row, scope.$index)"
                        />
                      </div>
                      <el-switch
                        v-else-if="item.inputType === 'switch'"
                        v-model="scope.row[item.fieldName]"
                        active-color="#13ce66"
                        inactive-color="#ff4949"
                        :disabled="item.readonly"
                        @change="
                          (val) => {
                            handleSwitchChange(val, scope.$index);
                          }
                        "
                      />
                      <el-date-picker
                        v-else-if="item.inputType === 'date'"
                        v-model="scope.row[item.fieldName]"
                        type="date"
                        placeholder="选择日期"
                        format="yyyy-MM-dd"
                        value-format="yyyy-MM-dd"
                        style="width: 100%"
                        size="mini"
                        :disabled="item.readonly"
                        @change="
                          handleTableChange(
                            scope.row,
                            item.fieldName,
                            scope.$index
                          )
                        "
                      />
                      <el-date-picker
                        v-else-if="item.inputType === 'datetime'"
                        v-model="scope.row[item.fieldName]"
                        type="datetime"
                        placeholder="选择日期"
                        format="yyyy-MM-dd HH:mm:ss"
                        value-format="yyyy-MM-dd HH:mm:ss"
                        style="width: 100%"
                        size="mini"
                        :disabled="item.readonly"
                        @change="
                          handleTableChange(
                            scope.row,
                            item.fieldName,
                            scope.$index
                          )
                        "
                      />
                      <el-checkbox
                        v-else-if="item.inputType === 'checkbox'"
                        v-model="scope.row[item.fieldName]"
                        size="mini"
                        :disabled="item.readonly"
                        @change="
                          handleTableChange(
                            scope.row,
                            item.fieldName,
                            scope.$index
                          )
                        "
                      />
                      <el-input
                        v-else-if="item.inputType === 'dialog'"
                        v-model="scope.row[item.fieldName]"
                        suffix-icon="el-icon-search"
                        :disabled="item.readonly"
                        size="mini"
                        clearable
                        @click.native="
                          item.readonly
                            ? cancelClick()
                            : handleCellClick(
                                scope.row,
                                item.fieldName,
                                scope.$index
                              )
                        "
                        @change="
                          handleTableChange(
                            scope.row,
                            item.fieldName,
                            scope.$index
                          )
                        "
                      />
                      <el-select
                        v-else-if="item.inputType === 'select'"
                        v-model="scope.row[item.fieldName]"
                        placeholder="请选择"
                        clearable
                        filterable
                        size="mini"
                        :disabled="item.readonly"
                        :loading="scope.row.loading"
                        @change="
                          handleTableChange(
                            scope.row,
                            item.fieldName,
                            scope.$index
                          )
                        "
                        @visible-change="
                          (val) =>
                            handleTableVisibleChange(val, index, scope.$index)
                        "
                      >
                        <el-option
                          v-for="opt in item.dataSource"
                          :key="opt.key"
                          :label="opt.label"
                          :value="opt.value"
                        />
                      </el-select>
                      <el-select
                        v-else-if="item.inputType === 'multi-select'"
                        v-model="scope.row[item.fieldName]"
                        multiple
                        style="width: 100%"
                        placeholder="请选择"
                        clearable
                        :disabled="item.readonly"
                        collapse-tags
                        :loading="scope.row.loading"
                        @change="
                          handleTableChange(
                            scope.row,
                            item.fieldName,
                            scope.$index
                          )
                        "
                        @visible-change="
                          (val) =>
                            handleTableVisibleChange(val, index, scope.$index)
                        "
                      >
                        <el-option
                          v-for="option in item.dataSource"
                          :key="option.key"
                          :value="option.value"
                          :label="option.label"
                        />
                      </el-select>
                      <div v-else-if="item.inputType === 'text'">
                        <!-- <el-tooltip
                          class="item"
                          effect="dark"
                          :content="String(scope.row[item.fieldName])"
                          placement="top"
                          :disabled="String(scope.row[item.fieldName]).length < 15"
                        > -->
                        <span :style="fontSizeStyle">
                          {{
                            scope.row[item.fieldName]
                              | filterState(item.fieldName)
                          }}
                        </span>
                        <!-- </el-tooltip> -->
                      </div>

                      <template v-else-if="item.inputType === 'operate'">
                        <template v-if="!statusShowBtn">
                          <el-button-group>
                            <el-button
                              v-for="(item2, index2) in item.buttonData"
                              :key="index2"
                              style="margin: 0 5px"
                              :type="item2.type"
                              :icon="item2.icon"
                              size="mini"
                              @click="
                                () =>
                                  handleTableClick(
                                    scope.row,
                                    item2.handleType,
                                    scope.$index
                                  )
                              "
                              >{{ item2.text }}</el-button
                            >
                          </el-button-group>
                        </template>
                        <!-- 开启根据状态显示对应按钮 -->
                        <template v-if="statusShowBtn">
                          <template v-for="(item2, index2) in item.buttonData">
                            <!-- !item2.btnPermission 兼容其他页面按钮没有btnPermission字段 -->
                            <el-button
                              v-if="
                                item2.status.includes(scope.row.state) &&
                                (!item2.btnPermission ||
                                  item2.btnPermission.includes(
                                    scope.row.btnPermission
                                  ))
                              "
                              :key="index2"
                              style="margin: 2px"
                              :type="
                                (!item2.isSubmitOrDel ||
                                  item2.isSubmitOrDel.includes(
                                    scope.row.state
                                  )) &&
                                item2.handleType == 'invalid' &&
                                item2.type
                                  ? 'info'
                                  : item2.type
                              "
                              :icon="item2.icon"
                              size="mini"
                              :disabled="
                                (item2.status.includes(scope.row.state) &&
                                  scope.row.state == 'FINISHED' &&
                                  item2.handleType == 'finish') ||
                                (item2.handleType == 'bind' &&
                                  scope.row.outStorageStyle != '生产领料' &&
                                  scope.row.outStorageStyle)
                              "
                              @click="
                                () =>
                                  handleTableClick(
                                    scope.row,
                                    item2.handleType,
                                    scope.$index
                                  )
                              "
                              >{{ item2.text }}</el-button
                            >
                          </template>
                        </template>
                      </template>
                    </el-form-item>
                  </template>
                </u-table-column>
              </template>
            </u-table>
          </div>
        </el-row>
        <el-pagination
          v-show="!hidePage"
          :current-page="pager.current"
          :page-sizes="pageSizes"
          :page-size="pager.size"
          layout="total, sizes, prev, pager, next"
          :total="tableData.totalElements"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </el-form>
    </div>
  </div>
</template>

<script>
import { numberToUpper } from "@/utils/configuration.js";
import PinyinMatch from "pinyin-match";
import bus from "@/utils/bus";
import request from "@/utils/request";
import { updateDoc } from "@/api/login";
let AdvancedForm_that_ = "";
export default {
  name: "App",
  filters: {
    filterMoney(val) {
      if (val) {
        return numberToUpper(val);
      }
    },
    filterState(val, val2) {
      if (val && val2 == "state") {
        let state = "";
        switch (val) {
          case "SAVED":
            state = "保存";
            break;
          case "SUBMITTED":
            state = "提交";
            break;
          case "REVIEWED":
            state = "审核";
            break;
          case "FINISHED":
            state = "完成";
            break;
          case "DELETED":
            state = "作废";
            break;
          case "OVER":
            state = "终止";
            break;
          case "APPROVED":
            state = "审批";
            break;
        }
        return state;
      } else if (val2) {
        let num = -1;
        switch (val2) {
          case "number":
            num = AdvancedForm_that_.numberDecimal;
            break;
          case "price":
            num = AdvancedForm_that_.priceDecimal;
            break;
          case "amount":
            num = AdvancedForm_that_.amountDecimal;
            break;
        }
        if (num > -1) {
          if (Number(val).toString() == "NaN") {
            return val; // 非数字
          } else {
            return Number(val).toFixed(num);
          }
        }
        return val;
      } else {
        return val;
      }
    },
  },
  updated() {
    if (
      this.configuration.length > 0 &&
      this.configuration[0].layoutType == "table"
    ) {
      this.$nextTick(() => {
        this.$refs["report-table"].doLayout();
      });
    }
  },
  components: {},
  props: {
    minHeight: {
      type: Number,
      default: 0,
    },
    tableHeight: {
      type: Number,
      default: window.innerHeight - 160,
    },
    // 根据状态展示按钮
    statusShowBtn: {
      type: Boolean,
      default: false,
    },
    //表格尾部展示合计行
    summary: {
      type: Boolean,
      default: false,
    },
    // 分页数据
    pager: {
      type: Object,
      default: () => {
        return { current: 1, size: 10 };
      },
    },
    // 显示、隐藏分页
    hidePage: {
      type: Boolean,
      default: false,
    },
    // 显示表格序号
    showIndex: {
      type: Boolean,
      default: false,
    },
    configuration: {
      type: Array,
      default: () => [],
    },
    configurationArr: {
      type: Array,
      default: () => [],
    },
    size: String,
    tableData: {
      type: Object,
      default: () => {
        return {
          content: [],
          totalElements: 0,
        };
      },
    },
    deliveryButtonData: {
      type: Array,
      default: () => [],
    },
    deliveryButtonShow: {
      type: Boolean,
      default: true,
    },
    formName: {
      type: String,
      default: "formName",
    },
    loading: {
      type: Boolean,
      default: false,
    },
    funType: {
      type: String,
      default: "bill",
    },
    pageSizes: {
      type: Array,
      default: () => [10, 20, 50, 200, 500, 1000, 5000],
    },
    rowKey: {
      type: String,
      default: "id",
    },
    rowHeight: {
      type: Number,
      default: 32,
    },
  },
  data() {
    return {
      scroll: "",
      title: "任务单",
      isEdit: false,
      layout_type: "",
      layerId: "",
      numberDecimal: localStorage.getItem("numberDecimal"),
      priceDecimal: localStorage.getItem("priceDecimal"),
      amountDecimal: localStorage.getItem("amountDecimal"),
      buttonData:
        this.deliveryButtonData.length > 0
          ? this.deliveryButtonData
          : [
              {
                type: "success",
                icon: "el-icon-search",
                text: "搜索",
              },
              {
                type: "warning",
                icon: "el-icon-refresh-right",
                text: "重置",
              },
              {
                type: "primary",
                icon: "el-icon-edit",
                text: "编辑列",
              },
            ],
    };
  },
  computed: {
    fontSizeStyle: function () {
      let size1 = this.size;
      if (!size1) {
        size1 = "mini";
      }
      if (size1 === "mini") {
        return {
          fontSize: "12px",
        };
      } else if (size1 == "small") {
        return {
          fontSize: "13px",
        };
      } else if (val2) {
        let num = -1;
        switch (val2) {
          case "number":
            num = AdvancedForm_that_.numberDecimal;
            break;
          case "price":
            num = AdvancedForm_that_.priceDecimal;
            break;
          case "amount":
            num = AdvancedForm_that_.amountDecimal;
            break;
        }
        if (num > -1) {
          if (Number(val).toString() == "NaN") {
            return val; // 非数字
          } else {
            return Number(val).toFixed(num);
          }
        }
        return val;
      } else {
        return {
          fontSize: "15px",
        };
      }
    },
  },
  beforeCreate() {
    AdvancedForm_that_ = this;
  },
  mounted() {
    bus.$on("refresh", this.layoutRefresh);
  },
  destroyed() {
    // 关闭bus事件监听，防止事件多次注册，回调异常
    bus.$off("refresh");
  },
  methods: {
    /**
     * 编辑列更新
     */
    layoutRefresh() {
      this.$emit("layout_refresh");
    },
    /**
     * 表单校验 未通过字段
     * @returns string/boolean
     */
    validateFormDataFile() {
      let verifyFailedFields = null;
      this.$refs[this.formName].validate((valid, object) => {
        if (!valid) {
          verifyFailedFields = object;
        }
      });
      if (verifyFailedFields) {
        return validateTable(verifyFailedFields, this.configuration);
      }
      return false;
    },
    getRowKey(row) {
      return row[this.rowKey];
    },
    //合计
    getSummaries(param) {
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = "合计";
          return;
        }
        if (
          column.label &&
          (column.label.includes("数") || column.label.includes("金额"))
        ) {
          const values = data.map((item) => Number(item[column.property]));
          if (!values.every((value) => isNaN(value))) {
            sums[index] = values.reduce((prev, curr) => {
              const value = Number(curr);
              let xs = 999;
              if (column.label.includes("数")) {
                xs = this.numberDecimal;
              } else {
                xs = this.amountDecimal;
              }
              if (!isNaN(value)) {
                return Number(prev + curr).toFixed(xs);
              } else {
                return Number(prev).toFixed(xs);
              }
            }, 0);
          }
        }
      });
      return [sums];
    },
    /**
     * 表单验证
     */
    validateFormData() {
      let isValid = false;
      this.$refs[this.formName].validate((valid) => {
        if (valid) {
          isValid = true;
        } else {
          isValid = false;
        }
      });
      return isValid;
    },
    /**
     * table数据更新
     */
    queryTableData() {
      this.$emit("queryTableData", this.pager);
    },
    handleCheckBoxChange(flag) {
      this.$emit("handleCheckBoxChange", flag);
    },
    handleSizeChange(val) {
      this.pager.size = val;
      this.queryTableData();
    },
    handleCurrentChange(val) {
      this.pager.current = val;
      this.queryTableData();
      this.$emit("update:pager", { current: val });
    },
    handleTableVisibleChange(val, index, rowIndex) {
      this.$emit("tableVisibleChange", val, index, rowIndex);
    },
    handleSwitchChange(val, index) {
      this.$emit("switchChange", val, index);
    },
    handleLabelClick(item) {
      // console.log("labelClick", item)
      this.$emit("labelClick", item);
    },
    handleTableInputChange(val, item, index) {
      this.$nextTick(() => {
        let num = -1;
        if (item.fieldName.toLowerCase().indexOf("number") != -1) {
          num = this.numberDecimal;
        }
        if (item.fieldName.toLowerCase().indexOf("price") != -1) {
          num = this.priceDecimal;
        }
        if (item.fieldName.toLowerCase().indexOf("amount") != -1) {
          num = this.amountDecimal;
        }
        if (item.fieldName.toLowerCase().indexOf("freight") != -1) {
          num = this.amountDecimal;
        }
        if (num > -1) {
          val = val.replace("。", ".");
          val = val.replace(/[^\d.]/g, ""); // 先把非数字的都替换掉(空)，除了数字和.
          val = val.replace(/^\./g, ""); // 必须保证第一个为数字而不是.
          val = val.replace(/\.{3,}/g, ""); // 保证只有出现一个.而没有多个.
          val = val
            .replace(".", "$#$") // 保证.只出现一次，而不能出现两次以上
            .replace(/\./g, "")
            .replace("$#$", ".");
          if (parseFloat(val).toString() == "NaN") {
            this.tableData.content[index][item.fieldName] = "";
            return false; // 非数字
          } else {
            if (val.indexOf(".") > -1) {
              if (val.substr(val.indexOf(".") + 1).length > Number(num)) {
                //val = val.substr(0, val.indexOf(".") + 1 + Number(num));
                val = Number(val).toFixed(num);
              }
            }
          }
          this.tableData.content[index][item.fieldName] = val;
        }
      });
    },
    /**
     * table操作按钮
     */
    handleTableClick(val, val2, index) {
      this.$emit("tableBtnClick", val, val2, index);
    },
    /**
     * selectionChange
     */
    selectionChange(val) {
      this.$emit("selection_change", val);
    },
    /* 判断当前表格勾选的是选中的还是取消选中的 */

    onTableSelect(rows, row) {
      // console.log("onTableSelect")
      this.$emit("select", rows, row);
    },
    onAllTableSelect(rows) {
      this.$emit("select_all", rows);
    },
    /**
     * handleTableChange
     */
    handleTableChange(row, fieldName, index) {
      const val = row[fieldName];
      this.$emit("cell_change", val, this.tableData, fieldName);
      this.$emit("row_change", row, fieldName, index, this.tableData);
    },
    /**
     * handleTableBlur
     */
    handleTableBlur(row, fieldName, index) {
      const val = row[fieldName];
      this.$emit("row_blur", row, fieldName, index, this.tableData);
    },
    handleTableFocus(row, fieldName, index) {
      this.$emit("row_focus", row, fieldName, index, this.tableData);
    },
    /**
     * handleHeaderDragend
     */
    handleHeaderDragend(newWidth, oldWidth, column, event) {
      const docId = this.$store.getters.docId;
      // 防止编辑列拖拽后，滚动条自动跳到最前面
      const configuration = JSON.parse(JSON.stringify(this.configuration));
      // console.log("handleHeaderDragend", configuration);
      for (let j = configuration.length - 1; j >= 0; j--) {
        if (configuration[j].id == undefined || configuration[j].id == null) {
          configuration.splice(j, 1);
        }
      }
      const layoutId = configuration[0].layoutId;
      const COPY_LAYOUT_DATA = JSON.parse(sessionStorage.getItem("LAYOUT_DATA"));

      if (
        docId.docId &&
        (docId.layoutDown == this.configuration[0].layoutId ||
          docId.layoutMiddle == this.configuration[0].layoutId) &&
        !docId.isAdd
      ) {
        // 专门为保养计划 保养任务布局服务
        configuration.forEach((item) => {
          if (item.fieldName == column.property) {
            item.width = newWidth;
          }
          item.docId = docId.docId;
        });
        const layoutData = COPY_LAYOUT_DATA.filter(
          (item) => item.id === layoutId
        )[0];
        configuration.forEach((item) => {
          if (item.fieldName == column.property) {
            item.width = newWidth;
          }
          item.docId = null;
          for (let i = 0; i < layoutData.layoutDetailsDtos.length; i++) {
            const res = layoutData.layoutDetailsDtos[i];
            if (res.id == item.id) {
              item.dataSource = res.dataSource;
            }
          }
        });
        layoutData.layoutDetailsDtos = configuration;
        layoutData.layoutDetailsDtos.forEach((res) => {
          if (res.required === true) {
            if (
              res.inputType === "select" ||
              res.inputType === "date" ||
              res.inputType === "datetime" ||
              res.inputType === "dialog"
            ) {
              res.validateRules = [
                { required: true, message: "必填项", trigger: "change" },
              ];
            }
            if (res.inputType === "input" || res.inputType === "textarea") {
              res.validateRules = [
                { required: true, message: "必填项", trigger: "blur" },
              ];
            }
            if (res.inputType === "number") {
              res.validateRules = [
                {
                  type: "string",
                  required: true,
                  message: "必填项",
                  trigger: "blur",
                },
                { pattern: "^d+(.d+)?$", message: "数值格式不正确" },
              ];
            }
          }
          if (res.required === false) {
            res.validateRules = [];
            if (res.inputType === "number") {
              res.validateRules = [
                { pattern: "^d+(.d+)?$", message: "数值格式不正确" },
              ];
            }
          }
          if (!res.dataSource || res.dataSource.length === 0) {
            res.dataSource = "";
          }
        });
        updateDoc(layoutData).then((res) => {
          if (res.success) {
            bus.$emit("docIdRefresh");
          }
        });
      } else {
        const layoutData = COPY_LAYOUT_DATA.filter(
          (item) => item.id === layoutId
        )[0];
        configuration.forEach((item) => {
          if (item.fieldName == column.property) {
            item.width = newWidth;
          }
          item.docId = null;
          for (let i = 0; i < layoutData.layoutDetailsDtos.length; i++) {
            const res = layoutData.layoutDetailsDtos[i];
            if (res.id == item.id) {
              item.dataSource = res.dataSource;
            }
          }
        });

        layoutData.layoutDetailsDtos = configuration;
        layoutData.layoutDetailsDtos.forEach((res) => {
          if (res.required === true) {
            if (
              res.inputType === "select" ||
              res.inputType === "date" ||
              res.inputType === "datetime" ||
              res.inputType === "dialog"
            ) {
              res.validateRules = [
                { required: true, message: "必填项", trigger: "change" },
              ];
            }
            if (res.inputType === "input" || res.inputType === "textarea") {
              res.validateRules = [
                { required: true, message: "必填项", trigger: "blur" },
              ];
            }
            if (res.inputType === "number") {
              res.validateRules = [
                {
                  type: "string",
                  required: true,
                  message: "必填项",
                  trigger: "blur",
                },
                { pattern: "^d+(.d+)?$", message: "数值格式不正确" },
              ];
            }
          }
          if (res.required === false) {
            res.validateRules = [];
            if (res.inputType === "number") {
              res.validateRules = [
                { pattern: "^d+(.d+)?$", message: "数值格式不正确" },
              ];
            }
          }
          if (!res.dataSource || res.dataSource.length === 0) {
            res.dataSource = "";
          }
        });
        request({
          url: "acl/layout",
          method: "put",
          data: JSON.stringify(layoutData),
        })
          .then((res) => {
            if (res.success) {
              sessionStorage.removeItem("LAYOUT_DATA");
              // 此处设置缓存是带有 操作栏
              sessionStorage.setItem(
                "LAYOUT_DATA",
                JSON.stringify(COPY_LAYOUT_DATA)
              );

              // 重新获取缓存，将操作栏去除重新设置
              const LAYOUT_DATA = JSON.parse(
                sessionStorage.getItem("LAYOUT_DATA")
              );
              LAYOUT_DATA.forEach((item) => {
                const index = item.layoutDetailsDtos.findIndex(
                  (item) => item.label === "操作"
                );
                if (index > 0) {
                  item.layoutDetailsDtos.splice(index, 1);
                }
              });
              sessionStorage.setItem("LAYOUT_DATA", JSON.stringify(LAYOUT_DATA));
              // 更新vuex layout数据
              this.$store.commit("SET_LAYOUT_DATA", LAYOUT_DATA);
            }
          })
          .catch((err) => {
            this.$message.error("发生未知错误或服务器未连接，请稍后重试");
            this.$layer.close(this.layerid);
          });
      }
    },
    /**
     *取消dialog点击事件
     */
    cancelClick() {
      return false;
    },
    /**
     * 表头 select 自定义过滤
     */
    filter(v, index) {
      if (v === null || v === "") {
        this.configuration[index].dataSource =
          this.configuration[index].dataSourceCopy;
        return;
      }
      const options = this.configuration[index].dataSource;
      if (Array.isArray(options)) {
        const copy = JSON.parse(
          JSON.stringify(this.configuration[index].dataSourceCopy)
        );
        this.configuration[index].dataSource = copy.filter((item) => {
          // 如果直接包含输入值直接返回true
          if (item.label) {
            if (item.label.toUpperCase().indexOf(v.toUpperCase()) != -1) {
              return true;
            }
            // 输入值拼音d
            return PinyinMatch.match(item.label, v);
          }
        });
      }
    },
    /**
     * 表头select下拉框隐藏时恢复数据
     */
    handleVisibleChange(v, index) {
      if (!v && Array.isArray(this.configuration[index].dataSource)) {
        setTimeout(() => {
          this.configuration[index].dataSource =
            this.configuration[index].dataSourceCopy;
        }, 500);
      }
    },
    handleCellClick(row, fieldName, index) {
      this.$emit("cell_click", row, fieldName, index);
    },
    // 符合条件的横行数据设置颜色
    tableRowClassName({ row, rowIndex }) {
      // console.log("hilight", row.hilight)
      if (row.hilight == 1) {
        // console.log(row.hilight)
        return "danger-row";
      } else if (row.hilight == 2) {
        return "warning-row";
      } else if (row.hilight == 3) {
        return "success-row";
      } else {
        return "";
      }
    },
  },
};
</script>

<style scoped>
/* .my_table >>> .el-table__row>td{
  border: none;
} */
/* 
#app {
  font-family: "Avenir", Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
}

.el-input__suffix {
  cursor: pointer;
}

::v-deep .el-table th.gutter {
  display: table-cell !important;
}

.advanced-form ::v-deep .el-select .el-input.is-disabled .el-input__inner {
  height: 28px !important;
}

.advanced-form ::v-deep .el-input--mini .el-input__inner {
  height: 28px !important;
}

.corp-btns {
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
} */

::v-deep .el-input.is-disabled .el-input__inner {
  background-color: #fff;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}

::v-deep .el-textarea.is-disabled .el-textarea__inner {
  background-color: #fff;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}

::v-deep .el-row {
  display: flex;
  flex-wrap: wrap;
}

::v-deep .el-form {
  background-color: #e2e0e1;
  border-radius: 5px;
  padding-top: 10px;
}

.form-ele {
  background-color: #fff;
}

::v-deep body {
  font-family: Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB,
    Microsoft YaHei, Arial, sans-serif;
}

::v-deep .table-th .el-table thead th {
  height: 29px !important;
  padding: 0 !important;
  background-color: #999da5 !important;
  color: #fff !important;
}

.reditem ::v-deep .el-form-item__label {
  color: #f56c6c;
}

/* 表格水平滚动条 */
::v-deep .el-table__body-wrapper::-webkit-scrollbar {
  height: 10px !important;
}
</style>

<style>
.el-table .danger-row {
  color: #f56c6c !important;
}

.el-table .warning-row {
  color: #e6a23c !important;
}

.el-table .success-row {
  color: #67c23a !important;
}

.tableForm .el-form-item {
  margin-bottom: 0px !important;
}

/* .tableForm {
  background: #fff !important;
} */
</style>
