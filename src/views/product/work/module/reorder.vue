<template>
  <div class="reorderDiaLog">
    <el-dialog
      :close-on-click-modal="false"
      :before-close="beforeClose"
      :visible="dialogVisible"
      :modal-append-to-body="false"
      width="70%"
    >
      <div class="die_con">
        <div class="search_header">
          <el-select
            v-model="query.customerId"
            size="mini"
            clearable
            filterable
            placeholder="请选择客户"
            style="width: 150px"
            class="filter-item"
            @visible-change="queryCus($event)"
            @change="queryListData(query)"
          >
            <el-option
              v-for="item in customers"
              :key="item.key"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <el-select
            v-model="query.modelId"
            clearable
            size="mini"
            style="width: 120px"
            placeholder="成品类别"
            class="filter-item"
            @change="queryListData"
            @visible-change="queryModel"
          >
            <el-option
              v-for="item in modelTypes"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
          <el-select
            v-model="dateType"
            size="mini"
            class="filter-item"
            placeholder="请选择日期类型"
            style="width: 120px"
          >
            <el-option
              v-for="item in dateOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <date-range-picker
            v-model="date"
            class="date-item"
            size="mini"
            style="width: 240px"
          />
          <el-select
            v-model="query.states"
            clearable
            multiple
            size="mini"
            placeholder="状态"
            class="filter-item"
            style="width: 120px"
            @change="queryListData(query)"
            @visible-change="queryStates"
          >
            <el-option
              v-for="item in status"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <el-select
            v-model="childStates"
            clearable
            multiple
            size="mini"
            placeholder="子工单状态"
            class="filter-item"
            style="width: 120px"
            @change="queryListData(query)"
            @visible-change="queryStates"
          >
            <el-option
              v-for="item in status"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <el-input
            v-model="query.blurry"
            clearable
            size="mini"
            placeholder="请输入搜索内容"
            style="width: 160px"
            class="filter-item"
            @change="queryListData(query)"
            @keyup.enter.native="queryListData(query)"
          />
          <el-button
            size="mini"
            icon="el-icon-search"
            type="success"
            class="filter-item"
            style=""
            @click="queryListData(query)"
            >搜索</el-button
          >
          <el-button
            size="mini"
            icon="el-icon-edit"
            type="primary"
            class="filter-item"
            style="margin-left: 0"
            @click="columnConfig"
            >编辑列</el-button
          >
        </div>
        <div class="cus_table">
          <el-table
            border
            highlight-current-row
            :data="dataList"
            style="width: 100%"
            height="445px"
            @current-change="handleCurrentChange"
            @expand-change="exChange"
            :row-key="getRowKeys"
            :expand-row-keys="expands"
          >
            <template v-for="(item, index) in tableLayout">
              <el-table-column
                v-if="item.visible && item.fieldName == 'sonWork'"
                type="expand"
                :key="index"
              >
                <template slot-scope="props">
                  <el-table
                    border
                    highlight-current-row
                    v-if="workSplitDesc !== '未拆'"
                    row-key="id"
                    :data="expandData"
                    style="width: 100%"
                    @current-change="handleCurrentChange"
                  >
                    <template v-for="(el, elIndex) in tableLayout2">
                      <el-table-column
                        v-if="el.visible"
                        :key="elIndex"
                        :label="el.label"
                        :prop="el.fieldName"
                        :show-overflow-tooltip="true"
                        :width="el.width"
                        :sortable="el.sortable"
                        align="center"
                      />
                    </template>
                    <el-table-column />
                    <el-table-column
                      label="客户名称"
                      align="center"
                      prop="customerName"
                    >
                    </el-table-column>
                    <el-table-column label="工单号" align="center" prop="code">
                    </el-table-column>
                    <el-table-column
                      label="成品类型"
                      align="center"
                      prop="modelName"
                    ></el-table-column>
                    <el-table-column prop="prodName" label="成品名称" />
                    <el-table-column label="成品尺寸">
                      <template slot-scope="scope">
                        <span
                          >{{ scope.row.prodLength }}*{{
                            scope.row.prodWidth
                          }}</span
                        >
                      </template>
                    </el-table-column>
                    <el-table-column prop="prodNumber" label="生产数量" />
                    <el-table-column prop="batchNo" label="批次号" />
                    <el-table-column
                      prop="writeTime"
                      :show-overflow-tooltip="true"
                      label="开单时间"
                    />
                    <el-table-column prop="stateDesc" label="状态" />
                    <el-table-column prop="finishRemark" label="完成备注" />
                  </el-table>
                </template>
              </el-table-column>
              <el-table-column
                v-else-if="item.visible"
                :key="index"
                :label="item.label"
                :prop="item.fieldName"
                :show-overflow-tooltip="true"
                :width="item.width"
                :sortable="item.sortable"
                align="center"
              >
                <template slot-scope="scope">
                  <span>{{ scope.row[scope.column.property] }}</span>
                </template>
              </el-table-column>
            </template>
            <!-- <template v-for="(item, index) in tableLayout">
            <el-table-column
              v-if="item.visible"
              :label="item.label"
              :prop="item.fieldName"
              :key="index"
              type="expand"
              :width="item.width"
              :sortable="item.sortable"
              show-overflow-tooltip
            >
              <template slot-scope="props">
                <el-table
                  border
                  highlight-current-row
                  v-if="workSplitDesc !== '未拆'"
                  row-key="id"
                  :data="expandData"
                  style="width: 100%"
                  @current-change="handleCurrentChange"
                >
                  <el-table-column />
                  <el-table-column
                    label="客户名称"
                    align="center"
                    prop="customerName"
                  >
                  </el-table-column>
                  <el-table-column label="工单号" align="center" prop="code">
                  </el-table-column>
                  <el-table-column
                    label="成品类型"
                    align="center"
                    prop="modelName"
                  ></el-table-column>
                  <el-table-column prop="prodName" label="成品名称" />
                  <el-table-column label="成品尺寸">
                    <template slot-scope="scope">
                      <span
                        >{{ scope.row.prodLength }}*{{
                          scope.row.prodWidth
                        }}</span
                      >
                    </template>
                  </el-table-column>
                  <el-table-column prop="prodNumber" label="生产数量" />
                  <el-table-column prop="batchNo" label="批次号" />
                  <el-table-column
                    prop="writeTime"
                    :show-overflow-tooltip="true"
                    label="开单时间"
                  />
                  <el-table-column prop="stateDesc" label="状态" />
                  <el-table-column prop="finishRemark" label="完成备注" />
                </el-table>
              </template>
            </el-table-column>

            <el-table-column
              v-else
              :label="item.label"
              :prop="item.fieldName"
              :key="index"
              type="expand"
              :width="item.width"
              :sortable="item.sortable"
              show-overflow-tooltip
            >
              <template slot-scope="scope">
                <span v-if="item.fieldName === 'prodSize'"
                  >{{ scope.row.prodLength }}*{{ scope.row.prodWidth }}</span
                >
                <span v-else>{{ scope.row[scope.column.property] }}</span>
              </template>
            </el-table-column>
          </template> -->
          </el-table>
          <el-pagination
            small
            layout="prev, pager, next"
            :total="total"
            :page-size.sync="query.size"
            :current-page.sync="query.current"
            @current-change="pageChange"
          />
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitSelect">确 定</el-button>
      </span>

      <el-dialog
        title="备注"
        append-to-body
        :close-on-click-modal="false"
        :visible.sync="remarkCaseVisible"
        :before-close="remarkClose"
        width="420px"
      >
        <el-form>
          <el-form-item>
            <el-input
              type="textarea"
              :autosize="{ minRows: 2 }"
              v-model="this.selectedRow.finishRemark"
              disabled
            />
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="remarkClose">取消</el-button>
        </span>
      </el-dialog>
    </el-dialog>
  </div>
