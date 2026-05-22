<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader :permission="permission" />
      <crudOperation
        :permission="permission"
        :special-btn="true"
        :model-type="'pricing'"
      />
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
      <el-table-column type="selection" />
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          :show-overflow-tooltip="true"
          align="center"
          :fixed="item.field === 'enabled' ? 'right' : false"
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
            <span v-else>{{ scope.row[scope.column.property] | filterState(scope.column.property) }}</span>
          </template>
        </el-table-column>
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑与删除   -->
      <el-table-column
        v-permission="['admin', 'job:edit', 'job:del']"
        label="操作"
        width="100px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <div class="flex btn_option">
            <udOperation
              :data="scope.row"
              :permission="permission"
              :show-del="false"
            />
          </div>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <!--表单渲染-->
    <eForm ref="eForm" />
  </div>
</template>

<script>
import columnEditor from '@/components/ColumnEditor'
import crudWork from '@/api/pricing'
import eHeader from './module/header'
import eForm from './module/form'
import CRUD, { presenter, crud } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import udOperation from '@crud/UD.operation'
import { handleDisabled } from '@/utils'
export default {
  name: 'WorkSheet',
  components: {
    columnEditor,
    eHeader,
    eForm,
    crudOperation,
    pagination,
    udOperation
  },
  filters: {
    filterState(val, val2) {
      if (val && val2 == 'state') {
        let state = ''
        switch (val) {
          case 'SAVED':
            state = '保存'
            break
          case 'SUBMITTED':
            state = '提交'
            break
          case 'REVIEWED':
            state = '审核'
            break
          case 'FINISHED':
            state = '完成'
            break
          case 'DELETED':
            state = '作废'
            break
          case 'OVER':
            state = '结束'
            break
        }
        return state
      } else {
        return val
      }
    }
  },
  cruds() {
    return CRUD({
      title: '核报价',
      url: '/erp/pricing/query',
      sort: ['id,desc'],
      crudMethod: { ...crudWork },
      props: {
        businessType: null
      },
      query: {
        states: ['SAVED']
      }
    })
  },
  mixins: [presenter(), crud()],
  data() {
    return {
      unionForm: {},
      sheetForm: {},
      tableColumn: [],
      permission: {
        add: ['admin', 'work:add'],
        edit: ['admin', 'work:edit'],
        del: ['admin', 'work:del']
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
    // 跳转全景
    toFullView(id) {
      const text = this.$router.resolve({
        path: '/fullview',
        query: {
          id
        }
      })
      // 打开一个新的页面
      window.open(text.href, '_blank')
    },

    getTableColumn() {
      crudWork.tableColumn().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content
        }
      })
    }
  }
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
::v-deep .el-input-number .el-input__inner {
  text-align: left;
}
</style>

<style lang="scss" scoped>
.btn_option {
  justify-content: space-between;
}
</style>
