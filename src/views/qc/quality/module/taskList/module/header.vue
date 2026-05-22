<template>
  <div class="block">
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="请输入任务相关信息"
      style="width: 200px;"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <!-- 检验类别 -->
    <el-select
      v-model="query.types"
      multiple
      clearable
      placeholder="检验类别"
      class="filter-item"
    >
      <el-option
        v-for="item in typeOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <!-- 质检来源 -->
    <el-select
      v-model="query.sources"
      clearable
      multiple
      placeholder="质检来源"
      class="filter-item"
    >
      <el-option
        v-for="item in sourcesOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>

    <!-- 送检时间 -->
    <el-select
      v-model="dateType"
      class="filter-item"
      placeholder="送检时间"
      style="width:100px"
    >
      <el-option
        v-for="item in dateOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <date-range-picker v-model="date" class="date-item" />
    <rrOperation />
  </div>
</template>

<script>
import { header } from '@crud/crud'
import rrOperation from '@crud/RR.operation'
import DateRangePicker from '@/components/DateRangePicker'
export default {
  components: { rrOperation, DateRangePicker },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true
    },
    // 质检类型
    typeOptions: {
      type: Array,
      required: true,
      default() {
        return []
      }
    },
    // 质检来源
    sourcesOptions: {
      type: Array,
      required: true,
      default() {
        return []
      }
    }
  },

  data() {
    return {
      date: '',
      // 日期类型标识--0:创建 1：交货
      dateType: 0,
      dateOptions: [
        { value: 0, label: '送检时间' },
        { value: 1, label: '交货时间' }
      ],
      timeout: null
    }
  },
  watch: {
    // 监听日期选择
    date(val) {
      this.dateType === 0
        ? this.$set(this.query, 'gmtCreate', val)
        : this.$set(this.query, 'delivery', val)
    },
    // 监听日期类型
    dateType(val) {
      // 如果以选择日期，改变日期类型
      if (this.date !== '' && this.date !== 'null') {
        // 清除query对象中已存在的字段
        this.query.gmtCreate
          ? this.$delete(this.query, 'gmtCreate')
          : this.query.gmtLastUse
            ? this.$delete(this.query, 'delivery')
            : ''
        // 重新添加新的键值对
        val === 0
          ? this.$set(this.query, 'gmtCreate', this.date)
          : this.$set(this.query, 'delivery', this.date)
      }
    }
  }
}
</script>
