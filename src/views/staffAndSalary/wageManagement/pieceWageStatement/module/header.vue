<template>
  <div v-if="crud.props.searchToggle">
    <date-range-picker v-model="query.date" class="date-item" />
    <treeselect
      v-model="query.deptId"
      class="treeSelect"
      :options="depts"
      placeholder="选择部门"
      @input="crud.toQuery"
    />
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="工号,姓名,职务"
      style="width: 200px"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <rrOperation />
    <slot />
  </div>
</template>

<script>
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { header } from "@crud/crud";
import rrOperation from "@crud/RR.operation";
import DateRangePicker from "@/components/DateRangePicker";
import { getDepts } from "@/api/system/dept";

export default {
  components: { rrOperation, DateRangePicker, Treeselect },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      date: [],
      states: [
        { value: "SAVED", label: "保存" },
        { value: "REVIEWED", label: "审核" },
      ],
      groupTypeOptions: [],
      depts: []
    };
  },
  watch: {
    'crud.query.date'(val) {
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
  created(){
    this.loadDepts()
  },
  methods: {
    // 获取部门
    async loadDepts() {
      const res = await getDepts({
        size: 1000,
        current: -1,
      });
      if (res.success) {
        this.depts = res.data.content;
        this.depts.forEach((item) => {
          item.isDisabled = !item.enabled;
          this.getSubDepts(item);
        });
      }
    },
    // 获取下级部门
    getSubDepts(data) {
      const _that = this;
      async function fn(data) {
        if (data.hasChildren) {
          _that.$set(data, "children", []);
          const res = await getDepts({ pid: data.id });
          if (res.success) {
            res.data.content.forEach((item) => data.children.push(item));
            data.children.forEach((item) => fn(item));
          }
        }
      }
      fn(data);
    }
  },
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
