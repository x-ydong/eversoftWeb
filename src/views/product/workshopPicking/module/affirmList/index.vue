<template>
  <!-- 回单列表 -->
  <div
    class="app-container"
    style="width:1700px"
  >
    <div class="filter-item title">车间领料确认列表</div>
    <!--工具栏-->
    <div class="head-container" />
    <eHeader :permission="permission" />
    <div class="head-container">
      <crudOperation :permission="permission" />
    </div>
    <columnEditor :table-column="receiptColumn" />
    <el-table
      ref="table"
      v-loading="crud.loading"
      lazy
      stripe
      :data="crud.data"
      row-key="id"
      :header-cell-style="{ textAlign: 'center' }"
      :cell-style="{ textAlign: 'center' }"
      @select="checkChange"
      @select-all="selectionRowAll"
    >
      <el-table-column type="selection" width="45" />
      <template v-for="(item, index) in receiptColumn">
        <el-table-column
          v-if="item.display&&item.field==='defineNumber'"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          :show-overflow-tooltip="item.field !== 'enabled'"
          align="center"
        >
          <template slot-scope="scope">
            <el-input
              v-model.trim="scope.row[item.field]"
            />
          </template>
        </el-table-column>
        <el-table-column
          v-else-if="item.display&&item.field==='confirmRemark'"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          :show-overflow-tooltip="item.field !== 'enabled'"
          align="center"
        >
          <template slot-scope="scope">
            <el-input
              v-model.trim="scope.row[item.field]"
            />
          </template>
        </el-table-column>
        <el-table-column
          v-else
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          :show-overflow-tooltip="item.field !== 'enabled'"
          align="center"
        />
      </template>
      <el-table-column min-width="10px" />
      <el-table-column
        v-permission="['admin']"
        label="操作"
        width="150px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <el-button
            type="success"
            size="mini"
            @click="toggleRecord(scope.row.id)"
          >
            记录</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 和 操作-->
    <div class="foote">
      <pagination />
      <div class="operationBut">
        <el-button
          type="primary"
          size="mini"
          style="margin-right:47px"
          @click="submit"
        >
          确定</el-button></div>
    </div>

    <!-- 车间领料确认记录 -->
    <el-dialog
      v-if="showRecord"
      class="record-dialog"
      append-to-body
      :visible.sync="showRecord"
      width="900px"
    >
      <record :back-bill-id="rowId" @refresh="crud.refresh()" />
    </el-dialog>
  </div>
</template>

<script>
import eHeader from './header'
import crudOperation from '@crud/CRUD.operation'
import CRUD, { presenter, header, crud } from '@crud/crud'
import pagination from '@crud/Pagination'
import record from './record'
import columnEditor from '@/components/ColumnEditor'
import WordshopPicking from '@/api/product/wordshopPicking.js'
import moment from 'moment'
export default {
  name: 'BackBills',
  components: {
    eHeader,
    crudOperation,
    pagination,
    record,
    columnEditor
  },
  mixins: [presenter(), header(), crud()],
  props: {
    affirmId: {
      type: String,
      required: true
    }
  },
  cruds() {
    console.log(this.propsData, 'propsData')
    const id = this.propsData.affirmId
    return CRUD({
      title: '回单记录',
      url: '/mes/material-config/finish',
      crudMethod: {},
      params: {
        id
      }
    })
  },
  data() {
    return {
      // 显示回单记录
      showRecord: false,
      // 权限
      permission: {
        add: ['admin'],
        edit: ['admin'],
        del: ['admin']
      },
      rowId: '',
      /* 表格选中列表 */
      tableCheckList: [],
      /* 收货人 */
      consignee: null,
      timeCargo: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
      receiptColumn: []
    }
  },
  created() {
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true
    }
    this.getTableColumn()
  },
  methods: {
    // 刷新之后
    [CRUD.HOOK.afterRefresh]() {
      console.log(this.crud.data)
      this.crud.data.forEach(item => {
        if (item.number - item.confirmNumber > 0) {
          this.$set(item, 'defineNumber', item.number - item.confirmNumber)
        } else {
          this.$set(item, 'defineNumber', 0)
        }
      })
    },
    /* 表头check选中事件 */
    checkChange(data, index) {
      this.tableCheckList = data
    },
    selectionRowAll(data) {
      this.tableCheckList = data
    },
    // 切换回单记录
    toggleRecord(id) {
      this.rowId = id
      this.showRecord = true
    },
    // 确定
    async submit() {
      if (this.tableCheckList.length > 0) {
        // 如果没输入就默认为0
        this.tableCheckList.forEach(item => {
          if (!item.defineNumber) {
            item.defineNumber = 0
          }
        })
        const data = {
          id: this.affirmId,
          detailList: this.tableCheckList
        }
        const res = await WordshopPicking.confirmSave(data)
        if (res.success) {
          this.crud.refresh()
          this.tableCheckList = []
          this.$message.success('确认成功')
        }
      } else {
        this.$message({
          message: '请先勾选任务',
          type: 'warning'
        })
      }
    },
    /* 获取外协回单列配置 */
    async getTableColumn() {
      const res = await WordshopPicking.affirmTableColumn()
      if (res.success) {
        this.receiptColumn = res.data.content
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.app-container {
  .title {
    padding-bottom: 10px;
    font-size: 16px;
    font-weight: bold;
  }

  .el-table {
    ::v-deep .el-date-editor {
      width: 190px;
      ::v-deep .el-input--prefix .el-input__inner {
        padding-left: 25px;
        ::v-deep .el-input__icon::after {
          width: 0;
          height: 0;
        }
      }
    }
  }
}

// 回单记录
.el-dialog__wrapper.record-dialog {
  ::v-deep .el-dialog__header {
    padding: 0;
  }
  ::v-deep .el-dialog__headerbtn {
    top: 14px;
  }
  ::v-deep .el-dialog__body {
    padding: 10px 20px;
  }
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
/* 回单操作按钮 */
.foote {
  display: flex;
  justify-content: space-between;
  align-items: center;
  .operationBut {
    padding-top: 10px;
  }
}
</style>
