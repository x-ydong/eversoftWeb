<template>
  <!-- 质检任务列表 -->
  <div class="app-container">
    <!-- 工具栏 -->
    <div class="head-container">
      <eHeader
        :permission="permission"
        :type-options="typeOptions"
        :sources-options="sourcesOptions"
      />
    </div>
    <columnEditor :table-column="tableColumn" />

    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      center
      :data="crud.data"
      style="width: 100%;"
      @selection-change="selectionChange"
      @select="select"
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
          :show-overflow-tooltip="true"
        />
      </template>
      <el-table-column />
      <!--   编辑与删除   -->
      <el-table-column
        v-permission="['admin', 'qc:add', 'qc:delete']"
        label="操作"
        width="140px"
        align="center"
        fixed="right"
      >
        <!-- <template slot-scope="scope">
          <buttons
            :data="scope.row"
            :permission="permission"
            edit-txt="开单"
            del-txt="作废"
            @toggleEdit="toggleEdit"
          />
        </template> -->
        <template slot-scope="scope">
          <buttons
            :showEdit="false"
            :data="scope.row"
            :permission="permission"
            edit-txt="开单"
            del-txt="作废"
            @toggleEdit="toggleEdit"
          />
        </template>
      </el-table-column>
    </el-table>

    <pagination />
    <div class="dialog-footer">
      <el-button @click="close()">取 消</el-button>
        <el-button
          :permission="permission"
          slot="left"
          type="primary"
          size="mini"
          :disabled="enabled"
          @click="toggleEdit"
        >确 定</el-button>
    </div>
  </div>
</template>

<script>
import columnEditor from '@/components/ColumnEditor'
import tasksheets from '@/api/qc/quality/tasksheets.js'
import {
  getQcSources,
  getQcSheets,
  taskTableColumn
} from '@/api/qc/quality/index.js'
import eHeader from './module/header'
import buttons from '../../components/buttons'
import CRUD, { presenter, header, crud } from '@crud/crud'
import pagination from '@crud/Pagination'

export default {
  name: 'TaskList',
  components: { pagination, eHeader, buttons, columnEditor },
  cruds() {
    return CRUD({
      title: '质检任务',
      url: '/mes/qc/taskList',
      query: {
        types: []
      },
      crudMethod: { ...tasksheets }
    })
  },
  mixins: [presenter(), header(), crud()],
  props: {
    // 质检类别
    typeOptions: {
      type: Array,
      required: true
    }
  },

  data() {
    return {
      // 质检来源
      sourcesOptions: [],
      // 显隐权限
      permission: {
        add: ['admin', 'qc:add'],
        edit: ['admin', 'qc:add'],
        del: ['admin', 'qc:delete']
      },
      tableColumn: [],
      // 允许点击开单
      enabled: true,
      // 选中的任务
      selectedTask: []
    }
  },
  watch: {
    // 监听日期选择
    date(val) {
      this.dateType === 0
        ? this.$set(this.query, 'gmtCreate', val)
        : this.$set(this.query, 'delivery', val)
    },
    // 监听日期类型
    dateType(val) {
      // 如果以选择日期，改变日期类型
      if (this.date !== '' && this.date !== 'null') {
        // 清除query对象中已存在的字段
        this.query.gmtCreate
          ? this.$delete(this.query, 'gmtCreate')
          : this.query.delivery
            ? this.$delete(this.query, 'delivery')
            : ''
        // 重新添加新的键值对
        val === 0
          ? this.$set(this.query, 'gmtCreate', this.date)
          : this.$set(this.query, 'delivery', this.date)
      }
    }
  },
  mounted() {
    this.getQcSources()
  },
  created() {
    this.crud.msg.del = '作废成功'
    this.getTaskTableColumn()
  },
  methods: {
    close(){
      this.$parent.$parent.showTaskList = false;
    },
    // 选中值变化
    selectionChange(val) {
      if (val.length > 0) {
        this.selectedTask = val
        this.enabled = false
      } else {
        this.enabled = true
      }
    },
    select(selection, row) {
      if (selection.length > 1) {
        let del_row = selection.shift()
        this.$refs.table.toggleRowSelection(del_row, false)
      }
    },
    // 获取质检来源
    async getQcSources() {
      const res = await getQcSources()
      if (res.success) {
        this.sourcesOptions = this.handleSourcesData(res.data.content)
      }
    },
    // 调整数据结构
    handleSourcesData(val) {
      const arr = []
      val.forEach(item => {
        const obj = {
          label: item,
          value: item
        }
        arr.push(obj)
      })
      return arr
    },
    async toggleEdit() {
      const res = await getQcSheets(this.selectedTask[0].id)
      if (res.success) this.$emit('taskToDetail', res.data.content)
    },
    async getTaskTableColumn() {
      const res = await taskTableColumn()
      if (res.success) {
        this.tableColumn = res.data.content
      }
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .comp .comp_btn {
  position: absolute;
  top: -49px !important;
  right: 97px !important;
}
.el-dialog__wrapper {
  min-width: 880px;
  ::v-deep .el-dialog {
    min-width: 880px;
  }
  ::v-deep .el-dialog__header {
    min-width: 880px;
    padding: 6px;
  }
  ::v-deep .el-dialog__body {
    min-width: 880px;
    padding: 0 10px 11px;
  }
}
::v-deep .el-dialog__headerbtn {
  top: 20px !important;
  right: 34px !important;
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
.dialog-footer {
  float: right;
}
</style>
