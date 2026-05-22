<template>
  <div
    v-if="crud.props.searchToggle"
  >
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="请输入相关信息"
      style="width: 200px;"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <el-select
      v-model="query.states"
      clearable
      size="small"
      placeholder="开单状态"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in statesOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-select
      v-model="query.materialState"
      clearable
      size="small"
      placeholder="到料状态"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in materialStateOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-select
      v-model="query.workState"
      clearable
      multiple
      size="small"
      placeholder="工单状态"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in workStatesOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-select
      v-model="query.orderByGmtArrive"
      clearable
      size="small"
      placeholder="要求到达时间"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in orderByGmtArriveOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <date-range-picker v-model="query.gmtCreate" class="date-item" @change="crud.toQuery" />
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
    }
  },
  data() {
    return {
      date: [],
      // 开单状态选项
      statesOptions: [
        {
          value: 0,
          label: '未开单'
        },
        {
          value: 1,
          label: '已开单'
        }
      ],
      // 到料状态选项
      materialStateOptions: [
        {
          value: 0,
          label: '未到料'
        },
        {
          value: 1,
          label: '已到料'
        }
      ],
      // 工单状态选项
      workStatesOptions: [
        {
          value: 0,
          label: '正常'
        },
        {
          value: 1,
          label: '挂起'
        },
        {
          value: 2,
          label: '完成'
        }
      ],
      // 要求到达时间
      orderByGmtArriveOptions: [
        {
          value: true,
          label: '到达时间'
        },
        {
          value: false,
          label: '创建时间'
        }
      ]
    }
  }
  // methods: {
  //   dateChange(date) {
  //     if (date) {
  //       this.crud.query.gmtCreate = date
  //     } else {
  //       this.crud.query.gmtCreate = null
  //     }
  //     this.crud.toQuery()
  //   }
  // }

}
</script>
