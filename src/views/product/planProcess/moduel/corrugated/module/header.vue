<template>
  <div v-if="crud.props.searchToggle">
    <el-select
      v-model="query.hasPlan"
      placeholder="是否排入"
      class="filter-item"
      style="width:112px"
    >
      <el-option
        v-for="item in hasPlanOption"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-select
      v-model="query.modelId"
      size="small"
      clearable
      style="width:130px"
      placeholder="成品类型"
      class="filter-item"
      @change="crud.toQuery"
    >
      <el-option
        v-for="item in modelOption"
        :key="item.id"
        :label="item.name"
        :value="item.id"
      />
    </el-select>
    <el-select
      v-model="query.preProduceState"
      size="small"
      clearable
      style="width:130px"
      placeholder="上道生产状态"
      class="filter-item"
      @change="preProduceStateChange"
    >
      <el-option
        v-for="(item,index) in duceState"
        :key="index"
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
    <el-select
      v-model="delay"
      class="filter-item"
      :disabled="query.hasPlan === '0' "
      clearable
      placeholder="预警筛选"
      style="width:130px"
    >
      <el-option
        v-for="item in delayOptions "
        :key="item.value"
        :label="item.label"
        :value="item.value"
      >
        <el-tooltip
          class="item"
          effect="dark"
          :content="item.value === '1' ? delayTips : paradoxTips"
          placement="left-end"
        >
          <span>{{ item.label }}</span>
        </el-tooltip>
      </el-option>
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
    <el-select v-model="query.processTypeId" clearable filterable placeholder="工艺类型"
      class="filter-item">
      <el-option v-for="item in processTypeIdOption" :key="item.id" :label="item.name" :value="item.id" />
    </el-select>
    <el-input
      v-model="query.blurry"
      clearable
      size="small"
      placeholder="工单,订单号,成品名搜索"
      style="width: 160px;"
      class="filter-item"
      @keyup.enter.native="crud.toQuery"
    />
    <rrOperation @beforeReset="$emit('beforeReset')" :formData="tableColumn"/>
  </div>
</template>

<script>
import { initData } from '@/api/data'
import { header } from '@crud/crud'
import { queryAll } from '@/api/base/workModel'
import rrOperation from '@crud/RR.operation'
export default {
  components: { rrOperation },
  mixins: [header()],
  props: {
    permission: {
      type: Object,
      required: true
    },
    duceState: {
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
      // 排入选项
      hasPlanOption: [
        {
          value: '0',
          label: '未排入'
        },
        {
          value: '1',
          label: '已排入'
        },
        {
          value: '2',
          label: '已提交'
        }
      ],
      hasPlanDosc: '1',
      // 成品类型选项
      modelOption: [],
      // 延误和悖论
      delay: '',
      delayOptions: [
        {
          label: '延误',
          value: '1'
        },
        {
          label: '悖论',
          value: '0'
        }
      ],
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
      paradoxTips: '开始时间早于上一道工艺的结束时间',
      processTypeIdOption:[]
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
    },
    'crud.query.hasPlan'(val) {
      this.hasPlanDosc = val
    }
  },
  mounted() {
    this.queryModelAll()
    this.getProcessTypeIdOption()
  },
  methods: {
    saveColumn(data) {
      this.$parent.saveColumn(data);
    },
    async getProcessTypeIdOption () {
      const params = {
        current: 0,
        size: 9999,
        sort: ['id,desc'],
        enabled: true,
        workGroupEnum:'CORRUGATED'
      }
      const url = '/base/process-type/workGroup'
      const res = await initData(url, params)
      if (res.success) {
        this.processTypeIdOption = res.data.content
      }
    },
    // 获取成品类型
    async queryModelAll() {
      const res = await queryAll()
      if (res.success) {
        this.modelOption = res.data.content
      }
    },
    hasPlanChange(val) {
      if (val !== '0' && !this.crud.query.machId) {
        console.log('000')
        this.crud.params.flag = 1
        this.crud.data = []
      }
      this.crud.query.hasPlan = val
    },
    preProduceStateChange(val) {
      if (val) {
        this.crud.params.size = 9999
      } else {
        this.crud.params.size = 50
      }
      this.crud.toQuery()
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