</template>

<script>
import ColumnEditor from "@/components/ColumnEditor";
import { queryAll } from "@/api/base/workModel";
import DateRangePicker from "@/components/DateRangePicker";
import { initData } from "@/api/data";
import { EnumToArray } from "@/utils/common-function";
import EnumInterface from "@/api/enum";
import { reorder } from "@/api/production/workSheet";
import crudWork from "@/api/production/work";
import { findConfig, getSelectData } from "@/utils/configuration.js";
import ColumnConfig from "@/components/ColumnConfig";
import { defaultWindowSize, iframeLocation } from "@/utils/index.js";
import bus from "@/utils/bus";
export default {
  name: "Reorder",
  components: {
    DateRangePicker,
    ColumnEditor,
  },
  props: {
    newForm: {
      required: true,
      type: Object,
    },
  },
  data() {
    return {
      expandData: [],
      workSplitDesc: "",
      expands: [], //只展开一行放入当前行id
      getRowKeys(row) {
        //设置row-key只展示一行
        return row.id;
      },
      modelTypes: [],
      childStates: [],
      date: "",
      // 日期类型标识--0:创建 1：近期
      dateType: 0,
      dateOptions: [
        { value: 0, label: "创建日期" },
        { value: 1, label: "开单日期" },
        { value: 2, label: "提交日期" },
      ],
      status: [
        {
          value: "SAVED",
          label: "保存",
        },
        {
          value: "REVIEWED",
          label: "审核",
        },
        {
          value: "SUBMITTED",
          label: "提交",
        },
        {
          value: "FINISHED",
          label: "完成",
        },
        {
          value: "DELETED",
          label: "作废",
        },
      ],
      dialogVisible: false,
      query: {
        current: 1,
        size: 10,
        customerId: "",
        blurry: "",
      },
      dataList: [],
      selectedRow: {},
      total: null,
      customers: [],
      // 展示备注
      remarkCaseVisible: false,
      tableColumn: [],
      configurationArr: [],
      tableLayout: [],
      tableLayout2: [],
    };
  },
  watch: {
    // 监听日期选择
    date(val) {
      this.dateType === 0
        ? this.$set(this.query, "gmtCreate", val)
        : this.dateType === 1
        ? this.$set(this.query, "workCreateTime", val)
        : this.$set(this.query, "deliveryTime", val);
    },

    // 监听日期类型
    dateType(val) {
      // 如果以选择日期，改变日期类型
      if (this.date !== "" && this.date !== "null") {
        // 清除query对象中已存在的字段
        this.query.gmtCreate
          ? this.$delete(this.query, "gmtCreate")
          : this.query.workCreateTime
          ? this.$delete(this.query, "workCreateTime")
          : this.$delete(this.query, "deliveryTime");
        // 重新添加新的属性
        val === 0
          ? this.$set(this.query, "gmtCreate", this.date)
          : val === 1
          ? this.$set(this.query, "workCreateTime", this.date)
          : this.$set(this.query, "deliveryTime", this.date);
      }
    },

    "query.customerId": {
      handler() {
        if (this.query.customerId === "" || this.query.customerId === null) {
          this.$delete(this.query, "customerId");
        }
      },
    },

    "query.modelId": {
      handler() {
        if (this.query.modelId === "" || this.query.modelId === null) {
          this.$delete(this.query, "modelId");
        }
      },
    },

    "query.states": {
      handler(newval) {
        if (this.query.states === "" || this.query.states === null) {
          this.$delete(this.query, "states");
        }
      },
    },
    newForm: {
      handler(newval) {
        if (newval && newval.state) {
          this.$set(this.query, "states", [newval.state]);
          this.$set(this.query, "blurry", newval.prodName);
        } else {
          delete this.query.states;
        }
      },
      deep: true,
    },
  },
  mounted() {
    this.getTableLayout();
    bus.$on("refresh", this.getTableLayout);
  },
  methods: {
    async getTableLayout() {
      const tableDataConfig = findConfig("1216");
      console.log(tableDataConfig, "tableDataConfig");
      const tableDataConfig2 = findConfig("1217");
      // 构造编辑列数组
      this.configurationArr = [tableDataConfig, tableDataConfig2];
      const tableLayout = JSON.parse(JSON.stringify(tableDataConfig));
      const tableLayout2 = JSON.parse(JSON.stringify(tableDataConfig2));

      this.tableLayout = tableLayout.layoutDetailsDtos;
      this.tableLayout2 = tableLayout2.layoutDetailsDtos;
    },
    async exChange(row, expandedRows) {
      console.log(row);
      this.expandData = [];
      if (expandedRows.length) {
        this.expands = [];
        if (row) {
          this.expands.push(row.id);
        }
      } else {
        this.expands = [];
      }
      this.getSplitChildren({ workId: row.id, childStates: this.childStates });
      this.workSplitDesc = row.workSplitDesc;
      console.log(row, expandedRows, res);
    },
    async getSplitChildren(data) {
      if (!data.workId) return;
      const res = await crudWork.splitChildren(data);
      this.expandData = res.data.content;
    },
    submitSelect() {
      const arr = Object.keys(this.selectedRow);
      if (arr.length === 0) {
        this.$message.warning("请选择一条数据！");
        return;
      }
      if (
        (this.selectedRow.state === "FINISHED" ||
          this.selectedRow.state === "SUBMITTED") &&
        this.selectedRow.finishRemark
      ) {
        this.remarkCaseVisible = true;
      }
      // this.newForm.prodId = this.newForm.modelId;
      this.newForm.state = "SAVED";
      this.newForm.produceState = "NO";
      reorder(this.selectedRow.id, this.newForm).then((res) => {
        if (res.success) {
          const rst = res.data.content;
          rst.parts.forEach((ele, index) => {
            this.$set(ele, "id", index.toString());
          });
          rst.materials.forEach((ele, index) => {
            let list = rst.parts.filter(i => i.name == ele.partName);
            this.$set(ele, 'partId', list[0].id);
          });
          this.dialogVisible = false;
          // 返回表单信息
          this.$parent.getReOrderForm(rst, this.selectedRow.id);
        }
      });
    },

    openDialog(customerId, prodName) {
      this.$set(this.query, "customerId", customerId);
      this.$set(this.query, "blurry", prodName);
      this.dialogVisible = true;
      this.getCustomer();
      this.queryListData(this.query);
    },

    // 状态数据
    queryStates() {
      EnumInterface.queryWorkStates().then((res) => {
        if (res.success) {
          this.status = EnumToArray(res.data);
        }
      });
    },

    beforeClose() {
      this.dialogVisible = false;
    },
    remarkClose() {
      this.remarkCaseVisible = false;
    },

    queryModel() {
      queryAll().then((res) => {
        if (res.success) {
          this.modelTypes = res.data.content;
        }
      });
    },

    // 打开客户选择下拉框事件
    queryCus(e) {
      if (e) {
        this.getCustomer();
      }
    },

    // 请求客户数据
    getCustomer() {
      // const params = {
      //   current: 0,
      //   size: 9999,
      //   sort: ["id,desc"],
      // };
      // const cusUrl = "/base/customer";
      const cusUrl = "/acl/combo/customerAll";
      initData(cusUrl).then((res) => {
        if (res.success) {
          this.customers = JSON.parse(JSON.stringify(res.data.content));
        }
      });
    },

    // 请求工单数据
    queryListData(query) {
      if (query.blurry === null || query.blurry === "") {
        query.blurry = undefined;
      }
      this.customerId ? (query.customerId = this.customerId) : "";
      const params = { ...query };
      const url = "/mes/work/history";
      initData(url, params).then((res) => {
        if (res.success) {
          this.dataList = res.data.content;
          this.total = res.data.totalElements;
        }
      });
    },

    handleCurrentChange(val) {
      console.log(val);
      if (val !== null) {
        this.selectedRow = { ...val };
      }
    },

    pageChange(val) {
      this.query.current = val;
      this.queryListData(this.query);
    },
    columnConfig() {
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
        maxmin: true,
        minBtnOnly: true,
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.cus_table {
  margin-top: 10px;
}
.reorderDiaLog {
  ::v-deep.v-modal {
    z-index: 20 !important;
  }
  ::v-deep.el-dialog__wrapper {
    z-index: 21 !important;
  }
}

</style>
