<template>
  <!-- 工艺选择 -->
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <div>
        <el-select
          v-model="query.selectByDeliver"
          clearable
          placeholder="外协开单时间"
          class="filter-item"
        >
          <el-option
            v-for="item in options.types"
            :key="item.label"
            :label="item.label"
            :value="item.value"
            @visible-change="$forceUpdate()"
          />
        </el-select>
        <date-range-picker v-model="query.gmtCreate" class="date-item" />
        <!-- 搜索 -->
        <el-input
          v-model="query.blurry"
          clearable
          size="small"
          placeholder="请输入相关信息"
          style="width: 200px;"
          class="filter-item"
          @keyup.enter.native="crud.toQuery"
        />
        <rrOperation />
      </div>
    </div>

    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      lazy
      :data="crud.data"
      row-key="id"
      :header-cell-style="{ textAlign: 'center', backgroundColor: '#dadada' }"
      :cell-style="{ textAlign: 'center' }"
    >
      <el-table-column label="客户名称" show-overflow-tooltip prop="customerName" />

      <el-table-column label="工单号" show-overflow-tooltip prop="code" />
      <el-table-column label="成品名称" show-overflow-tooltip prop="prodName" />
      <el-table-column label="成品尺寸" show-overflow-tooltip prop="prodSpec" />
      <el-table-column label="成品数量" show-overflow-tooltip prop="prodNumber" />
      <el-table-column label="交货日期" show-overflow-tooltip prop="deliveryTime" />
      <el-table-column
        v-permission="['admin']"
        label="选择"
        width="100px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <el-button
            type="info"
            size="mini"
            plain
            @click="select(scope)"
          >选择</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <pagination />

  </div>
</template>

<script>
import CRUD, { presenter, header, crud } from '@crud/crud'
import rrOperation from '@crud/RR.operation'
import pagination from '@crud/Pagination'
import DateRangePicker from '@/components/DateRangePicker'

export default {
  name: 'ProcessSelector4',
  components: {
    rrOperation,
    pagination,
    DateRangePicker
  },
  cruds() {
    return CRUD({
      url: '/mes/work',
      query: {
        states: ['SUBMITTED', 'FINISHED']
      }
    })
  },
  mixins: [presenter(), header(), crud()],
  data() {
    return {
      permission: {
        add: ['admin'],
        edit: [''],
        del: ['admin']
      },
      options: {
        types: [
          {
            value: false,
            label: '开单时间'
          }
          // {
          //   value: true,
          //   label: '交货时间'
          // }
        ]
      }
    }
  },
  created() {
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: false
    }
  },
  methods: {
    // 点击选择
    select({ row }) {
      this.$emit('dblprocessChanges', row)
    }

  }
}
</script>

