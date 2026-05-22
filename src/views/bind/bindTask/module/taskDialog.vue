<template>
  <div class="task_list">
    <el-dialog
      :visible.sync="taskDialogVisible"
      append-to-body
      :close-on-click-modal="false"
      width="980px"
      top="10vh"
    >
      <div class="app-container">
        <div class="task_title">组装任务</div>
        <date-range-picker
          v-model="queryParams.deliverTime"
          size="mini"
          class="date-item"
          style="width: 230px"
          @change="getTableData"
        />
        <el-input
          v-model="queryParams.blurry"
          size="mini"
          clearable
          placeholder="请输入搜索内容"
          style="width: 130px"
          class="filter-item"
          @keyup.enter.native="getTableData"
        />
        <el-button
          size="mini"
          icon="el-icon-search"
          @click="getTableData"
        >搜索</el-button>
        <el-button
          size="mini"
          icon="el-icon-refresh-left"
          @click="reset"
        >重置</el-button>
        <columnEditor :table-column="tableColumn" style="top: 19px; left: 75px" />

        <el-table
          ref="taskTable"
          :data="tableData"
          style="margin-top: 15px; width: 100%"
          height="452px"
          @selection-change="selectChange"
        >
          <el-table-column type="selection" align="center" />
          <template v-for="(item, index) in tableColumn">
            <el-table-column
              v-if="item.display"
              :key="index"
              :prop="item.field"
              :label="item.title"
              :width="item.width"
              align="center"
              :fixed="item.field === 'enabled' ? 'right' : false"
            >
              <template slot-scope="scope">
                <el-tooltip class="item" effect="dark" :content="scope.row[scope.column.property]" placement="top">
                  <span>{{ scope.row[scope.column.property] }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
          </template>
          <el-table-column />
        </el-table>
        <el-pagination
          :current-page.sync="queryParams.current"
          :page-size.sync="queryParams.size"
          layout="prev, pager, next, jumper,sizes"
          :page-sizes="[10, 15, 20, 30]"
          :total="total"
          @current-change="pageChange"
          @size-change="handleSizeChange"
        />
        <div class="dialog-footer">
          <el-button size="mini" @click="closeDialog()">取 消</el-button>
          <el-button
            type="primary"
            size="mini"
            :disabled="enabled"
            @click="handleImport"
          >确 定</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { initData } from '@/api/data'
import columnEditor from '@/components/ColumnEditor'
import DateRangePicker from '@/components/DateRangePicker'
import crudBind from '@/api/bind/bindTask'

const defaultQuery = {
  current: 1,
  size: 10
}
export default {
  name: 'TaskForm',
  components: { columnEditor, DateRangePicker },
  data() {
    return {
      queryParams: {
        current: 1,
        size: 10
      },
      tableColumn: [],
      tableData: [],
      taskDialogVisible: false,
      total: null,
      selectTask: [],
      // 允许点击开单
      enabled: true,
      currentTaskType: {}
    }
  },
  mounted() {},
  methods: {
    selectChange(val) {
      if (val.length > 0) {
        this.selectTask = val
        this.enabled = false
      } else {
        this.enabled = true
      }
    },

    closeDialog() {
      this.taskDialogVisible = false
      this.currentTaskType = {}
    },

    //   导入
    handleImport() {
      if (this.selectTask.length === 0) {
        this.$message.warning('请选择一条数据再操作！！')
        return
      }
      // 校验订单号和成品名称是否不同
      let flag = 0
      if (this.currentTaskType.flag) {
        this.selectTask.forEach((ele) => {
          if (this.currentTaskType.orderCode !== ele.orderCode) {
            flag = 1
          }
        })
      } else {
        this.selectTask.forEach((item) => {
          this.selectTask.forEach((ele) => {
            if (item.orderCode !== ele.orderCode) {
              flag = 1
            }
          })
        })
      }
      if (flag === 1) {
        this.$message.warning('请导入同一单号！')
        return
      } else {
        // 校验产品名称是否相同
        let titleFlag = 0
        if (
          this.currentTaskType.flag &&
          this.currentTaskType.prodName !== null
        ) {
          this.selectTask.forEach((ele) => {
            if (this.currentTaskType.prodName !== ele.prodName) {
              titleFlag = 1
            }
          })
        } else {
          this.selectTask.forEach((item) => {
            this.selectTask.forEach((ele) => {
              if (item.prodName !== ele.prodName) {
                titleFlag = 1
              }
            })
          })
        }
        if (titleFlag !== 0) {
          this.$message.warning('请导入同一单号同一产品！')
          return
        }
        this.$parent.getTask([...this.selectTask])
        this.$message.success('选择数据已导入！')
        this.taskDialogVisible = false
        this.currentTaskType = {}
        this.$refs.taskTable.clearSelection()
      }
    },

    openDialog(list) {
      this.taskDialogVisible = true
      if (list.length > 0) {
        this.$set(this.currentTaskType, 'orderCode', list[0].orderCode)
        this.$set(this.currentTaskType, 'prodName', list[0].prodName)
        // 设置一个标记
        this.$set(this.currentTaskType, 'flag', true)
      }
      this.getTableColumn()
      this.getTableData()
    },

    reset() {
      this.queryParams = { ...defaultQuery }
      this.getTableData()
    },

    // 获取表格数据
    async getTableData() {
      const url = '/mes/bind/bindTasks'
      const res = await initData(url, this.queryParams)
      if (res.success) {
        this.tableData = res.data.content
        this.total = res.data.totalElements
      }
    },

    refreshColumn() {},

    // 获取表格列配置数据
    getTableColumn() {
      crudBind.taskTableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content
        }
      })
    },

    pageChange(val) {
      this.queryParams.current = val
      this.getTableData()
    },

    handleSizeChange(val) {
      this.queryParams.size = val
      this.getTableData()
    }
  }
}
</script>
<style lang="scss" scoped>
.task_title {
  position: absolute;
  top: 20px;
  font-size: 18px;
  font-weight: bold;
  color: #666;
  padding-left: 2px;
}
.app-container{
  padding-bottom:5px;
}
.dialog-footer{
  margin-top: 20px;
  text-align: center;
}
</style>
