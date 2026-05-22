<template>
  <div v-if="crud.props.searchToggle">
    <el-select
      v-model="query.processId"
      placeholder="工艺选择"
      class="filter-item"
      style="width:120px"
      clearable
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in bindProcess"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      />
    </el-select>
    <el-select
      v-model="query.hasPlan"
      placeholder="是否分配"
      class="filter-item"
      style="width:112px"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in hasPlanOption"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-select
      v-model="query.bindPeopleId"
      placeholder="组装工"
      class="filter-item"
      style="width:112px"
      clearable
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in bindPeoples"
        :key="item.id"
        :label="item.username"
        :value="item.id"
      />
    </el-select>
    <el-select
      v-model="query.produceState"
      size="small"
      clearable
      style="width:130px"
      placeholder="生产状态"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in produceState"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <!-- 状态筛选 -->
    <el-select
      v-model="query.emergState"
      size="small"
      clearable
      style="width:90px"
      placeholder="状态"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in stateOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-date-picker
      v-model="query.gmtCreate"
      class="filter-item"
      type="datetimerange"
      style="vertical-align: top;height:31px"
      range-separator="至"
      start-placeholder="开始时间"
      end-placeholder="结束时间"
      value-format="yyyy-MM-dd HH:mm:ss"
      @change="crud.toQuery"
    />
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="组装单号、工艺名称搜索"
      style="width: 160px;"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <rrOperation @beforeReset="$emit('beforeReset')" />
  </div>
</template>

<script>
import { header } from '@crud/crud'
import { queryAll, getProduceState } from '@/api/base/workModel'
import rrOperation from '@crud/RR.operation'
export default {
  components: { rrOperation },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true
    },
    bindPeoples: {
      type: Array,
      required: true
    },
    bindProcess: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      // 排入选项
      hasPlanOption: [
        {
          value: '0',
          label: '未分配'
        },
        {
          value: '1',
          label: '已分配'
        }
      ],
      // 成品类型选项
      modelOption: [],
      produceState: [],
      // 延误和悖论
      delay: '',
      stateOptions: [
        {
          label: '正常',
          value: 'NORMAL'
        },
        {
          label: '加急',
          value: 'URGENT'
        },
        {
          label: '挂起',
          value: 'STOP'
        }
      ],
      // 延误提示
      delayTips: '极限时间早于当前时间',
      // 悖论提示
      paradoxTips: '开始时间早于上一道工艺的结束时间'
    }
  },
  watch: {
    delay(val) {
      if (val === '1') {
        this.query.delay = true
        this.query.paradox = null
      } else if (val === '0') {
        this.query.delay = null
        this.query.paradox = true
      } else {
        this.query.delay = null
        this.query.paradox = null
      }
      this.crud.toQuery()
    }
  },
  mounted() {
    this.queryModelAll()
    this.getState()
  },
  methods: {
    // 获取成品类型
    async queryModelAll() {
      const res = await queryAll()
      if (res.success) {
        this.modelOption = res.data.content
      }
    },
    // 获取生产状态
    async getState() {
      const res = await getProduceState()
      if (res.success) {
        const arr = []
        Object.keys(res.data).forEach(key => {
          arr.push({
            label: res.data[key],
            value: key
          })
        })
        this.produceState = arr
      }
    }

  }

}
</script>

<style lang='scss' scoped>
::v-deep .el-range-input {
  height: 29px !important;
  line-height: 29px !important;
}
</style>
