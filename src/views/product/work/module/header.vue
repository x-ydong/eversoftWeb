<template>
  <div v-if="crud.props.searchToggle">
    <el-select
      v-model="query.businessType"
      clearable
      size="small"
      placeholder="工单类型"
      style="width: 150px"
      class="filter-item"
      @change="crud.toQuery"
      @visible-change="typeChange"
    >
      <el-option
        v-for="item in businessType"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-popover
      ref="popover"
      placement="bottom"
      width="500"
      trigger="click"
      @show="getCustomer(cusQuery)"
    >
      <div class="cus_box">
        <div class="search_header">
          <el-select
            v-model="cusQuery.customerTypeId"
            size="mini"
            class="filter-item"
            style="width: 180px"
            clearable
            placeholder="客户类型"
            @visible-change="cusTypeChange"
          >
            <el-option
              v-for="item in cusTypes"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
          <el-input
            v-model="cusQuery.blurry"
            clearable
            size="mini"
            placeholder="客户名称"
            style="width: 200px"
            @keyup.enter.native="getCustomer(cusQuery)"
          />
          <el-button size="mini" icon="el-icon-search" @click="getCustomer(cusQuery)"
            >查询</el-button
          >
        </div>
        <div class="cus_table">
          <el-table
            border
            highlight-current-row
            :data="customers"
            style="width: 100%"
            @current-change="handleCurrentChange"
            @row-dblclick="handleDblClick"
          >
            <el-table-column prop="name" label="客户名称" />
            <el-table-column prop="linkman" label="联系人" width="150" />
            <el-table-column prop="tel" label="联系电话" width="150" />
          </el-table>
          <el-pagination
            small
            layout="prev, pager, next"
            :total="total"
            :page-size.sync="cusQuery.size"
            :current-page.sync="cusQuery.current"
            @current-change="pageChange"
          />
        </div>
      </div>
      <el-input
        slot="reference"
        v-model="query.cusName"
        clearable
        size="small"
        placeholder="客户名称"
        style="width: 150px"
        class="filter-item"
        @clear="clearCusId"
        @keyup.enter.native="crud.toQuery"
      />
    </el-popover>
    <el-select
      v-model="query.modelId"
      clearable
      size="small"
      style="width: 120px"
      placeholder="成品类别"
      class="filter-item"
      @change="crud.toQuery"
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
    <el-select
      v-model="query.orderBy"
      class="filter-item"
      placeholder="请选择排序方式"
      style="width: 120px"
      @change="stateChange"
    >
      <el-option
        v-for="item in sortOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <date-range-picker v-model="date" class="date-item" />
    <el-select
      v-model="query.states"
      clearable
      multiple
      size="small"
      placeholder="工单状态"
      class="filter-item"
      :style="{ width: selectWidth }"
      @change="stateChange"
      @visible-change="queryStates"
    >
      <el-option
        v-for="item in status"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <!-- 子工单状态 -->
    <el-select
      v-model="query.childStates"
      clearable
      multiple
      size="small"
      placeholder="子工单状态"
      class="filter-item"
      :style="{ width: selectWidth }"
      @change="stateChange"
      @visible-change="queryStates"
    >
      <el-option
        v-for="item in status"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <!-- 生产状态 -->
    <el-select
      v-model="query.produceStates"
      clearable
      multiple
      collapse-tags
      size="small"
      placeholder="生产状态"
      class="filter-item"
      style="width: 160px"
      @change="stateChange"
      @visible-change="getProductState"
    >
      <el-option
        v-for="item in productState"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <!-- 业务员 -->
    <el-select
      v-model="query.businessMan"
      clearable
      collapse-tags
      size="small"
      placeholder="业务员"
      class="filter-item"
      style="width: 160px"
      @change="stateChange"
      @visible-change="queryBusiness"
    >
      <el-option
        v-for="item in businessMans"
        :key="item.id"
        :label="item.username"
        :value="item.username"
      />
    </el-select>
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="请输入你要搜索的内容"
      style="width: 150px"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <rrOperation />
  </div>
</template>

