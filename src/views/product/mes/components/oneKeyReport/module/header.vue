<template>
  <div>
    <el-select
      v-model="query.machId"
      class="filter-item"
      placeholder="请选择机台"
      @change="machIdChange"
    >
      <el-option
        v-for="item in machineList"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      />
    </el-select>
    <el-select
      v-model="query.peoples"
      class="filter-item"
      multiple
      placeholder="请选择操作人"
    >
      <el-option
        v-for="item in peopleList"
        :key="item.id"
        :label="item.username"
        :value="item.id"
      />
    </el-select>
    <!-- <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="综合搜索"
      style="width: 200px"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    /> -->
    <rrOperation />
  </div>
</template>

<script>
import { header } from "@crud/crud";
import rrOperation from "@crud/RR.operation2";
import DateRangePicker from "@/components/DateRangePicker";
import { initData } from "@/api/data";
import { queryPrintType } from "@/api/enum";
export default {
  components: { rrOperation, DateRangePicker },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true,
    },
    machineList: {
      type: Array,
    },
    machId: {
      type: String,
    },
  },
  data() {
    return {
      peopleList: [],
    };
  },
  created() {
    this.machIdChange(this.machId);
  },
  methods: {
    machIdChange(value) {
      this.crud.query.peoples = [];
      this.crud.toQuery();
      this.getPeople(value);
    },
    async getPeople(machId) {
      this.peopleList = [];
      let url = "";
      switch (this.crud.query.workGroupEnum) {
        case "PREPRESS":
          url = "mes/plan-pre/prePeoples";
          break;
        case "CUTTING":
          url = "mes/plan-cut/cutPeoples";
          break;
        case "CORRUGATED":
          url = "mes/plan-cut/cutPeoples";
          break;
        case "PRINT":
          url = "mes/plan-print/printPeoples";
          break;
        case "POSTPRINT":
          url = "mes/plan-after/afterPeoples";
          break;
        case "FORMING":
          url = "mes/plan-after/afterPeoples";
          break;
      }
      const res = await initData(url, { machId });
      if (res.success) {
        this.peopleList = res.data.content;
      }
    },
  },
};
</script>
