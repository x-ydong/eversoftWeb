<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader :permission="permission" :customers="customers" />
      <crudOperation :permission="permission" />
    </div>
    <!-- 表格列控制组件 -->
    <columnEditor :table-column="tableColumn" />
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      :data="crud.data"
      style="width: 100%;"
      @selection-change="crud.selectionChangeHandler"
    >
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title === '数量' ? '报废阈值' : item.title"
          :width="item.width"
          align="center"
          :fixed="item.field === 'enabled' ? 'right' : false"
          :show-overflow-tooltip="item.field !== 'enabled'"
        >
          <template slot-scope="scope">
            <el-switch
              v-if="item.field === 'enabled'"
              v-model="scope.row.enabled"
              active-color="#409EFF"
              :disabled="!handleDisabled($store,permission.del)"
              inactive-color="#F56C6C"
              @change="changeEnabled(scope.row, scope.row.enabled)"
            />
            <span v-else>{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑与删除   -->
      <el-table-column
        v-permission="['admin', 'roller:edit', 'roller:del']"
        label="操作"
        width="130px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <udOperation
            :data="scope.row"
            
            :show-del="false"
            :permission="permission"
          />
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <!--表单渲染-->
    <eForm :customers="customers" />
  </div>
</template>

<script>
import { initData } from '@/api/data'
import columnEditor from '@/components/ColumnEditor'
import crudRoller from '@/api/base/roller'
import eHeader from './module/header'
import eForm from './module/form'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import udOperation from '@crud/UD.operation'
import { parseTime, handleDisabled } from '@/utils/index'

export default {
  name: 'Roller',
  components: {
    columnEditor,
    eHeader,
    eForm,
    crudOperation,
    pagination,
    udOperation
  },
  cruds() {
    return CRUD({
      title: '版辊',
      url: '/base/roller/page',
      sort: ['id,desc'],
      crudMethod: { ...crudRoller },
      query: {
        enabled: 1
      }
    })
  },
  mixins: [presenter()],
  data() {
    return {
      // 获取的客户信息
      customers: [],
      tableColumn: [],
      permission: {
        add: ['admin', 'roller:add'],
        edit: ['admin', 'roller:edit'],
        del: ['admin', 'roller:del']
      }
    }
  },
  created() {
    this.getTableColumn()
    this.crud.optShow = {
      add: true,
      edit: false,
      del: false,
      download: true,
      upload: this.handleDisabled(this.$store, this.permission.add),
      reset: true
    }
  },
  methods: {
    handleDisabled,
    // 请求客户数据
    getCustomer(query) {
      const cusUrl = '/base/customer'
      initData(cusUrl, query).then(res => {
        if (res.success) {
          console.log('res.data.content', res.data.content)
          this.customers = res.data.content
        }
      })
    },
    // 获取表格列配置数据
    getTableColumn() {
      crudRoller.tableColumn().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content
        }
      })
    },

    // 改变状态
    changeEnabled(data, val) {
      let flag = ''
      val ? (flag = '启用') : (flag = '禁用')
      this.$confirm(
        '此操作将 "' + flag + '" ' + data.name + '版辊, 是否继续？',
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
        .then(() => {
          crudRoller
            .edit(data)
            .then(() => {
              this.crud.notify(flag + '成功', 'success')
            })
            .catch(err => {
              data.enabled = !data.enabled
              console.log(err.data.message)
            })
        })
        .catch(() => {
          data.enabled = !data.enabled
        })
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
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
