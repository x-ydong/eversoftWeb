<template>
  <div v-if="crud.props.searchToggle">
    <el-select
      v-model="query.businessEnum"
      clearable
      size="small"
      placeholder="工单类型"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in businessType"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <date-range-picker v-model="query.gmtCreate" class="date-item" />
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
import EnumInterface from "@/api/enum";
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
      businessType: []
    }
  },
  created(){
    this.getSheetType()
  },
  methods: {
    // 工单类型
    getSheetType() {
      EnumInterface.workType().then((res) => {
        if (res.success) {
          this.businessType = this.initArray(res.data);
        }
      });
    },
    initArray(data) {
      const e = data;
      const list = [];
      for (const key in e) {
        const obj = {};
        obj.value = key;
        obj.label = e[key] + "工单";
        list.push(obj);
      }
      return list;
    },
  },
}
</script>
