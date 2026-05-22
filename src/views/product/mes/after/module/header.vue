<template>
  <div
    v-if="crud.props.searchToggle"
  >
    <el-select
      v-model="query.customerId"
      clearable
      filterable
      placeholder="客户"
      class="filter-item"
      @visible-change="queryCus($event)"
    >
      <el-option
        v-for="item in customers"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      />
    </el-select>
    <el-select
      v-model="query.modelId"
      clearable
      filterable
      placeholder="成品类型"
      class="filter-item"
      @visible-change="queryModel($event)"
    >
      <el-option
        v-for="item in modelsTypes"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      />
    </el-select>
    <el-select
      v-model="query.machId"
      clearable
      filterable
      placeholder="设备"
      class="filter-item"
    >
      <el-option
        v-for="item in machines"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      />
    </el-select>

    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="请输入搜索内容"
      style="width: 200px;"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    
    <rrOperation />
  </div>
</template>

<script>
import { header } from '@crud/crud'
import { initData } from '@/api/data'
import rrOperation from '@crud/RR.operation'
export default {
  components: { rrOperation },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true
    },
    machines: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      timeout: null,
      // 客户下拉选项
      customers: [],
      // 成品类型下拉选项
      modelsTypes: [],
    }
  },
  methods: {
    // 打开客户选择下拉框事件
    async queryCus(e) {
      if (e) {
        const params = {
          current: 0,
          size: 9999,
          sort: ['id,desc'],
          enabled: true
        }
        const url = '/base/customer'
        const res = await initData(url, params)
        if (res.success) {
          this.customers = res.data.content
        }
      }
    },
    // 打开成品选择下拉框事件
    async queryModel(e) {
      if (e) {
        const params = {
          current: 0,
          size: 9999,
          sort: ['id,desc'],
          enabled: true
        }
        const url = '/base/work-model'
        const res = await initData(url, params)
        if (res.success) {
          this.modelsTypes = res.data.content
        }
      }
    }
  }

}
</script>
