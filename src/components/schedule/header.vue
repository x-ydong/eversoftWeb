<template>
  <div class="header">
    <el-select
      v-model="query.customerId"
      filterable
      remote
      clearable
      class="filter-item"
      :remote-method="remoteMethod"
      placeholder="请选择客户"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in clientSelect"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      />
      <el-pagination
        layout="prev, pager, next"
        :total="total"
        :page-size="clientQuery.size"
        @current-change="handleCurrentChange"
      />
    </el-select>
    <el-select
      v-model="query.type"
      clearable
      class="filter-item"
      placeholder="预警筛选"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in stateArr"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <!-- <span class="demonstration">交货时间</span> -->
    <el-date-picker
      v-model="query.deliveryTime"
      type="daterange"
      class="filter-item"
      format="yyyy 年 MM 月 dd 日"
      value-format="yyyy-MM-dd"
      range-separator="至"
      start-placeholder="交货开始日期"
      end-placeholder="交货结束日期"
      @change="crud.toQuery"
    />
    <el-input v-model="query.blurry"  clearable size="small" placeholder="请输入搜索内容" style="width: 200px;" class="filter-item" @change="crud.toQuery" @keyup.enter.native="crud.toQuery" />
    <rrOperation />
  </div>
</template>

<script>
import { header } from '@crud/crud'
import { getClient } from '@/api/production/schedule'
import rrOperation from '@crud/RR.operation'
export default {
  components: {
    rrOperation
  },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      createTime: null,
      clientSelect: [],
      stateArr: [{ label: '延误筛选', value: 0 }, { label: '悖论筛选', value: 1 }],
      clientQuery: {
        current: 1,
        size: 20,
        enabled: true,
        blurry: ''
      },
      total: null,
      totalPages: null
    }
  },
  created() {
    this.getClientSelect()
  },
  methods: {
    async getClientSelect() {
      const res = await getClient(this.clientQuery)
      if (res.success) {
        this.clientSelect = res.data.content
        this.total = res.data.totalElements
        this.totalPages = res.data.totalPages
      }
    },
    remoteMethod(val) {
      this.clientQuery.blurry = val
      this.getClientSelect()
    },
    handleCurrentChange(val) {
      this.clientQuery.current = val
      this.getClientSelect()
    }
  }
}
</script>
<style lang="scss" scoped>
  .header{
    margin-bottom: 20px;
    .demonstration{
      display: inline-block;
      margin: 0 5px 0 30px;
    }
  }
</style>
