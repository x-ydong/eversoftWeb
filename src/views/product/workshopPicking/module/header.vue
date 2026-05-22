<template>
  <div v-if="crud.props.searchToggle">
    <el-select
      v-model="query.deptId"
      clearable
      placeholder="部门"
      class="filter-item"
      style="width: 170px"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in sectionSelect"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-select
      v-model="query.machId"
      clearable
      placeholder="机台"
      class="filter-item"
      style="width: 170px"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in facility"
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
    <el-select
      v-model="query.states"
      multiple
      clearable
      placeholder="状态"
      class="filter-item"
      style="width: 170px"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in state"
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
      style="width: 200px"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <rrOperation :formData="tableColumn"/>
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
    },
    sectionSelect: {
      type: Array,
      required: true
    },
    facility: {
      type: Array,
      required: true
    },
    tableColumn: {
      type: Array,
      default: () => []
    },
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
    saveColumn(data) {
      this.$parent.saveColumn(data);
    },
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
