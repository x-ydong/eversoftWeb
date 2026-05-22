<template>
  <div v-if="crud.props.searchToggle">
    <date-range-picker v-model="query.execTime" class="date-item" @change="crud.toQuery"/>
    <el-select v-model="query.states" multiple  clearable size="small" placeholder="状态" class="filter-item" style="width: 200px" @change="crud.toQuery">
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
import { header } from "@crud/crud"
import rrOperation from "@crud/RR.operation"
import DateRangePicker from "@/components/DateRangePicker"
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
        {
          value:'SAVED',
          label:'保存'
        },
        {
          value:'REVIEWED',
          label:'审核'
        },
        {
          value:'DELETED',
          label:'作废'
        }
      ]
    }
  }
}
</script>
