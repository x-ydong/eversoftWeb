<template>
  <div
    v-if="crud.props.searchToggle"
  >
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="请输入单号信息"
      style="width: 200px;"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <el-select
      v-model="query.states"
      clearable
      size="small"
      placeholder="单据状态"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <div class="filter-item" style="fontSize:16px;color:#312e2a8c">开单时间：</div>
    <date-range-picker v-model="query.billTime" class="date-item" @change="crud.toQuery" />
    <rrOperation />
  </div>
</template>

<script>
import { header } from '@crud/crud'
import rrOperation from '@crud/RR.operation'
import DateRangePicker from '@/components/DateRangePicker'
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
      // 状态选项
      options: [
        {
          value: 1,
          label: '已送达'
        },
        {
          value: 0,
          label: '未送达'
        }
      ]

    }
  },
  methods: {

  }

}
</script>
