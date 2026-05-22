<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader :permission="permission" />
      <crudOperation :permission="permission">
        <template slot="right">
          <el-button
            class="filter-item"
            size="mini"
            style="paddingTop:8px"
            type="success"
            @click="showMaterialTask"
          >任务条数：{{ taskNumber }}</el-button>
        </template>
      </crudOperation>
    </div>
    <!-- 表格列控制组件 -->
    <columnEditor :table-column="tableColumn" />
    <!--表格渲染-->
    <el-table ref="table" v-loading="crud.loading" :data="crud.data" style="width: 100%;" @select-all="tableSelect" @select="tableSelect">
      <el-table-column type="selection" />
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width < 50 ? 50 : item.width"
          align="center"
          :fixed="item.field === 'enabled' ? 'right' : false"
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
      <el-table-column label="操作" width="130px" align="center" fixed="right">
        <template slot-scope="scope">
          <el-button
            v-permission="['admin', 'mrp:edit']"
            type="primary"
            icon="el-icon-edit"
            @click="handleShowForm(scope.row)"
          >
            编辑
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <!--表单渲染-->
    <eForm v-if="showForm" :show-m-p.sync="showForm" :detail="formDetail" @refresh="refresh" />
    <!-- 物料需求任务 -->
    <template v-if="isShowMt">
      <material-task :is-show-mt.sync="isShowMt" :no-del="false" :is-mrp="isMrp" @refresh="refresh" />
    </template>

  </div>
</template>

<script>
import columnEditor from '@/components/ColumnEditor'
import crudMrp from '@/api/req/mrp'
import eHeader from './module/header'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import MaterialTask from '@/components/MaterialTask'
import eForm from '@/components/MaterialTask/module/form'

export default {
  name: 'MRP',
  components: {
    columnEditor,
    eHeader,
    eForm,
    crudOperation,
    pagination,
    MaterialTask
  },
  cruds() {
    return CRUD({
      title: '档案',
      url: '/mes/mrp/mrp',
      sort: ['id,desc'],
      crudMethod: { ...crudMrp }
    })
  },
  mixins: [presenter()],
  data() {
    return {
      // 显隐物料需求任务
      isShowMt: false,
      // 显隐表单
      showForm: false,
      formDetail: [],
      // 任务条数
      taskNumber: '',
      tableColumn: [],
      permission: {
        add: ['admin', 'mrp:add'],
        edit: ['admin', 'mrp:edit'],
        del: ['admin', 'mrp:del']
      },
      isMrp: true,
      tableSelected: []
    }
  },
  created() {
    this.getTableColumn()
    this.getTaskNumber()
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
      crudMrp.getMterialPlanTable().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content
        }
      })
    },
    // 获取任务条数
    async getTaskNumber() {
      const res = await crudMrp.getTaskNumber()
      if (res.success) {
        this.taskNumber = res.data.content || '-'
      }
    },
    // 点击任务条数
    showMaterialTask() {
      this.isShowMt = true
    },
    // 点击编辑
    async handleShowForm(row) {
      const res = await crudMrp.getDetailByid(row.id)
      if (res.success) {
        this.formDetail = res.data.content
      }
      this.showForm = true
    },
    // 表单提交后刷新表格
    refresh() {
      console.log(1212)

      this.crud.refresh()
      this.getTaskNumber()
    },
    tableSelect(selection) {
      this.tableSelected = selection
    }
  }
}
</script>

<style  lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}

::v-deep .el-table__header {
  .cell {
    min-width: 40px;
    word-break: keep-all;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
</style>
