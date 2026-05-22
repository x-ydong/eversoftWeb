<template>
  <el-dialog title="物料需求任务" :visible.sync="show" width="80%" :close-on-click-modal="true">
    <div class="app-container">
      <!--工具栏-->
      <div class="head-container">
        <eHeader :permission="permission" :customers="customers" />
        <crudOperation :permission="permission">
          <template slot="right">
            <el-button
              v-permission="permission.add"
              class="filter-item"
              size="mini"
              style="paddingTop:8px"
              type="primary"
              :disabled="selectedTask.length === 0"
              @click="showMpHandler"
            >开单</el-button>
            <el-button
              class="filter-item"
              size="mini"
              type="primary"
              :disabled="selectedTask.length === 0"
              @click="showMaterialState = true"
            >到料状态
            </el-button>
          </template>

        </crudOperation>
      </div>
      <!-- 表格列控制组件 -->
      <columnEditor :table-column="tableColumn" />
      <!--表格渲染-->
      <el-table
        ref="table"
        v-loading="crud.loading"
        :data="crud.data"
        style="width: 100%;"
        @selection-change="selectionChangeHandler"
      >
        <el-table-column type="selection" :selectable="handleSelectable" />
        <template v-for="(item, index) in tableColumn">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            :width="item.width < 50 ? 50 : item.width"
            align="center"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="scope">
              <span v-cellwidth="item.width">{{ scope.row[scope.column.property] }}</span>
            </template>
          </el-table-column>
        </template>
        <!-- 弥补列数的空列 -->
        <el-table-column />
        <!--   编辑与删除   -->
        <el-table-column v-if="noDel" label="操作" width="100px" align="center" fixed="right">
          <template slot-scope="scope">
            <tableBtns
              class="table-btns"
              :data="scope.row"
              :permission="permission"
              :show-edit="false"
              del-title="作废"
              del-msg="确定要作废本数据吗？"
            />
          </template>
        </el-table-column>
      </el-table>
      <!--分页组件-->
      <pagination />
      <!--表单渲染-->
      <eForm v-if="showMP" :show-m-p.sync="showMP" :detail="detail" @refresh="refresh" />
      <!-- 到料状态 -->
      <template v-if="showMaterialState">
        <materialState :table-selected="selectedTask" :show-schedule-report.sync="showMaterialState" />
      </template>
    </div>
  </el-dialog>
</template>

<script>
import materialState from './module/materialState'
import { initData } from '@/api/data'
import columnEditor from '@/components/ColumnEditor'
import crudTask from '@/api/req/mrp/task'
import eHeader from './module/header'
import eForm from './module/form'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import tableBtns from './module/tableBtns'

export default {
  name: 'MaterialTask',
  components: {
    columnEditor,
    eHeader,
    eForm,
    crudOperation,
    pagination,
    tableBtns,
    materialState
  },
  props: {
    isShowMt: {
      type: Boolean,
      required: true
    },
    isMrp: {
      type: Boolean,
      default: false
    },
    // 是否显示作废
    noDel: {
      type: Boolean,
      default: true
    },
    tableSelected: {
      type: Array
    },
    workGroup: {
      type: String
    }
  },
  cruds() {
    return CRUD({
      title: '档案',
      url: '/mes/mrp/mrpTasks/v2',
      sort: ['id,desc'],
      idField: 'workMaterialId',
      crudMethod: { ...crudTask },
      query: {
        workState: [0, 1],
        states: 0
      }
    })
  },
  mixins: [presenter()],
  data() {
    return {
      // 获取的客户信息
      customers: [],
      // 表格勾选
      selectedTask: [],
      // 详情
      detail: [],
      tableColumn: [],
      permission: {
        add: ['admin', 'mrp:add'],
        edit: ['admin', 'mrp:edit'],
        del: ['admin', 'mrp:del']
      },
      // 显隐表单
      showMP: false,
      // 显隐物料需求
      showMaterialState: false
    }
  },
  computed: {
    show: {
      get() {
        return this.isShowMt
      },
      set(val) {
        this.$emit('update:isShowMt', val)
      }
    }
  },
  created() {
    this.getTableColumn()
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true
    }
  },
  methods: {
    /* 请求数据之前  */
    [CRUD.HOOK.beforeRefresh](crud, form) {
      if (this.workGroup) {
        crud.query.workGroup = this.workGroup
      }
      // if (this.isMrp) {
      //   this.crud.query.states = 0
      // } else {
      //   this.crud.query.states = ''
      // }
      if (this.tableSelected) {
        const arr = []
        this.tableSelected.forEach(item => {
          arr.push(item.id)
        })
        crud.query.planIds = arr
      }
    },
    // 请求客户数据
    getCustomer(query) {
      const cusUrl = '/base/customer'
      initData(cusUrl, query).then(res => {
        if (res.success) {
          this.customers = res.data.content
        }
      })
    },
    // 获取表格列配置数据
    getTableColumn() {
      crudTask.getTaskTableColumn().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content
        }
      })
    },
    // 是否禁用勾选
    handleSelectable(row) {
      if (row.demandCode) {
        return false
      } else {
        return true
      }
    },
    // 表格勾选
    selectionChangeHandler(val) {
      this.selectedTask = val
    },
    // 任务开单
    async showMpHandler() {
      let flag = true
      this.selectedTask.some(item => {
        if (item.workCode !== this.selectedTask[0].workCode) {
          flag = false
          return true
        }
      })
      if (!flag) {
        this.$message({
          message: '工单号不一致!',
          type: 'warning'
        })
        return
      }
      const res = await crudTask.taskToDetail(this.selectedTask)
      if (res.success) {
        this.detail = res.data.content
        this.showMP = true
      }
    },
    // 开单保存后刷新
    refresh() {
      this.crud.refresh()
      this.$emit('refresh')
    }

  }
}
</script>

<style lang="scss" scoped>
::v-deep .el-dialog__body {
  padding: 0;
  background-color: #f0f0f0;
}

::v-deep .el-dialog__header {
  background-color: #f0f0f0;
}

::v-deep .el-table__header-wrapper {
  border: 1px solid #ccc;
  border-bottom: none;
}

::v-deep .el-table__body-wrapper {
  border: 1px solid #ccc;
  border-top: none;
}

::v-deep .el-table__fixed-right {
  border-top: 1px solid #ccc;
  border-right: 1px solid #ccc;
}

::v-deep .table-btns {
  .el-button {
    padding: 7px 6px;
  }
}
</style>
