<template>
  <div>
    <treeselect
      v-model="query.deptId"
      class="treeSelect"
      :options="depts"
      placeholder="选择部门"
      @input="crud.toQuery()"
    />
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="姓名,工号,职务"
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
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
export default {
  components: { rrOperation, Treeselect },
  mixins: [header()],
  props: {
    depts: {
      type: Array
    }
  },
  data() {
    return {
      salaryTypeOption: [
        { label: "计时", value: "0" },
        { label: "计件", value: "1" }
      ]
    };
  }
};
</script>
<style lang="scss" scoped>
.treeSelect {
  width: 178px;
  display: inline-block;
  vertical-align: -5px;
  ::v-deep .vue-treeselect__control {
    height: 28px;
    line-height: 28px;
  }
  ::v-deep .vue-treeselect__placeholder {
    line-height: 28px;
  }
  ::v-deep .vue-treeselect__single-value {
    line-height: 28px;
  }
}
</style>
