<template>
  <div v-if="crud.props.searchToggle">
    <el-select
      v-model="query.customerId"
      clearable
      filterable
      placeholder="请选择客户"
      class="filter-item"
      @change="crud.toQuery"
      @visible-change="queryCus($event)"
    >
      <el-option
        v-for="item in customers"
        :key="item.key"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <date-range-picker
      v-model="date"
      class="date-item"
      @change="crud.toQuery"
    />
    <el-select
      v-model="query.states"
      multiple
      clearable
      class="filter-item"
      style="width: 200px"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in state"
        :key="item.value"
        :label="item.lable"
        :value="item.value"
      />
    </el-select>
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
    customers: {
      type: Array,
      required: true
    },
    state: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      date: '',
      // 日期类型标识--0:创建 1：近期
      dateType: 0,
      currState: 'SAVED',
      dateOptions: [
        { value: 0, label: '按创建日期查询' },
        { value: 1, label: '按近期使用时间查询' }
      ],
      timeout: null
    }
  },
  watch: {
    // 监听日期选择
    date(val) {
      this.dateType === 0
        ? this.$set(this.query, 'gmtCreate', val)
        : this.$set(this.query, 'lastUseCreate', val)
    }
  },
  methods: {
    // 打开客户选择下拉框事件
    queryCus(e) {
      if (e) {
        const params = {
          current: 0,
          size: 9999,
          sort: ['id,desc']
        }
        this.$parent.getCustomer(params)
      }
    },
    requestObj() {
      var query = {}
      query.gmtCreate = this.date
    }
  }
}
</script>