<script>
import { queryAll } from "@/api/base/workModel";
import { initData } from "@/api/data";
import EnumInterface from "@/api/enum";
import crudCus from "@/api/base/customer";
import { header } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import DateRangePicker from "@/components/DateRangePicker";
import { EnumToArray } from "@/utils/common-function";
import { queryWorkState } from "@/api/production/work";
import { queryAlBusinessPeople } from "@/api/base/machineR";
export default {
  components: { rrOperation, DateRangePicker },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      date: "",
      // 日期类型标识--0:创建 1：开单 2：提交
      dateType: 0,
      dateOptions: [
        { value: 0, label: "创建日期" },
        { value: 1, label: "开单日期" },
        { value: 2, label: "提交日期" },
      ],
      sortOptions: [
        { value: 0, label: "默认排序" },
        { value: 1, label: "交货时间" },
        { value: 2, label: "预警时间" },
        { value: 3, label: "工单号" },
      ],
      modelTypes: [],
      // 客户查询
      cusQuery: {
        current: 1,
        size: 10,
      },
      businessType: [],
      businessMans: [],
      status: [],
      productState: [],
      cusTypes: [],
      customers: [],
      selectedRow: {},
      selectWidth: "200px",
      total: null,
    };
  },
  watch: {
    "query.states"(list) {
      list.length <= 3
        ? (this.selectWidth = "200px")
        : list.length === 4
        ? (this.selectWidth = 4 * 55 + 32 + "px")
        : list.length === 5
        ? (this.selectWidth = 5 * 55 + 32 + "px")
        : (this.selectWidth = 6 * 55 + 32 + "px");
    },

    // 监听日期选择--改变查询参数中的值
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
  },
  mounted() {
    this.queryStates();
    this.queryBusiness();
    this.getProductState();
  },
  methods: {
    queryModel() {
      queryAll().then((res) => {
        if (res.success) {
          this.modelTypes = res.data.content;
        }
      });
    },

    clearCusId() {
      this.query.customerId = undefined;
    },

    pageChange(val) {
      this.cusQuery.current = val;
      this.getCustomer(this.cusQuery);
    },

    // 表格行选择改变触发事件
    handleCurrentChange(val) {
      if (val !== null) {
        this.selectedRow = { ...val };
        this.query.customerId = this.selectedRow.id;
        this.query.cusName = this.selectedRow.name;
      }
      this.$forceUpdate();
    },

    // 双击表格行关闭el-popover
    handleDblClick() {
      this.$refs.popover.showPopper = false;
    },

    // 状态数据
    queryStates() {
      queryWorkState().then((res) => {
        if (res.success) {
          this.status = EnumToArray(res.data);
        }
      });
    },
    // 获取全部业务员
    queryBusiness() {
      queryAlBusinessPeople().then((res) => {
        console.log(res.data, "businessMans");
        if (res.success) {
          this.businessMans = res.data.content;
        }
      });
    },
    // 生产状态
    getProductState() {
      EnumInterface.queryProductState().then((res) => {
        if (res.success) {
          this.productState = EnumToArray(res.data);
        }
      });
    },

    // 请求客户数据
    getCustomer(query) {
      if (query.customerTypeId === null || query.customerTypeId === "") {
        query.customerTypeId = undefined;
      } else if (query.blurry === null || query.blurry === "") {
        query.blurry = undefined;
      }
      const params = { ...query };
      const cusUrl = "/base/customer";
      initData(cusUrl, params).then((res) => {
        if (res.success) {
          this.customers = res.data.content;
          this.total = res.data.totalElements;
        }
      });
    },

    cusTypeChange(e) {
      if (e) {
        this.getCusType();
      }
    },

    typeChange(e) {
      if (e) {
        this.getSheetType();
      }
    },

    // 客户类型
    getCusType() {
      crudCus.getCustomerType().then((res) => {
        if (res.success) {
          this.cusTypes = res.data.content;
        }
      });
    },

    stateChange() {
      this.crud.toQuery();
      this.$forceUpdate();
    },

    // 工单类型
    getSheetType() {
      EnumInterface.queryBusinessType().then((res) => {
        if (res.success) {
          this.businessType = this.initArray(res.data);
        }
      });
    },

    // 枚举=>数组
    initArray(data) {
      const e = data;
      const list = [];
      for (const key in e) {
        const obj = {};
        obj.value = key;
        obj.label = e[key] + "工单";
        list.push(obj);
      }
      return list;
    },
  },
};
</script>
<style lang="scss" scoped>
.cus_table {
  margin-top: 10px;
}
</style>
