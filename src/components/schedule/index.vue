<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader :permission="permission" />
    </div>
    <el-table
      ref="table"
      v-loading="crud.loading"
      border
      height="500"
      :data="crud.data"
      :row-key="getRowKeys"
      :expand-row-keys="expands"
      @expand-change="getDetail"
    >
      <el-table-column prop="items" type="expand">
        <template slot-scope="scope">
          <el-table
            v-loading="detailTableLoading"
            border
            :data="details"
            style="width: 100%"
          >
            <el-table-column width="48" />
            <el-table-column width="131" />
            <el-table-column
              width="131"
              show-overflow-tooltip
              label="部件名称"
              prop="partName"
            />
            <el-table-column
              width="131"
              show-overflow-tooltip
              label="备注"
              prop="remark"
            />
            <el-table-column
              width="131"
              show-overflow-tooltip
              label="工艺描述"
              prop="processDesc"
            />
            <el-table-column
              width="140"
              show-overflow-tooltip
              label="设备名称"
              prop="machName"
            />
            <el-table-column
              width="131"
              show-overflow-tooltip
              label="任务数"
              prop="number"
            />
            <el-table-column
              width="131"
              show-overflow-tooltip
              label="计划开始时间"
              prop="start"
            />
            <el-table-column
              width="140"
              show-overflow-tooltip
              label="计划结束时间"
              prop="end"
            />
            <el-table-column
              width="142"
              show-overflow-tooltip
              label="延误"
              prop="limitDifference"
            />
            <el-table-column
              width="140"
              show-overflow-tooltip
              label="悖论"
              prop="paradoxDesc"
            />
          </el-table>
        </template>
      </el-table-column>
      <el-table-column
        width="131"
        show-overflow-tooltip
        label="订单号"
        prop="orderCode"
      />
      <el-table-column
        width="131"
        show-overflow-tooltip
        label="工单号"
        prop="workCode"
      />
      <el-table-column
        width="131"
        show-overflow-tooltip
        label="客户名称"
        prop="customerName"
      />
      <el-table-column
        width="131"
        show-overflow-tooltip
        label="交货时间"
        prop="deliveryTime"
      />
      <el-table-column
        width="140"
        show-overflow-tooltip
        label="交期偏离"
        prop="deliveryWarnDesc"
      />
      <el-table-column
        width="131"
        show-overflow-tooltip
        label="预警时间"
        prop="limit"
      />
      <el-table-column
        width="131"
        show-overflow-tooltip
        label="预警偏离"
        prop="limitWarn"
      />
      <el-table-column
        width="142"
        show-overflow-tooltip
        label="成品名称"
        prop="prodName"
      />
      <el-table-column
        width="140"
        show-overflow-tooltip
        label="成品尺寸"
        prop="prodSpec"
      />
      <el-table-column
        width="100"
        show-overflow-tooltip
        label="成品数量"
        prop="prodNumber"
      />
    </el-table>
    <pagination />
  </div>
</template>

<script>
import eHeader from "./header";
import { getOrderDetails } from "@/api/production/schedule";
import CRUD, { presenter, header, crud } from "@crud/crud";
import pagination from "@crud/Pagination";
import moment from "moment";
export default {
  name: "BackBills",
  components: {
    eHeader,
    pagination,
  },
  mixins: [presenter(), header(), crud()],
  props: {
    workGroup: {
      type: String,
      default: null,
    },
  },
  cruds() {
    const workGroup = this.propsData.workGroup;
    return CRUD({
      title: "排程报告",
      url: "/mes/work-plan/planReport",
      query: {
        workGroup,
      },
    });
  },
  data() {
    return {
      // 权限
      permission: {
        add: ["admin"],
        edit: ["admin"],
        del: ["admin"],
      },
      // 展开状态
      expands: [],
      details: [],
      detailTableLoading: false,
    };
  },
  created() {},
  methods: {
    // 展开行事件
    async getDetail(row, expandedRows) {
      this.details = [];
      // 展开关闭判断
      if (expandedRows.length) {
        this.expands = [];
        this.detailTableLoading = true;
        const res = await getOrderDetails(row.workId);
        if (res.success) {
          this.details = res.data.content;
          this.detailTableLoading = false;
        } else {
          this.detailTableLoading = false;
        }
        if (row) {
          this.expands.push(row.workId);
        }
      } else {
        this.expands = [];
      }
    },
    getRowKeys(row) {
      return row.workId;
    },
  },
};
</script>
<style lang="scss" scoped></style>
