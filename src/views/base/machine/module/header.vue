<template>
  <div v-if="crud.props.searchToggle">
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="综合搜索"
      style="width: 200px;"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <span style="display:inline-block;padding-top:6px;color:#bbb8b8;vertical-align:top ">购入日期：</span>
    <date-range-picker v-model="query.gmtCreate" class="date-item" />
    <el-select
      v-model="query.groupType"
      clearable
      size="small"
      placeholder="设备类型"
      class="filter-item"
      style="width: 120px"
      @visible-change="getMachineTypes"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in machineTypes"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-select
      v-model="query.enabled"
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
    <rrOperation :formData="tableColumn"/>
  </div>
</template>

<script>
import { header } from '@crud/crud'
import rrOperation from '@crud/RR.operation'
import DateRangePicker from '@/components/DateRangePicker'
import { queryPrintType } from '@/api/enum'
export default {
  components: { rrOperation, DateRangePicker },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true
    },
    tableColumn: {
      type: Array,
      default: () => []
    },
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
      ],
      machineTypes: []
    }
  },
  methods: {
    saveColumn(data) {
      this.$parent.saveColumn(data);
    },
    async getMachineTypes() {
      const res = await queryPrintType()
      if (res.success) {
        const arr = []
        Object.keys(res.data).forEach(item => {
          const obj = {
            label: res.data[item],
            value: item
          }
          arr.push(obj)
        })
        this.machineTypes = arr
      }
    }
  }
}
</script>
