<template>
  <div class="header">
    <!-- <el-select
      v-model="query.customerId"
      filterable
      remote
      clearable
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
    </el-select> -->
    <el-input v-model="query.blurry" clearable size="small" placeholder="请输入搜索内容" style="width: 200px;margin:0 5px;" class="filter-item" @change="crud.toQuery" @keyup.enter.native="crud.toQuery" />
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
  data() {
    return {
      createTime: null,
      clientSelect: [],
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
    display: flex;
    .demonstration{
      display: inline-block;
      margin: 0 5px 0 30px;
    }
  }
</style>
