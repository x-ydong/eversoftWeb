<template>
  <div v-if="crud.props.searchToggle">
    <el-select
      v-model="query.exceptionType"
      class="filter-item"
      style="width: 170px"
      placeholder="异常类型"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in exceptionTypeEnum"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-select
      v-model="query.exceptionForm"
      class="filter-item"
      style="width: 170px"
      placeholder="单据类型"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in exceptionForm"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <date-range-picker
      v-model="date"
      class="date-item"
      @change="crud.toQuery"
    />
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="请输入搜索内容"
      style="width: 200px"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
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
    },
    exceptionForm: {
      type: Array,
      required: true
    },
    exceptionTypeEnum: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      date: '',
      // 日期类型标识--0:创建 1：近期
      dateType: 0,
      currState: 'REJECT',
      dateOptions: [
        { value: 0, label: '按创建日期查询' },
        { value: 1, label: '按近期使用时间查询' }
      ],
      timeout: null,
      stateOptions: []
    }
  },
  watch: {
    // 监听日期选择
    date(val) {
      this.dateType === 0
        ? this.$set(this.query, 'gmtCreate', val)
        : this.$set(this.query, 'lastUseCreate', val)
    }
  }
}
</script>
