<template>
  <div
    v-if="crud.props.searchToggle"
  >
    <el-select v-model="query.customerTypeId" clearable filterable placeholder="请选择客户类型" class="filter-item" @visible-change="queryCus($event)">
      <el-option
        v-for="item in customerType"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      />
    </el-select>
    <date-range-picker v-model="query.gmtCreate" class="date-item" />
    <el-select v-model="query.newOrOld" clearable style="width: 110px"  size="small" placeholder="客户新旧" class="filter-item" @change="crud.toQuery">
      <el-option v-for="item in newOrOldOptions" :key="item" :label="item" :value="item" />
    </el-select>
    <el-select v-model="query.enabled" clearable size="small" placeholder="状态" class="filter-item" style="width: 90px" @change="crud.toQuery">
      <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>
    <el-input v-model="query.blurry" clearable size="small" placeholder="请输入搜索内容" style="width: 200px;" class="filter-item" @keyup.enter.native="crud.toQuery" />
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
    customerType: {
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
      // 状态选项
      options: [
        {
          value: 1,
          label: '启用'
        },
        {
          value: 0,
          label: '禁用'
        }
      ],
      timeout: null,
      newOrOldOptions: [ '新','旧' ]
    }
  },

  methods: {
    saveColumn(data) {
      this.$parent.saveColumn(data);
    },
    queryCus(e) {
      if (e) {
        this.$parent.getCustomerType()
      }
    }

  }

}
</script>
