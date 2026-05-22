<template>
  <div v-if="crud.props.searchToggle">
    <date-range-picker v-model="query.gmtCreate" class="date-item" />
    <el-select
      v-model="query.bomEnabled"
      clearable
      size="small"
      placeholder="状态"
      class="filter-item"
      style="width: 90px"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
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
import { queryAll } from '@/api/base/workModel'
import { initData } from '@/api/data'
import EnumInterface from '@/api/enum'
import crudCus from '@/api/base/customer'
import { header } from '@crud/crud'
import rrOperation from '@crud/RR.operation'
import DateRangePicker from '@/components/DateRangePicker'
import { EnumToArray } from '@/utils/common-function'
export default {
  components: { rrOperation, DateRangePicker },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      options: [
        {
          value: 1,
          label: '启用'
        },
        {
          value: 0,
          label: '禁用'
        }
      ]
    }
  },

  mounted() {},
  methods: {}
}
</script>
<style lang="scss" scoped>
.cus_table {
  margin-top: 10px;
}
</style>
