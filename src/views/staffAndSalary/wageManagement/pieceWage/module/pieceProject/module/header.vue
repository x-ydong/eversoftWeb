<template>
  <div v-if="crud.props.searchToggle">
    <date-range-picker
      v-model="query.gmtCreate"
      class="date-item"
      placeholder="创建时间"
      @change="crud.toQuery"
    />
    <treeselect
      class="treeSelect"
      style="width:200px;display: inline-block;vertical-align: middle;margin: 0 3px 10px 0;"
      ref="typesel"
      v-model="query.processTypeId"
      :options="workGroupOptions"
      @select="processTypeIdSelect"
      placeholder="选择工艺类别"
    />
    <el-select
      class="filter-item"
      style="width:120px"
      v-model="query.processId"
      filterable
      clearable
      placeholder="工艺"
    >
      <el-option
        v-for="item in groupTypeOptions"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      >
      </el-option>
    </el-select>
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="模糊搜索"
      style="width: 200px"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <rrOperation />
  </div>
</template>

<script>
import {
  getProcessType,
  getProcessTypeDetails
} from "@/api/staffAndSalary/pieceWage.js";
import { header } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import DateRangePicker from "@/components/DateRangePicker";
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
export default {
  components: { rrOperation, DateRangePicker,Treeselect },
  mixins: [header()],
  props: {
    workGroupOptions: {
      type: Array
    }
  },
  data() {
    return {
      // 工艺类别下的工艺类型下拉框
      groupTypeOptions: []
    };
  },
  watch:{
    'query.processTypeId':{
      handler(val){
        if(val){
          this.queryProcessByGrouptype(val)
        }else{
          this.$set(this.crud.query,'processId',null)
        }
      },
      immediate:true
    }
  },
  methods: {
    //工艺下拉框
    async queryProcessByGrouptype(value) {
      this.groupTypeOptions = [];
      if (value) {
        const res = await getProcessTypeDetails(value);
        if (res.success) {
          this.groupTypeOptions = res.data.content;
        }
      }
    },
    processTypeIdSelect(){
      this.$set(this.crud.query,'processId',null)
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
