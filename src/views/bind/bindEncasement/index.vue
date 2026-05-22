<template>
  <div class="app-container">
    <div class="head-container">
      <div>
        <date-range-picker v-model="query.gmtCreate" class="date-item" />
        <el-select
          v-model="query.states"
          multiple
          style="width: 260px"
          placeholder="请选择"
          class="filter-item"
          @change="fetchData"
          clearable
          @visible-change="selectChange"
        >
          <el-option
            v-for="item in sheetState"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <el-input
          v-model="query.blurry"
          clearable
          size="small"
          placeholder="请输入你要搜索的内容"
          style="width: 200px"
          class="filter-item"
        />
        <el-button
          class="filter-item"
          size="mini"
          type="success"
          icon="el-icon-search"
          @click="fetchData"
        >搜索</el-button>
        <el-button
          class="filter-item"
          size="mini"
          type="warning"
          icon="el-icon-refresh-right"
          @click="reset"
        >重置</el-button>
      </div>

      <el-button
        slot="left"
        class="filter-item"
        type="primary"
        icon="el-icon-plus"
        size="mini"
        @click="openAddDialog"
      >
        新增
      </el-button>

      <el-button
        size="mini"
        icon="el-icon-refresh"
        class="fresh_btn"
        @click="fetchData"
      />
    </div>
    <!-- 表格列组件 -->
    <columnEditor :table-column="tableColumn" />
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="loading"
      :data="tableData"
      style="width: 100%"
      max-height="600"
    >
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          :show-overflow-tooltip="true"
          align="center"
        >
          <template slot-scope="scope">
            <span>{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
      </template>
      <el-table-column />
      <el-table-column align="center" width="360" fixed="right">
        <template slot="header">
          <span>操作</span>
        </template>
        <template slot-scope="scope">
          <el-button
            icon="el-icon-edit"
            :disabled="btnDisable"
            size="mini"
            type="primary"
            @click="edit(scope.row)"
          >
            编辑
          </el-button>
          <el-button
            :disabled="scope.row.state !== 'REVIEWED'"
            size="mini"
            type="warning"
            @click="completion(scope.row)"
          >
            完工
          </el-button>
          <el-button
            icon="el-icon-delete"
            size="mini"
            type="info"
            :disabled="scope.row.state !== 'SAVED'"
            @click="deleteOrder(scope.row)"
          >作废</el-button>
          <el-button
            icon="el-icon-circle-close"
            size="mini"
            type="danger"
            :loading="rejectLoading"
            :disabled="scope.row.state === 'DELETED'||scope.row.state ==='FINISHED'"
            @click="reject(scope.row)"
          >
            终止
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!--分页组件-->
    <el-pagination
      :current-page="query.current"
      :page-sizes="[10, 20, 30, 40, 50, 100]"
      :page-size="query.size"
      layout="total, prev, pager, next, sizes"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
    <!-- 终止作废 -->
    <el-dialog
      :title="rejectInvalid.title"
      :visible.sync="rejectInvalid.show"
      width="500px"
    >
      <el-form
        ref="rejectInvalid"
        :rules="rejectFormRules"
        :model="rejectInvalid"
        class="demo-form-inline"
      >
        <el-form-item prop="reason">
          <el-input
            v-model="rejectInvalid.reason"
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
    <!-- 完工 -->
    <finisDialog ref="finisDialog" :butt-joint-arr="buttJointArr" @fetchData="completionSuccess" />
  </div>
</template>

<script>
import columnEditor from '@/components/ColumnEditor'
import { initData } from '@/api/data'
import DateRangePicker from '@/components/DateRangePicker'
import finisDialog from './module/finisDialog'
import form from './module/form'
import bindEncasement from '@/api/bind/bindEncasement'
import { getApis } from '@/api/buttJoin'
const defaultQuery = {
  blurry: '',
  gmtCreate: '',
  states: ['SAVED', 'REVIEWED'],
  sort: ['id,desc'],
  current: 1,
  size: 10
}
export default {
  name: 'Bind',
  components: { DateRangePicker, columnEditor, finisDialog },
  data() {
    return {
      sheetState: [],
      dialog: false,
      tableData: [],
      query: {
        blurry: '',
        gmtCreate: '',
        sort: ['id,desc'],
        states: ['SAVED', 'REVIEWED'],
        current: 1,
        size: 10
      },
      loading: true,
      total: 0,
      // 表格列数据
      tableColumn: [],
      taskTableColumn: [],
      materialTableColumn: [],
      btnDisable: false,
      dialogIdList: [],
      currentRow: {},
      currentDialogRowList: [],
      rejectLoading: false,
      // 终止作废弹窗
      rejectInvalid: {
        show: false,
        title: '',
        reason: '',
        id: ''
      },
      rejectFormRules: {
        reason: [{ required: true, message: '请输入原因', trigger: 'blur' }]
      },
      buttJointArr: []
    }
  },

  mounted() {
    this.getTableColumn()
    this.fetchData()
    this.querySheetState()
  },
  created() {
    this.getApis()
  },
  beforeDestroy() {
    this.$layer.closeAll()
  },
  methods: {
    reset() {
      this.query = defaultQuery
      this.fetchData()
    },
    // 编辑
    async edit(row) {
      // 先验证该行数据是否已开启弹窗
      const item = this.currentDialogRowList.find(
        (ele) => ele.dataId === row.id
      )
      if (item) {
        //  还原弹窗
        this.$layer.restore(item.dialogId)
        return
      }
      this.currentRow = row
      this.btnDisable = true
      setTimeout(() => {
        this.btnDisable = false
      }, 500)
      const res1 = await bindEncasement.taskDetailTableColumn()
      const res2 = await bindEncasement.materialTableColumn()
      const postData = {
        taskTableColumn: res1.data.content,
        materialTableColumn: res2.data.content
      }
      bindEncasement.queryById(row.id).then((res) => {
        if (res.success) {
          this.$set(postData, 'form', res.data.content)
          this.$layer.iframe({
            content: {
              content: form, // 传递的组件对象
              parent: this, // 当前的vue对象
              data: { postData: postData, buttJointArr: this.buttJointArr } // props
            },
            success: (id) => {
              const obj = {
                dialogId: id,
                dataId: row.id
              }
              this.currentDialogRowList.push(obj)
            },
            beforeClose: (id) => {
              // 将currentDialogRowList中的对应dialogId删除
              this.currentDialogRowList = this.currentDialogRowList.filter(
                (item) => {
                  return item.dialogId !== id
                }
              )
              return true
            },
            shadeClose: false, // 点击遮罩是否关闭
            maxmin: true, // 开启最大化最小化
            shade: false,
            area: ['1000px', '680px'],
            title: '编辑装箱单',
            cancel: () => {
              this.fetchData()
            }
          })
        }
      })
    },

    // 新增
    async openAddDialog() {
      const res1 = await bindEncasement.taskDetailTableColumn()
      const res2 = await bindEncasement.materialTableColumn()
      const postData = {
        taskTableColumn: res1.data.content,
        materialTableColumn: res2.data.content
      }
      this.$layer.iframe({
        content: {
          content: form, // 传递的组件对象
          parent: this, // 当前的vue对象
          data: { postData: postData } // props
        },
        shadeClose: false, // 点击遮罩是否关闭
        maxmin: true, // 开启最大化最小化
        shade: true,
        area: ['1000px', '680px'],
        title: '编辑装箱单',
        cancel: () => {
          this.fetchData()
        }
      })
    },
    // 终止
    reject(row) {
      this.rejectInvalid.title = '终止原因'
      this.rejectInvalid.show = true
      this.rejectInvalid.id = row.id
    },
    // 作废
    deleteOrder(row) {
      this.rejectInvalid.title = '作废原因'
      this.rejectInvalid.show = true
      this.rejectInvalid.id = row.id
    },
    // 关闭作废终止调
    closeReject() {
      this.rejectInvalid = {
        show: false,
        title: '',
        reason: '',
        id: ''
      }
    },
    // 终止作废确定
    rejectConfirm() {
      let res = null
      let message = '终止成功'
      this.$refs.rejectInvalid.validate(async(valid) => {
        if (!valid) {
          return false
        } else {
          if (this.rejectInvalid.title === '终止原因') {
            res = await bindEncasement.over(
              this.rejectInvalid.id,
              this.rejectInvalid.reason
            )
          } else {
            res = await bindEncasement.deleteOrder(
              this.rejectInvalid.id,
              this.rejectInvalid.reason
            )
            message = '作废成功'
          }

          if (res.success) {
            this.$message({
              showClose: true,
              message: message,
              type: 'success'
            })
            this.fetchData()
            this.closeReject()
          } else {
            this.rejectShow = false
            this.closeReject()
          }
        }
      })
    },
    // 完工
    async completion(row) {
      const res = await bindEncasement.getFinishDetails(row.id)
      if (res.success) {
        res.data.content.code = ''
        this.$refs.finisDialog.show(res.data.content)
      }
    },
    // 完工成功回调
    completionSuccess() {
      this.fetchData()
    },

    // 获取任务列配置
    async getTaskTableCoulmn() {
      const res = await bindEncasement.taskDetailTableColumn()
      if (res.success) {
        this.taskTableColumn = res.data.content
      }
    },

    // 获取物料列配置
    async getMaterialTableCoulmn() {
      const res = await bindEncasement.materialTableColumn()
      if (res.success) {
        this.materialTableColumn = res.data.content
      }
    },

    //   单据下拉状态改变
    selectChange(e) {
      if (e) {
        this.querySheetState()
      }
    },

    // 获取单据状态
    querySheetState() {
      bindEncasement.getStates().then((res) => {
        if (res.success) {
          const arr = []
          Object.keys(res.data).forEach((key) => {
            arr.push({ label: res.data[key], value: key })
          })
          this.sheetState = arr
        }
      })
    },

    // 获取列配置
    getTableColumn() {
      bindEncasement.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content
        }
      })
    },

    fetchData() {
      this.loading = true
      const url = '/mes/mes-box/queryAll'
      initData(url, this.query).then((res) => {
        if (res.success) {
          this.total = res.data.totalElements
          this.tableData = res.data.content
          this.loading = false
        } else {
          this.loading = false
        }
      })
    },

    handleCurrentChange(val) {
      this.query.current = val
      this.fetchData()
    },

    handleSizeChange(val) {
      this.query.size = val
      this.fetchData()
    },
    async getApis() {
      const res = await getApis('BOX')
      if (res.success) {
        this.buttJointArr = res.data.content
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.fresh_btn {
  position: absolute;
  right: 63px;
  top: 145px;
  z-index: 9;
}
</style>
<style>
.demo-table-expand {
  font-size: 0;
}
.demo-table-expand label {
  width: 70px;
  color: #99a9bf;
}
.demo-table-expand .el-form-item {
  margin-right: 0;
  margin-bottom: 0;
  width: 100%;
}
.demo-table-expand .el-form-item__content {
  font-size: 12px;
}
</style>

<style>
.vl-notify {
  /* z-index: 1003 !important; */
}

.vl-notify-mask {
  background-color: #000;
  opacity: 0.5;
}

/* .vl-notify.vl-notify-alert h2.vl-notice-title{
    width: calc(100% - 10px);
    margin: 5px;

} */
</style>
