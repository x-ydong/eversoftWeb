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
      :data="emptyData"
      style="width: 100%;"
    >
      <el-table-column type="selection" />
      <el-table-column label="订单号">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="工单号">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="客户">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="业务员">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="产品名称">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="产品尺寸">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="生产数量">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="成品类型">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="交货时间">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="部件名称">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="部件尺寸">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="部件生产数量">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="部件页数">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="部件开数">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="制版方式">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="拼版策略">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="小料开数">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="小料尺寸">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="余放数">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="张数">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="联拼数">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="落版页数">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="套数">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="印机">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="正面印色">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="反面印色">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="印损">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="装损">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="耗损数">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="工艺名称">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="工艺描述">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="工艺数量">
        <span>套数</span>
      </el-table-column>
      <el-table-column label="备注">
        <span>套数</span>
      </el-table-column>
      <!--   编辑与删除   -->
      <!-- <el-table-column
        v-permission="['admin', 'archive:edit', 'archive:del']"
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
      </el-table-column> -->
    </el-table>
    <!--分页组件-->
    <div class="orderimport-footer">
      <pagination />
      <div>
        <el-button size="mini" type="info" plain>上传工单文件</el-button>
        <el-button size="mini" type="info" plain>同步ERP工单</el-button>
        <el-button size="mini" type="info" plain>取消</el-button>
        <el-button size="mini" type="primary">导入</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import { initData } from '@/api/data'
import columnEditor from '@/components/ColumnEditor'
import crudArchive from '@/api/base/archive'
import eHeader from './module/header'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import udOperation from '@crud/UD.operation'

export default {
  name: 'OrderImport',
  components: {
    columnEditor,
    eHeader,
    crudOperation,
    pagination,
    udOperation
  },
  cruds() {
    return CRUD({
      title: '档案',
      url: '/base/archive/page',
      sort: ['id,desc'],
      crudMethod: { ...crudArchive }
    })
  },
  mixins: [presenter()],
  data() {
    return {
      // 获取的客户信息
      customers: [],
      tableColumn: [],
      emptyData: [],
      permission: {
        add: ['admin', 'archive:add'],
        edit: ['admin', 'archive:edit'],
        del: ['admin', 'archive:del']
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
      upload: true,
      reset: true
    }
  },
  methods: {
    /*  [CRUD.HOOK.beforeToEdit]() {
      this.getCustomer()
    }, */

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
      crudArchive.tableColumn().then(res => {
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
        '此操作将 "' + flag + '" ' + data.name + '档案, 是否继续？',
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
        .then(() => {
          crudArchive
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
.orderimport-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
}
</style>
