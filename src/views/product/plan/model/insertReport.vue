<template>
  <div>
    <el-dialog
      title="插单报告"
      :visible.sync="show"
      width="1350px"
      :close-on-click-modal="false"
      @before-close="close"
    >
      <el-table
        :data="tableData"
        border
        :row-class-name="tableRowClassName"
        style="width: 100%"
      >
        <template v-for="(item, index) in tableColumn">
          <el-table-column
            :key="index"
            :prop="item.value"
            :label="item.label"
            align="center"
            :show-overflow-tooltip="true"
          />
        </template>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button @click="revocation">撤销</el-button>
        <el-button v-if="mainPlan" type="primary" @click="issue">下发</el-button>
      </span>
    </el-dialog>

  </div>
</template>

<script>
export default {
  props: {
    tableData: {
      type: Array,
      required: true
    },
    reportShow: {
      type: Boolean,
      required: true
    },
    mainPlan: {
      type: Boolean,
      required: true
    }

  },
  data() {
    return {
      tableColumn: [
        { label: '工单号', value: 'workCode' },
        { label: '交货时间', value: 'deliveryTime' },
        { label: '成品名称', value: 'prodName' },
        { label: '成品尺寸', value: 'prodSpec' },
        { label: '部件名称', value: 'partName' },
        { label: '工艺描述', value: 'processName' },
        { label: '设备名称', value: 'machName' },
        { label: '任务数', value: 'number' },
        { label: '原开始时间', value: 'oldStart' },
        { label: '原结束时间', value: 'oldEnd' },
        { label: '新开始时间', value: 'newStart' },
        { label: '新结束时间', value: 'newEnd' },
        { label: '时差', value: 'diff' }
      ]
    }
  },
  computed: {
    show: {
      get() {
        return this.reportShow
      },
      set(val) {
        this.$emit('update:reportShow', val)
      }
    },
    mainPlanShow: {
      get() {
        return this.mainPlan
      },
      set(val) {
        this.$emit('update:mainPlan', val)
      }
    }
  },
  methods: {
    // 撤销
    revocation() {
      this.$emit('cancelCharge')
    },
    // 下发
    issue() {
      this.$emit('savecharge')
    },
    // 关闭
    close() {
      this.show = false
      this.mainPlanShow = false
    },
    tableRowClassName({ row, rowIndex }) {
      if (row.tag === 0) {
        return 'warning-row'
      } else {
        return ''
      }
    }
  }
}
</script>

<style>
.el-table .warning-row {
    background:#f0f9eb;
}
</style>
