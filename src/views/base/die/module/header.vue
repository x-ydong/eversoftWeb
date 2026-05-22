<template>
  <div
    v-if="crud.props.searchToggle"
  >
    <el-select v-model="query.customerId" clearable filterable placeholder="请选择客户" class="filter-item" @visible-change="queryCus($event)">
      <el-option
        v-for="item in customers"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-select v-model="dateType" class="filter-item" placeholder="请选择日期类型" style="width:170px">
      <el-option
        v-for="item in dateOptions "
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <date-range-picker v-model="date" class="date-item" />
    <el-select v-model="query.enabled" clearable size="small" placeholder="状态" class="filter-item" style="width: 90px" @change="crud.toQuery">
      <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>
    <el-select v-model="query.scrap" clearable size="small" placeholder="是否报废" class="filter-item" style="width: 100px" @change="crud.toQuery">
      <el-option v-for="item in scrapOptions" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>
    <el-input v-model="query.blurry" clearable size="small" placeholder="请输入搜索内容" style="width: 200px;" class="filter-item" @keyup.enter.native="crud.toQuery" />
    <rrOperation :formData="tableColumn"/>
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
    customers: {
      type: Array,
      required: true
    },
    tableColumn: {
      type: Array,
      default: () => []
    },
  },
  data() {
    return {
      date: '',
      // 日期类型标识--0:创建 1：近期
      dateType: 0,
      dateOptions: [
        { value: 0,
          label: '按创建日期查询' },
        { value: 1,
          label: '按近期使用时间查询' }
      ],
      // 状态选项
      options: [
        {
          value: 1,
          label: '启用'
        },
        {
          value: 0,
          label: '禁用'
        }
      ],
      scrapOptions: [
        {
          value: true,
          label: '是'
        },
        {
          value: false,
          label: '否'
        }
      ],
      timeout: null
    }
  },
  watch: {
    // 监听日期选择
    date(val) {
      this.dateType === 0 ? this.$set(this.query, 'gmtCreate', val) : this.$set(this.query, 'lastUseCreate', val)
    },
    // 监听日期类型
    dateType(val) {
      // 如果以选择日期，改变日期类型
      if (this.date !== '' && this.date !== 'null') {
        // 清除query对象中已存在的字段
        this.query.gmtCreate ? this.$delete(this.query, 'gmtCreate') : this.query.lastUseCreate ? this.$delete(this.query, 'lastUseCreate') : ''
        // 重新添加新的键值对
        val === 0 ? this.$set(this.query, 'gmtCreate', this.date) : this.$set(this.query, 'lastUseCreate', this.date)
      }
    }
  },
  methods: {
    saveColumn(data) {
      this.$parent.saveColumn(data);
    },
    // 打开客户选择下拉框事件
    queryCus(e) {
      if (e) {
        const params = {
          current: 0,
          size: 9999,
          sort: ['id,desc']
        }
        this.$parent.getCustomer(params)
      }
    }

  }

}
</script>
