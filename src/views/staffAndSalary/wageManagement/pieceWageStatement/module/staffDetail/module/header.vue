<template>
  <div v-if="crud.props.searchToggle">
    <el-select
      class="filter-item"
      style="width: 100px"
      v-model="query.timeState"
      clearable
    >
      <el-option label="登记日期" value="signDate" />
      <el-option label="完工时间" value="date" />
    </el-select>
    <date-range-picker
      v-if="query.timeState == 'date'"
      style="width: 200px;"
      v-model="query.date"
      class="date-item"
      @change="crud.toQuery"
    />
    <date-range-picker
      v-else
      style="width: 200px;"
      v-model="query.signDate"
      class="date-item"
      @change="crud.toQuery"
    />
    <treeselect
      class="treeselectCustom"
      style="
        width: 200px;
        display: inline-block;
        vertical-align: middle;
        margin: 0 3px 10px 0;
      "
      ref="typesel"
      v-model="query.processTypeId"
      :options="workGroupOptions"
      placeholder="选择工艺类别"
    />
    <el-select
      class="filter-item"
      style="width: 120px"
      v-model="query.processId"
      @change="crud.toQuery"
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
    <el-select
      class="filter-item"
      style="width: 120px"
      v-model="query.machId"
      filterable
      clearable
      placeholder="设备"
    >
      <el-option
        v-for="item in machineList"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      >
      </el-option>
    </el-select>
    <el-select
      v-model="query.modelId"
      size="small"
      clearable
      style="width: 112px"
      placeholder="产品类型"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in modelOption"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      />
    </el-select>
    <el-select
      v-model="query.customerId"
      clearable
      filterable
      placeholder="选择客户名称"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in customersOptions"
        :key="item.key"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-select
      v-model="query.staffId"
      clearable
      filterable
      placeholder="完成人"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in peoplesOptions"
        :key="item.staffId"
        :label="item.name"
        :value="item.staffId"
      />
    </el-select>
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="综合搜索"
      style="width: 200px"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <rrOperation />
    <el-button class="filter-item" size="mini" type="warning" icon="el-icon-download" @click="crud.doExport">导出</el-button>
  </div>
</template>

<script>
import { queryAll } from "@/api/base/workModel";
import { getClients } from "@/api/plm/project.js";
import { getProcessTypeTree,getProcessTypeDetails } from "@/api/staffAndSalary/pieceWage.js";
import { queryPeoples, getMachine } from "@/api/staffAndSalary/pieceWageStatement.js";
import { header } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import DateRangePicker from "@/components/DateRangePicker";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import log from 'loglevel';
export default {
  components: { rrOperation, DateRangePicker, Treeselect },
  mixins: [header()],
  data() {
    return {
      workGroupOptions: [],
      groupTypeOptions: [],
      customersOptions: [],
      modelOption: [],
      peoplesOptions: []
    };
  },
  watch: {
    "query.processTypeId"(val) {
      this.queryProcessByGrouptype(val);
      this.crud.toQuery();
    },
    "query.date"(val) {
      if (val) {
        this.crud.query.startDate = val[0];
        this.crud.query.endDate = val[1];
      } else {
        this.crud.query.startDate = null;
        this.crud.query.endDate = null;
      }
      this.crud.toQuery();
    },
  },
  created() {
    this.getWorkGroup();
    this.getCustomer();
    this.queryModelAll();
    this.queryPeoples();
    this.getMachine()
  },
  methods: {
    //工艺类别下拉框
    async getWorkGroup() {
      const res = await getProcessTypeTree();
      if (res.success) {
        this.workGroupOptions = res.data.content;
      }
    },
    //工艺下拉框
    async queryProcessByGrouptype(value) {
      this.$set(this.crud.query, "processId", null);
      this.groupTypeOptions = [];
      if (value) {
        const res = await getProcessTypeDetails(value);
        if (res.success) {
          this.groupTypeOptions = res.data.content;
        }
      }
    },
    // 请求客户数据
    async getCustomer() {
      const res = await getClients();
      if (res.success) {
        this.customersOptions = res.data.content;
      }
    },
    // 获取产品类型
    async queryModelAll() {
      const res = await queryAll();
      if (res.success) {
        this.modelOption = res.data.content;
      }
    },
    async queryPeoples() {
      const res = await queryPeoples();
      if (res.success) {
        const arr = []
        res.data.content.forEach(item=>{
          const repetition =  arr.find(el=>el.staffId == item.staffId)
          if(repetition == undefined){
            arr.push(item)
          }
        })
        this.peoplesOptions = arr
      }
    },
    async getMachine(){
      const res = await getMachine()
      if(res.success){
        this.machineList = res.data.content
      }
    }
  },
};
</script>
<style scope>
.treeselectCustom .vue-treeselect__control {
  height: 30.5px;
}

.treeselectCustom .vue-treeselect__placeholder {
  line-height: 30.5px;
}
</style>
