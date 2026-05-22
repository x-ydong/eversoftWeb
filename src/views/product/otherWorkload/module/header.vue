<template>
  <div v-if="crud.props.searchToggle">
    <date-range-picker v-model="query.gmtCreate" class="date-item" />
    <el-select
      v-model="query.states"
      clearable
      multiple
      size="small"
      placeholder="状态"
      class="filter-item"
      style="width: 200px"
      @change="crud.toQuery"
    >
      <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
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
import crudApi from '@/api/production/otherWorkload'
import { header } from "@crud/crud"
import rrOperation from "@crud/RR.operation"
import DateRangePicker from "@/components/DateRangePicker"
import {EnumToArray}  from "@/utils/common-function.js"
export default {
  components: { rrOperation, DateRangePicker },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true,
    }
  },
  data() {
    return {
      options:[

      ]
    }
  },
  created(){
    this.getStates()
  },
  methods: {
    async getStates(){
      const res = await crudApi.getStates()
      if(res.success){
        this.options = EnumToArray(res.data)
      }
    }
  },
}
</script>
