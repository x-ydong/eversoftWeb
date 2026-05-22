<template>
  <div v-if="crud.props.searchToggle">
    <el-select
      class="filter-item"
      style="width:200px"
      v-model="query.machId"
      filterable
      clearable
      placeholder="生产设备"
    >
      <el-option
        v-for="item in machineOptions"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      >
      </el-option>
    </el-select>
    <el-select
      v-model="query.state"
      clearable
      filterable
      style="width:200px;"
      placeholder="请选择状态"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in states"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <treeselect
      class="treeSelect"
      style="width:200px;display: inline-block;vertical-align: middle;margin: 0 3px 10px 0;"
      ref="typesel"
      v-model="query.processTypeId"
      :options="workGroupOptions"
      placeholder="选择工艺类别"
    />
    <el-select
      class="filter-item"
      style="width:200px"
      v-model="query.processId"
      filterable
      clearable
      placeholder="请选择工艺"
    >
      <el-option
        v-for="item in groupTypeOptions"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      >
      </el-option>
    </el-select>
    <date-range-picker
      v-model="query.date"
      class="date-item"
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
    <slot />
  </div>
</template>

<script>
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { getProcessTypeDetails } from "@/api/staffAndSalary/pieceWage.js";
import { header } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import DateRangePicker from "@/components/DateRangePicker";
import pieceWage from "@/api/staffAndSalary/pieceWage.js";
export default {
  components: { rrOperation, DateRangePicker,Treeselect },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true
    },
    workGroupOptions: {
      type: Array
    },
    machineOptions: {
      type: Array
    }
  },
  data() {
    return {
      date: [],
      states: [
        { value:'SAVED',label:'保存' },
        { value:'REVIEWED',label:'审核' },
        { value:'DELETED',label:'作废' }
      ],
      groupTypeOptions: []
    };
  },
  watch:{
    'query.date'(val){
      if(val){
        this.crud.query.startDate = val[0]
        this.crud.query.endDate = val[1]
      }else{
        this.crud.query.startDate = null
        this.crud.query.endDate = null
      }
      this.crud.toQuery()
    },
    'query.processTypeId'(val){
      this.queryProcessByGrouptype(val)
    }
  },
  methods: {
    async queryProcessByGrouptype(val) {
      this.$set(this.crud.query, "processId", null);
      this.groupTypeOptions = [];
      if (val) {
        const res = await getProcessTypeDetails(val);
        if (res.success) {
          this.groupTypeOptions = res.data.content;
        }
      }
      
    }
  }
};
</script>
<style lang="scss" scoped>
.treeSelect {
  width: 178px;
  display: inline-block;
  vertical-align: -5px;
  ::v-deep .vue-treeselect__control{
    height: 28px;
    line-height: 28px;
  }
  ::v-deep .vue-treeselect__placeholder{
    line-height: 28px;
  }
  ::v-deep .vue-treeselect__single-value{
    line-height: 28px;
  }
}
</style>
