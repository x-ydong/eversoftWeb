<template>
  <div v-if="crud.props.searchToggle">
    <date-range-picker v-model="query.gmtCreate" @change="crud.toQuery()" class="date-item" />
    <el-select v-model="query.enabled" clearable placeholder="启用状态" @change="crud.toQuery()" class="filter-item" >
      <el-option
        v-for="item in enabledOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      >
      </el-option>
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
import { header } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import DateRangePicker from "@/components/DateRangePicker";
export default {
  components: { rrOperation, DateRangePicker },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      enabledOptions:[
        {
          value: true,
          label:'启用'
        },
        {
          value:false,
          label:'禁用'
        }
      ]
    };
  },
  methods: {},
};
</script>
