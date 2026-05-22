<template>
  <div
    v-if="crud.props.searchToggle"
  >
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="请输入任务相关信息"
      style="width: 200px;"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <el-select
      v-model="query.states"
      clearable
      size="small"
      placeholder="开单状态"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in statesOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-select
      v-model="query.selectByDeliver"
      clearable
      size="small"
      placeholder="要求到达时间"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in selectByDeliverOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <date-range-picker v-model="query.gmtCreate" class="date-item" @change="crud.toQuery" />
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
      date: [],
      // 开单状态选项
      statesOptions: [
        {
          value: '0',
          label: '未开单'
        },
        {
          value: '1',
          label: '已开单'
        }
      ],
      // 要求到达时间
      selectByDeliverOptions: [
        {
          value: true,
          label: '到达时间'
        },
        {
          value: false,
          label: '创建时间'
        }
      ]
    }
  },
  methods: {
  }

}
</script>
