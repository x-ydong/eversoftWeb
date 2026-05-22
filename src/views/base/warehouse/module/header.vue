<template>
  <div v-if="crud.props.searchToggle">
    <el-select
      v-model="dateType"
      class="filter-item"
      placeholder="请选择日期类型"
      style="width:170px"
    >
      <el-option
        v-for="item in dateOptions "
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <date-range-picker
      v-model="date"
      class="date-item"
    />
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="请输入搜索内容"
      style="width: 200px;"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <rrOperation :formData="tableColumn"/>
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
    tableColumn: {
      type: Array,
      default: () => []
    },
  },
  data() {
    return {
      date: "",
      // 日期类型标识--0:创建 1：近期
      dateType: 0,
      dateOptions: [
        { value: 0, label: "按创建日期查询" },
        { value: 1, label: "按近期使用时间查询" },
      ],
      // 状态选项
      options: [
        {
          value: 1,
          label: "启用",
        },
        {
          value: 0,
          label: "禁用",
        },
      ],
      timeout: null,
    };
  },
  watch: {
    // 监听日期选择
    date(val) {
      this.dateType === 0
        ? this.$set(this.query, "gmtCreate", val)
        : this.$set(this.query, "lastUseCreate", val);
    },
    // 监听日期类型
    dateType(val) {
      // 如果以选择日期，改变日期类型
      if (this.date !== "" && this.date !== "null") {
        // 清除query对象中已存在的字段
        this.query.gmtCreate
          ? this.$delete(this.query, "gmtCreate")
          : this.query.lastUseCreate
          ? this.$delete(this.query, "lastUseCreate")
          : "";
        // 重新添加新的键值对
        val === 0
          ? this.$set(this.query, "gmtCreate", this.date)
          : this.$set(this.query, "lastUseCreate", this.date);
      }
    },
  },
  methods: {
    saveColumn(data) {
      this.$parent.saveColumn(data);
    },
  },
};
</script>
