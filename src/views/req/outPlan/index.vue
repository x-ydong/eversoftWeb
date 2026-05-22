<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader :permission="permission" />
      <crudOperation :permission="permission">
        <el-button
          slot="right"
          class="filter-item"
          size="mini"
          style="paddingTop:8px"
          type="success"
          @click="showMaterialTask"
        >
          任务条数：{{ taskNumber }}
        </el-button>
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
    >
      <el-table-column type="selection" />
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width < 50 ? 50 : item.width "
          align="center"
          :fixed="item.field === 'enabled' ? 'right' : false"
          :show-overflow-tooltip="true"
        >
          <template slot-scope="scope">
            <span v-if="item.field === 'sendStatus' " v-cellwidth="item.width">
              {{ Number(scope.row[scope.column.property]) ? '已发送' : '未发送' }}
            </span>
            <span v-else v-cellwidth="item.width">{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑与删除   -->
      <el-table-column
        label="操作"
        width="130px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <el-button v-permission="['admin','outPlan:edit']" type="primary" icon="el-icon-edit" @click="handleShowForm(scope.row)">
            编辑
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <!--表单渲染-->
    <eForm v-if="showOutForm" :show-out-form.sync="showOutForm" :detail="formDetail" @refresh="refresh" />
    <!-- 物料需求任务 -->
    <template v-if="isShowOt">
      <out-task :is-show-ot.sync="isShowOt" :type="0" @refresh="refresh" />
    </template>
  </div>
</template>

<script>
import columnEditor from '@/components/ColumnEditor'
import crudOutPlan from '@/api/req/outPlan/index'
import eHeader from './module/header'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import OutTask from '@/components/OutTask'
import eForm from '@/components/OutTask/module/form'

export default {
  name: 'OutPlan',
  components: {
    columnEditor,
    eHeader,
    eForm,
    crudOperation,
    pagination,
    OutTask
  },
  cruds() {
    return CRUD({
      title: '档案',
      url: '/mes/orp/orpList',
      sort: ['id,desc'],
      crudMethod: { ...crudOutPlan }
    })
  },
  mixins: [presenter()],

  data() {
    return {
      // 显隐外协任务
      isShowOt: false,
      // 显隐表单
      showOutForm: false,
      formDetail: [],
      // 任务条数
      taskNumber: '',
      tableColumn: [],
      permission: {
        add: ['admin', 'outplan:add'],
        edit: ['admin', 'outplan:edit'],
        del: ['admin', 'outplan:del']
      }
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
      crudOutPlan.getOutPlanTable().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content
        }
      })
    },
    // 获取任务条数
    async getTaskNumber() {
      const res = await crudOutPlan.getTaskNumber()
      if (res.success) {
        this.taskNumber = res.data.content || '-'
      }
    },
    // 点击任务条数
    showMaterialTask() {
      this.isShowOt = true
    },
    // 点击编辑
    async handleShowForm(row) {
      const res = await crudOutPlan.getDetailByid(row.id)
      if (res.success) {
        this.formDetail = res.data.content
      }
      this.showOutForm = true
    },
    // 表单提交后刷新表格
    refresh() {
      this.crud.refresh()
      this.getTaskNumber()
    }
  }
}
</script>

<style  lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>
