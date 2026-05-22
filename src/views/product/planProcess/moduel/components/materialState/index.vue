<template>
  <div class="schedule">
    <el-dialog
      title="到料状态"
      :visible.sync="show"
      width="1200px"
      :close-on-click-modal="true"
    >
      <!--工具栏-->
      <div class="head-container stateCon">
        <eHeader />
        <columnEditor
          slot="planTableColumn"
          :table-column="tableColumn"
          icon="el-icon-s-tools"
        />
      </div>

      <el-table
        ref="table"
        v-loading="crud.loading"
        border
        height="500"
        :data="crud.data"
      >
        <template v-for="(item,index) in tableColumn">
          <el-table-column
            :key="index"
            align="center"
            :width="item.width"
            show-overflow-tooltip
            :label="item.title"
            :prop="item.field"
          />
        </template>
      </el-table>
      <pagination />
    </el-dialog>
  </div>
</template>

<script>
import eHeader from './header'
import CRUD, { presenter, header, crud } from '@crud/crud'
import pagination from '@crud/Pagination'
import columnEditor from '@/components/ColumnEditor'
import {
  materialStateColumn
} from '@/api/production/plan'
export default {
  name: 'BackBills',
  components: {
    eHeader,
    pagination,
    columnEditor
  },
  mixins: [presenter(), header(), crud()],
  props: {
    showScheduleReport: {
      type: Boolean,
      required: true
    },
    workGroup: {
      type: String
    },
    tableSelected: {
      type: Array
    }
  },
  cruds() {
    return CRUD({
      title: '到料状态',
      url: '/mes/work-plan/arriveMaterial'
    })
  },
  data() {
    return {
      tableColumn: []
    }
  },
  computed: {
    show: {
      get() {
        return this.showScheduleReport
      },
      set(val) {
        this.$emit('update:showScheduleReport', val)
      }
    }
  },
  created() {
    this.getTableColumn()
  },
  methods: {
    // 在请求之前把参数放进去
    [CRUD.HOOK.beforeRefresh](crud) {
      crud.query.workGroup = this.workGroup
      const arr = this.tableSelected.map(item => {
        return item.workId
      })
      crud.query.workIds = arr
    },
    async getTableColumn() {
      const res = await materialStateColumn()
      if (res.success) {
        this.tableColumn = res.data.content
      }
    }
  }
}
</script>
<style lang="scss" scoped>
  .stateCon{
    ::v-deep .comp_btn{
      top: -59.5px;
      right: 545px;
    }
  }
</style>
