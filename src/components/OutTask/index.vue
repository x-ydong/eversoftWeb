<template>
  <el-dialog
    title="外协需求任务"
    :visible.sync="show"
    width="80%"
    :close-on-click-modal="true"
  >
    <div class="app-container">
      <!--工具栏-->
      <div class="head-container">
        <eHeader :permission="permission" />
        <crudOperation :permission="permission">
          <el-button
            slot="right"
            v-permission="permission.add"
            class="filter-item"
            size="mini"
            style="paddingTop:8px"
            type="primary"
            :disabled="selectedTask.length === 0"
            @click="showOutFormHandler"
          >开单</el-button>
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
            :width="item.width < 50 ? 50 : item.width "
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
        <el-table-column
          label="操作"
          width="100px"
          align="center"
          fixed="right"
        >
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
      <eForm v-if="showOutForm" :show-out-form.sync="showOutForm" :detail="detail" @refresh="refresh" />
    </div>
  </el-dialog>
</template>

<script>
import columnEditor from '@/components/ColumnEditor'
import crudTask from '@/api/req/outPlan/task'
import eHeader from './module/header'
import eForm from './module/form'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import tableBtns from './module/tableBtns'

export default {
  name: 'OutTask',
  components: {
    columnEditor,
    eHeader,
    eForm,
    crudOperation,
    pagination,
    tableBtns
  },
  props: {
    isShowOt: {
      type: Boolean,
      required: true
    }
  },
  cruds() {
    return CRUD({
      title: '档案',
      url: `/mes/orp/taskListAll`,
      sort: ['id,desc'],
      idField: 'taskId',
      crudMethod: { ...crudTask },
      query: {
        selectByDeliver: true
      }
    })
  },
  mixins: [presenter()],
  data() {
    return {
      // 表格勾选
      selectedTask: [],
      // 详情
      detail: [],
      tableColumn: [],
      permission: {
        add: ['admin', 'outPlan:add'],
        edit: ['admin', 'outPlan:edit'],
        del: ['admin', 'outPlan:del']
      },
      // 显隐表单
      showOutForm: false
    }
  },
  computed: {
    show: {
      get() {
        return this.isShowOt
      },
      set(val) {
        this.$emit('update:isShowOt', val)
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
      if (row.demandNumber) {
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
    async showOutFormHandler() {
      const res = await crudTask.taskToDetail(this.selectedTask)
      if (res.success) {
        this.detail = res.data.content
        this.showOutForm = true
      }
    },
    // 开单保存后刷新
    refresh() {
      this.$emit('refresh')
      this.crud.refresh()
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
