<template>
  <div class="production-plan-container">
    <!-- 搜索栏 -->
    <div class="search-bar">
      <el-form :inline="true" :model="query" size="small">
        <el-form-item label="工单号">
          <el-input
            v-model="query.workCode"
            placeholder="请输入工单号"
            clearable
            style="width:160px"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        <el-form-item label="成品名称">
          <el-input
            v-model="query.prodName"
            placeholder="请输入成品名称"
            clearable
            style="width:160px"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        <el-form-item label="印机">
          <el-select
            v-model="query.printMachineId"
            placeholder="请选择印机"
            clearable
            filterable
            style="width:160px"
          >
            <el-option
              v-for="m in machineList"
              :key="m.id"
              :label="m.name"
              :value="m.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="交期范围">
          <el-date-picker
            v-model="query.deliveryRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
            style="width:240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
          <el-button icon="el-icon-refresh" @click="handleReset">重置</el-button>
          <el-button icon="el-icon-download" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 工艺图例说明 -->
    <div class="legend-bar">
      <span class="legend-item"><span class="dot dot-finish"></span> 已完成</span>
      <span class="legend-item"><span class="dot dot-start"></span> 进行中</span>
      <span class="legend-item"><span class="dot dot-no"></span> 未开始</span>
      <span class="legend-item"><span class="dot dot-none">×</span> 不涉及</span>
      <span v-if="columns.length === 0" class="tips-no-col">
        <i class="el-icon-warning-outline" /> 暂无列配置，请在【基础管理 → 字典管理 → 生产计划总表列分组】中添加列，并在工艺管理中为工艺选择所属列分组
      </span>
    </div>

    <!-- 数据表格 -->
    <div v-loading="loading" class="table-wrapper">
      <el-table
        :data="tableData"
        border
        stripe
        size="mini"
        :header-cell-style="{ background: '#f5f7fa', color: '#333', fontWeight: 'bold', textAlign: 'center' }"
        :cell-style="{ textAlign: 'center', padding: '4px 0' }"
        style="width:100%"
      >
        <!-- 固定基础列 -->
        <el-table-column label="工单号" prop="workCode" width="120" fixed align="center" />
        <el-table-column label="客户" prop="customerName" width="110" fixed align="center" show-overflow-tooltip />
        <el-table-column label="产品名称" prop="prodName" width="130" align="center" show-overflow-tooltip />
        <el-table-column label="规格" prop="prodSpec" width="100" align="center" show-overflow-tooltip />
        <el-table-column label="部件" prop="partName" width="90" align="center" show-overflow-tooltip />
        <el-table-column label="印机" prop="printMachineName" width="90" align="center" show-overflow-tooltip />
        <el-table-column label="印色" prop="printColor" width="90" align="center" />
        <el-table-column label="订单数量" prop="prodNumber" width="80" align="center" />

        <!-- 工艺状态动态列（来自 PROD_PLAN_COL 字典，按 sort 排序） -->
        <el-table-column
          v-for="col in columns"
          :key="col.id"
          :label="col.name"
          :prop="col.id"
          width="80"
          align="center"
        >
          <template slot-scope="scope">
            <span :class="getStateClass(scope.row, col.id)">
              {{ getStateText(scope.row, col.id) }}
            </span>
          </template>
        </el-table-column>

        <!-- 时间列 -->
        <el-table-column label="开单时间" prop="writeTime" width="100" align="center">
          <template slot-scope="scope">{{ scope.row.writeTime | dateFormat }}</template>
        </el-table-column>
        <el-table-column label="交期" prop="deliveryTime" width="100" align="center">
          <template slot-scope="scope">
            <span :class="isOverdue(scope.row.deliveryTime) ? 'text-overdue' : ''">
              {{ scope.row.deliveryTime | dateFormat }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <div class="pagination-wrapper">
      <el-pagination
        :current-page.sync="page"
        :page-size.sync="size"
        :total="total"
        :page-sizes="[20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="fetchData"
        @current-change="fetchData"
      />
    </div>
  </div>
</template>

<script>
import { getProductionPlanList, exportProductionPlan } from '@/api/mes/productionPlan'
import { queryAllMachine } from '@/api/base/machine'

export default {
  name: 'ProductionPlan',
  filters: {
    dateFormat(val) {
      if (!val) return ''
      const d = new Date(val)
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${y}-${m}-${day}`
    }
  },
  data() {
    return {
      loading: false,
      query: {
        workCode: '',
        prodName: '',
        printMachineId: '',
        deliveryRange: []
      },
      machineList: [],
      // 工艺列（来自后端 PROD_PLAN_COL 字典，每项 { id, name, sort }）
      columns: [],
      tableData: [],
      page: 1,
      size: 20,
      total: 0
    }
  },
  mounted() {
    this.fetchMachines()
    this.fetchData()
  },
  methods: {
    handleSearch() {
      this.page = 1
      this.fetchData()
    },
    handleReset() {
      this.query = { workCode: '', prodName: '', printMachineId: '', deliveryRange: [] }
      this.page = 1
      this.fetchData()
    },

    async fetchMachines() {
      try {
        const res = await queryAllMachine()
        if (res.success) {
          this.machineList = (res.data && res.data.content) || []
        }
      } catch (e) { /* ignore */ }
    },

    async handleExport() {
      this.loading = true
      try {
        const params = {
          workCode: this.query.workCode || undefined,
          prodName: this.query.prodName || undefined,
          printMachineId: this.query.printMachineId || undefined,
          deliveryBegin: this.query.deliveryRange && this.query.deliveryRange[0] ? this.query.deliveryRange[0] : undefined,
          deliveryEnd: this.query.deliveryRange && this.query.deliveryRange[1] ? this.query.deliveryRange[1] : undefined
        }
        const res = await exportProductionPlan(params)
        if (!res) {
          this.$message.error('导出失败')
          return
        }
        // response is blob
        const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
        const fileName = '生产计划总表.xlsx'
        if (window.navigator && window.navigator.msSaveOrOpenBlob) {
          window.navigator.msSaveOrOpenBlob(blob, fileName)
        } else {
          const link = document.createElement('a')
          link.href = URL.createObjectURL(blob)
          link.download = fileName
          document.body.appendChild(link)
          link.click()
          URL.revokeObjectURL(link.href)
          link.remove()
        }
      } catch (e) {
        this.$message.error('导出失败')
      } finally {
        this.loading = false
      }
    },

    async fetchData() {
      this.loading = true
      try {
        const params = {
          workCode: this.query.workCode || undefined,
          prodName: this.query.prodName || undefined,
          printMachineId: this.query.printMachineId || undefined,
          deliveryBegin: this.query.deliveryRange && this.query.deliveryRange[0] ? this.query.deliveryRange[0] : undefined,
          deliveryEnd: this.query.deliveryRange && this.query.deliveryRange[1] ? this.query.deliveryRange[1] : undefined,
          page: this.page,
          size: this.size
        }
        const res = await getProductionPlanList(params)
        if (res.success) {
          const data = res.data
          this.tableData = data.content || []
          this.total = data.totalElements || 0
          // 列定义由后端一并返回（PROD_PLAN_COL 字典项，已按 sort 排序）
          if (data.columns) {
            this.columns = data.columns
          }
        }
      } finally {
        this.loading = false
      }
    },

    /**
     * 根据状态返回对应样式类
     * processStates key = 字典项ID，value = 综合最差状态
     */
    getStateClass(row, colId) {
      const state = (row.processStates || {})[colId]
      if (!state || state === 'NONE') return 'state-cell state-none'
      if (state === 'FINISH') return 'state-cell state-finish'
      if (state === 'START' || state === 'HALF') return 'state-cell state-start'
      if (state === 'NO') return 'state-cell state-no'
      return 'state-cell state-none'
    },

    getStateText(row, colId) {
      const state = (row.processStates || {})[colId]
      return (!state || state === 'NONE') ? '×' : ''
    },

    isOverdue(deliveryTime) {
      if (!deliveryTime) return false
      return new Date(deliveryTime) < new Date()
    }
  }
}
</script>

<style lang="scss" scoped>
.production-plan-container {
  padding: 12px 16px;
  background: #fff;
  min-height: 100%;

  .search-bar {
    margin-bottom: 10px;
    padding: 10px 16px;
    background: #f8f9fb;
    border-radius: 6px;
    border: 1px solid #ebeef5;
  }

  .legend-bar {
    display: flex;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
    padding: 6px 4px 10px;
    font-size: 13px;
    color: #555;

    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .dot {
      display: inline-block;
      width: 22px;
      height: 18px;
      border-radius: 3px;
      text-align: center;
      line-height: 18px;
      font-size: 12px;
      font-weight: bold;
    }

    .dot-finish { background: #67c23a; }
    .dot-start  { background: #e6a23c; }
    .dot-no     { background: #c0c4cc; }
    .dot-none   {
      background: #f5f5f5;
      color: #aaa;
      border: 1px solid #ddd;
    }

    .tips-no-col {
      color: #e6a23c;
      font-size: 12px;
    }
  }

  .table-wrapper {
    overflow-x: auto;
  }

  /* 工艺状态格 */
  ::v-deep .state-cell {
    display: inline-block;
    width: 38px;
    height: 24px;
    border-radius: 4px;
    line-height: 24px;
    text-align: center;
    font-size: 13px;
    font-weight: bold;
  }

  ::v-deep .state-finish { background: #67c23a; color: #fff; }
  ::v-deep .state-start  { background: #e6a23c; color: #fff; }
  ::v-deep .state-no     { background: #c0c4cc; color: #fff; }
  ::v-deep .state-none   {
    background: #f5f5f5;
    color: #bbb;
    border: 1px solid #e4e7ed;
  }

  .text-overdue {
    color: #f56c6c;
    font-weight: bold;
  }

  .pagination-wrapper {
    margin-top: 14px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
