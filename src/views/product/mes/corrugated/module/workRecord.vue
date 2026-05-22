<template>
  <div class="cut-workrecord">
    <!-- 标题 -->
    <div class="workrecord-title">
      <span :class="checked==1?'active':''" @click="checked=1">瓦楞报工记录</span>
      /
      <span :class="checked==2?'active':''" @click="checked=2">其他工作量报工记录</span>
    </div>
    <!--工具栏-->
    <div class="head-container">
      <eHeader
        :permission="permission"
        :workmodel-types="workmodelTypes"
        :cut-people="cutPeople"
        :table-column="tableColumn"
      />
      <!-- <crudOperation :permission="permission" :showRightBtn='false'> </crudOperation> -->
    </div>
    <!-- 表格列控制组件 -->
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      fit
      border
      :class="crud.data.length > 9?'tabBeyond tableBody':'tableBody'"
      :data="crud.data"
      max-height="460"
      style="width: 100%;"
      @selection-change="tableSelected"
    >
      <el-table-column type="selection" width="55" />
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          align="center"
          :fixed="item.field === 'enabled' ? 'right' : false"
          :show-overflow-tooltip="true"
        >
          <template slot-scope="scope">
            <span v-if="scope.column.property === 'deputyPeopleNames'">
              <span v-for="it in scope.row[scope.column.property]" :key="it">
                {{ it }}</span>
            </span>
            <span v-else>{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
      </template>
      <el-table-column
        fixed="right"
        label="操作"
        align="center"
        width="130"
        v-if="checked == 1"
      >
        <template slot-scope="scope">
          <el-button
            v-permission="['admin','cuthistory:handover']"
            type="text"
            size="small"
            @click="handOver(scope.row)"
          >交接</el-button>
          <el-button
            icon="el-icon-document-remove"
            v-permission="['admin','cuthistory:reject']"
            type="text"
            size="small"
            @click="back(scope.row)"
          >驳回</el-button>
          <el-button
            icon="el-icon-edit"
            v-permission="['admin','cuthistory:update']"
            type="text"
            size="small"
            @click="edit(scope.row)"
          >编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页组件 -->
    <pagination />
    <!-- 编辑报工数量 -->
    <workRecordForm
      :show-record-form.sync="showRecordForm"
      :record-form-obj="recordFormObj"
      @refresh="crud.refresh"
    />
    <!-- 交接 -->
    <handOverForm
      :show-hand-over-form.sync="showHandOverForm"
      :hand-over-form-obj="handOverFormObj"
      @refresh="crud.refresh"
    />
    <!-- 驳回 -->
    <recordBackForm
      :show-back-form.sync="showBackForm"
      :back-form-obj="backFormObj"
      @refresh="crud.refresh"
    />
  </div>
</template>

<script>
import { queryOptioner, getTableColumn, getOtherTableColumn } from '@/api/production/mes-plancut'
import { parseTime, handleDisabled } from '@/utils/index'
import { queryAll } from '@/api/base/workModel'
import eHeader from './header'
import CRUD, { presenter, header, crud } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import columnEditor from '@/components/ColumnEditor'
import pagination from '@crud/Pagination'
import workRecordForm from '@/views/product/mes/components/workRecordForm'
import handOverForm from '@/views/product/mes/components/handoverForm'
import recordBackForm from '@/views/product/mes/components/recordBackForm'

export default {
  name: 'CutWorkRecord',
  components: {
    pagination,
    // eslint-disable-next-line vue/no-unused-components
    columnEditor,
    eHeader,
    // eslint-disable-next-line vue/no-unused-components
    crudOperation,
    workRecordForm,
    handOverForm,
    recordBackForm
  },
  props: {
    show: {
      type: Boolean,
      required: true
    },
    machineId: {
      type: String,
      required: true
    }
  },
  cruds() {
    const date = new Date()
    const y = date.getFullYear()
    const m = date.getMonth()
    const firstDay = new Date(y, m, 1)
    const lastDay = new Date(y, m + 1, 0)
    const arr = [parseTime(firstDay), parseTime(lastDay)]
    return CRUD({
      title: '切纸报工记录',
      url: '/mes/work-record',
      params: {
        workGroup: 'CORRUGATED'
      },
      query: {
        gmtCreate: arr
      },
      crudMethod: {}
    })
  },
  mixins: [presenter(), header(), crud()],
  data() {
    return {
      // 列
      tableColumn: [],
      // 权限
      permission: {
        add: ['admin', 'archive:add'],
        edit: ['admin', 'archive:edit'],
        del: ['admin', 'archive:del']
      },
      // 成品类型
      workmodelTypes: [],
      // 报工人
      cutPeople: [],
      // 表格勾选
      selected: [],
      showRecordForm: false,
      recordFormObj: {},
      showHandOverForm: false,
      handOverFormObj: {},
      showBackForm: false,
      backFormObj: {},
      checked: 1
    }
  },
  watch: {
    show(val) {
      if (val) this.crud.refresh()
    },
    checked(val) {
      if (val == 1) {
        this.getTableColumn()
        this.crud.url = '/mes/work-record'
        this.crud.resetQuery()
      } else {
        this.getOtherTableColumn()
        this.crud.url = '/mes/work-load/queryRecord'
        this.crud.resetQuery()
      }
    }
  },
  created() {
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: true,
      upload: false,
      reset: true
    }
  },
  mounted() {
    this.getCutPeoples()
    this.getWorkModel()
    this.getTableColumn()
  },
  methods: {
    // 刷新前重新设置顶级参数
    [CRUD.HOOK.beforeRefresh](crud) {
      crud.params.workGroup = 'CORRUGATED'
    },
    // 请求数据后
    [CRUD.HOOK.afterRefresh](crud) {
      console.log(crud.data);
      crud.data.forEach(item => {
        item.materialFinish = Number(item.materialNumber) * Number(item.openNumber)
      })
    },
    // 获取报工人
    async getCutPeoples() {
      const res = await queryOptioner(this.machineId)
      if (res.success) {
        this.cutPeople = res.data.content
      }
    },
    // 获取所有成品类型
    async getWorkModel() {
      const res = await queryAll()
      if (res.success) {
        this.workmodelTypes = res.data.content
      }
    },
    // 获取列配置
    async getTableColumn() {
      const res = await getTableColumn()
      if (res.success) {
        this.tableColumn = res.data.content
      }
    },
    // 初始数据默认为当月数据
    getCurrentMonth() {
      // var date = new Date()
      // var year = date.getFullYear()
      // var month = date.getMonth() + 1
      // month = month < 10 ? '0' + month : month
      // var mydate = year.toString() + month.toString()
      const date = new Date()
      const y = date.getFullYear()
      const m = date.getMonth()
      const firstDay = new Date(y, m, 1)
      const lastDay = new Date(y, m + 1, 0)
      const arr = [parseTime(firstDay), parseTime(lastDay)]
      return arr
    },
    tableSelected(val) {
      this.selected = val
    },
    // 驳回
    async back(row) {
      this.backFormObj = row
      this.showBackForm = true
    },
    handleDisabled,
    edit(row) {
      this.recordFormObj = row
      this.showRecordForm = true
    },
    handOver(row) {
      this.handOverFormObj = row
      this.showHandOverForm = true
    },
    // 获取其他工作量列配置
    async getOtherTableColumn() {
      const res = await getOtherTableColumn()
      if (res.success) {
        this.tableColumn = res.data.content
      }
    },
  }
}
</script>

<style scoped>
/deep/.tabBeyond .el-table__fixed-right {
  right: 15px !important;
}
/deep/.tableBody .el-table__fixed-right {
  height: calc(100% - 15px) !important;
}
/deep/ .el-table__header-wrapper>table{
  margin-right: 15px !important;
}
/deep/.tableBody .el-table__fixed-right-patch{
  width: 15px !important;
}
/deep/.tableBody .el-table__body-wrapper::-webkit-scrollbar {
  width: 15px;
  height: 15px;
}
/deep/.tableBody .el-table__fixed-right .el-table__fixed-body-wrapper .el-table__body{
  margin-bottom: 9px !important;
}
.cut-workrecord .workrecord-title {
    padding: 0.15rem 0;
    font-size: 0.16rem;
    font-weight: bold;
}
.workrecord-title span {
  cursor: pointer;
}
.active {
  color: #66b1ff;
}
</style>
