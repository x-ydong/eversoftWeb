<template>
  <div class="cut-workrecord-header">
    <!-- 成品类型 -->
    <el-select
      v-model="query.modelId"
      clearable
      size="mini"
      placeholder="成品类型"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in workmodelTypes"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      />
    </el-select>
    <div class="time-label">报工时间：</div>
    <date-range-picker
      v-model="query.gmtCreate"
      size="mini"
      class="date-item"
    />
    <!-- 报工人 -->
    <el-select
      v-model="query.peopleId"
      clearable
      size="mini"
      placeholder="报工人"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in platePeople"
        :key="item.id"
        :label="item.username"
        :value="item.id"
      />
    </el-select>
    <!-- 制版方式 -->
    <el-select
      v-model="query.plateId"
      clearable
      size="mini"
      placeholder="制版方式"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in plateTypeOptions"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      />
    </el-select>
    <el-input
      v-model="query.blurry"
      clearable
      size="mini"
      placeholder="请输入搜索内容"
      style="width: 200px;"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <el-button
      class="filter-item btn-item"
      icon="el-icon-search"
      size="mini"
      @click="crud.toQuery"
    >搜索</el-button>
    <el-button
      v-if="crud.optShow.reset"
      class="filter-item btn-item"
      size="mini"
      icon="el-icon-refresh-left"
      @click="crud.resetQuery()"
    >重置</el-button>

    <el-button
      v-if="crud.optShow.download"
      :loading="crud.downloadLoading"
      :disabled="!crud.data.length"
      class="filter-item btn-item"
      size="mini"
      icon="el-icon-download"
      @click="crud.doExport"
    >导出</el-button>
    <div class="column-block">
      <columnEditor :table-column="tableColumn" />
    </div>
  </div>
</template>

<script>
import { header } from '@crud/crud'
import DateRangePicker from '@/components/DateRangePicker'
import columnEditor from '@/components/ColumnEditor'

export default {
  components: { DateRangePicker, columnEditor },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true
    },
    // 成品类型
    workmodelTypes: {
      type: Array,
      required: true,
      default() {
        return []
      }
    },
    // 报工人
    platePeople: {
      type: Array,
      required: true,
      default() {
        return []
      }
    },
    // 制版方式
    plateTypeOptions: {
      type: Array,
      required: true,
      default() {
        return []
      }
    },
    tableColumn: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      // date: '',
      // // 日期类型标识--0:创建 1：交货时间
      // dateType: 0,
      // dateOptions: [
      //   { value: 0, label: '报工开始时间' },
      //   { value: 1, label: '报工结束时间' }
      // ],
      label: ''
    }
  },
  watch: {
    // 监听日期
    'query.gmtCreate': {
      handler(newval) {
        if (newval instanceof Array && newval.length > 0) this.crud.refresh()
        if (newval === null) this.crud.refresh()
      }
    }
    // 监听日期选择
    // date(val) {
    //   this.dateType === 0
    //     ? this.$set(this.query, 'gmtCreate', val)
    //     : this.$set(this.query, 'delivery', val)
    // },
    // // 监听日期类型
    // dateType(val) {
    //   // 如果以选择日期，改变日期类型
    //   if (this.date !== '' && this.date !== 'null') {
    //     // 清除query对象中已存在的字段
    //     this.query.gmtCreate
    //       ? this.$delete(this.query, 'gmtCreate')
    //       : this.query.delivery
    //       ? this.$delete(this.query, 'delivery')
    //       : ''
    //     // 重新添加新的键值对
    //     val === 0
    //       ? this.$set(this.query, 'gmtCreate', this.date)
    //       : this.$set(this.query, 'delivery', this.date)
    //   }
    // }
  },
  methods: {}
}
</script>

<style lang="scss" scoped>
.cut-workrecord-header {
  display: flex;
  .time-label {
    padding: 0.06rem 0 0 0.05rem;
    color: #606266;
    font-family: sans-serif;
    min-width: 75px;
  }
  .date-item {
    margin-right: 3px;
  }
  .btn-item {
    padding: 6px 10px;
  }
  .column-block {
    position: relative;
    width: 46px;
    height: 2px;
  }
}
::v-deep .comp {
  width: 10px;
  .comp_btn {
    top: 0;
    right: -34px;
    padding: 8px 15px 8px;
  }
}
</style>
