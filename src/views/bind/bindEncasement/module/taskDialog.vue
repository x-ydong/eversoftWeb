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
        <div class="task_title">装箱任务</div>
        <date-range-picker
          v-model="queryParams.gmtCreate"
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
        <columnEditor
          :table-column="tableColumn"
          style="top: 19px; left: 75px"
        />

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
          <el-table-column align="center" width="120" fixed="right">
            <template slot="header">
              <span>操作</span>
            </template>
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="danger"
                :disabled="scope.row.state !== 'SAVED'"
                @click="deleteOrder(scope.row)"
              >作废</el-button>
            </template>
          </el-table-column>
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
    <!-- 驳回作废 -->
    <el-dialog
      append-to-body
      :title="deleteInvalid.title"
      :visible.sync="deleteInvalid.show"
      width="500px"
      top="15vh"
    >
      <el-form
        ref="deleteInvalid"
        :rules="deleteFormRules"
        :model="deleteInvalid"
        class="demo-form-inline"
      >
        <el-form-item prop="reason">
          <el-input
            v-model="deleteInvalid.reason"
            type="textarea"
            :rows="2"
            placeholder="请输入原因"
          />
        </el-form-item>
      </el-form>

      <span slot="footer" class="dialog-footer">
        <el-button @click="closeReject">取 消</el-button>
        <el-button type="primary" @click="rejectConfirm">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { initData } from '@/api/data'
import columnEditor from '@/components/ColumnEditor'
import DateRangePicker from '@/components/DateRangePicker'
import bindEncasement from '@/api/bind/bindEncasement'

const defaultQuery = {
  current: 1,
  size: 10,
  gmtCreate: null
}
export default {
  name: 'TaskForm',
  components: { columnEditor, DateRangePicker },
  props: {
    parentForm: {
      type: Object
    }
  },
  data() {
    return {
      queryParams: {
        current: 1,
        size: 10,
        gmtCreate: null
      },
      tableColumn: [],
      tableData: [],
      taskDialogVisible: false,
      total: null,
      selectTask: [],
      // 允许点击开单
      enabled: true,
      currentTaskType: {},
      deleteInvalid: {
        show: false,
        title: '作废原因',
        reason: '',
        id: ''
      },
      deleteFormRules: {
        reason: [{ required: true, message: '请输入原因', trigger: 'blur' }]
      }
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
    async handleImport() {
      if (this.selectTask.length === 0) {
        this.$message.warning('请选择一条数据再操作！！')
        return
      }
      // 校验订单号和成品名称是否不同
      let flag = 0
      if (this.currentTaskType.flag) {
        this.selectTask.forEach((ele) => {
          if (this.currentTaskType.saleOrderCode !== ele.saleOrderCode) {
            flag = 1
          }
        })
      } else {
        this.selectTask.forEach((item) => {
          this.selectTask.forEach((ele) => {
            if (item.saleOrderCode !== ele.saleOrderCode) {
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
          this.currentTaskType.prodId !== null
        ) {
          this.selectTask.forEach((ele) => {
            if (this.currentTaskType.prodId !== ele.prodId) {
              titleFlag = 1
            }
          })
        } else {
          this.selectTask.forEach((item) => {
            this.selectTask.forEach((ele) => {
              if (item.prodId !== ele.prodId) {
                titleFlag = 1
              }
            })
          })
        }
        if (titleFlag !== 0) {
          this.$message.warning('请导入同一单号同一产品！')
          return
        }
        const data = { taskIdList: [] }
        this.selectTask.forEach((item) => {
          data.taskIdList.push(item.id)
        })
        let res = null
        if (this.parentForm.id) {
          res = await bindEncasement.taskToDetail(data)
        } else {
          res = await bindEncasement.newTaskToDetail(data)
        }
        // 调用导入接口
        if (res.success) {
          console.log(res.data.content, '00000000')
          if (this.parentForm.id) {
            this.$parent.getTask(res.data.content)
          } else {
            this.$parent.getTask(res.data.content, 'new')
          }
          this.taskDialogVisible = false
          this.currentTaskType = {}
          this.$refs.taskTable.clearSelection()
        }
      }
    },

    openDialog(list, form) {
      this.taskDialogVisible = true
      if (list.length > 0) {
        this.$set(this.currentTaskType, 'saleOrderCode', form.saleOrderCode)
        this.$set(this.currentTaskType, 'prodId', list[0].prodId)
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
      const url = '/mes/box-task/queryAll'
      const res = await initData(url, this.queryParams)
      if (res.success) {
        this.tableData = res.data.content
        this.total = res.data.totalElements
      }
    },

    refreshColumn() {},

    // 获取表格列配置数据
    getTableColumn() {
      bindEncasement.taskTableColumn().then((res) => {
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
    },
    deleteOrder(row) {
      this.deleteInvalid.title = '作废原因'
      this.deleteInvalid.show = true
      this.deleteInvalid.id = row.id
    },
    // 关闭作废回调
    closeReject() {
      this.deleteInvalid = {
        show: false,
        title: '',
        reason: '',
        id: ''
      }
    },
    // 作废确定
    rejectConfirm() {
      this.$refs.deleteInvalid.validate(async(valid) => {
        if (!valid) {
          return false
        } else {
          const res = await bindEncasement.deleteTask(
            this.deleteInvalid.id,
            this.deleteInvalid.reason
          )
          if (res.success) {
            this.$message({
              showClose: true,
              message: '作废成功',
              type: 'success'
            })
            this.getTableData()
            this.closeReject()
          } else {
            this.rejectShow = false
            this.closeReject()
          }
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.app-container{
  padding-bottom:5px;
}
.dialog-footer{
  margin-top: 20px;
  text-align: center;
}
.task_title {
  position: absolute;
  top: 20px;
  font-size: 18px;
  font-weight: bold;
  color: #666;
  padding-left: 2px;
}
#task_dialog {
  z-index: 100001 !important;
  .el-button + .el-button {
    margin-left: 0px !important;
  }

  .vue-treeselect__placeholder,
  .vue-treeselect__single-value {
    line-height: 28px;
  }
  .vue-treeselect__control {
    height: 28px;
  }
  .vue-treeselect {
    top: 9px;
  }
  .el-dialog {
    background: #fafafa;
  }
  .dialog_footer {
    margin-top: 15px;
    justify-content: center;
  }
}
</style>
