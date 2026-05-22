<template>
  <div class="app-container">
    <div class="head-container">
      <div>
        <date-range-picker v-model="query.billTime" class="date-item" />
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
          <el-option v-for="item in sheetState" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-input
          v-model="query.blurry"
          clearable
          size="small"
          placeholder="请输入你要搜索的内容"
          style="width: 200px"
          class="filter-item"
        />
        <el-button class="filter-item" size="mini" type="success" icon="el-icon-search" @click="fetchData">搜索
        </el-button>
        <el-button class="filter-item" size="mini" type="warning" icon="el-icon-refresh-right" @click="reset">重置
        </el-button>
      </div>

      <el-button slot="left" class="filter-item" type="primary" icon="el-icon-plus" size="mini" @click="openAddDialog">
        新增
      </el-button>
      <el-button
        slot="left"
        :disabled="!(tableChecked.length==1&&tableChecked[0].state=='SUBMITTED')"
        class="filter-item"
        type="primary"
        size="mini"
        @click="materialChange"
      >
        变更物料
      </el-button>
      <el-button size="mini" icon="el-icon-refresh" class="fresh_btn" @click="fetchData" />
    </div>
    <!-- 表格列组件 -->
    <columnEditor :table-column="tableColumn" flag="test" />
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="loading"
      :data="tableData"
      style="width: 100%"
      max-height="600"
      @selection-change="tableCheckChange"
    >
      <el-table-column
        type="selection"
        width="55"
      />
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
      <el-table-column align="center" width="450" fixed="right">
        <template slot="header">
          <span>操作</span>
        </template>
        <template slot-scope="scope">
          <el-button icon="el-icon-edit" :loading="editLoading" size="mini" type="primary" @click="edit(scope.row)">
            编辑
          </el-button>
          <el-button
            :disabled="scope.row.state !== 'REVIEWED'"
            size="mini"
            type="success"
            @click="submitOrder(scope.row)"
          >
            提交
          </el-button>
          <el-button icon="el-icon-circle-check"
            :disabled="scope.row.state !== 'SUBMITTED'"
            size="mini"
            type="warning"
            @click="wanCheng(scope.row)"
          >
            完成
          </el-button>
          <el-button icon="el-icon-delete" size="mini" type="info" :disabled="scope.row.state !== 'SAVED'" @click="deleteOrder(scope.row)">
            作废</el-button>
          <el-button
            icon="el-icon-delete"
            size="mini"
            type="danger"
            :loading="rejectLoading"
            :disabled="scope.row.state === 'DELETED' || scope.row.state === 'FINISHED'"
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
    <el-dialog :title="rejectTitle" :visible.sync="rejectShow" width="30%">
      <div>
        <el-input v-model="activeRow.reason" placeholder="请输入原因" />
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="closeReject">取 消</el-button>
        <el-button type="primary" @click="rejectConfirm">确 定</el-button>
      </span>
    </el-dialog>
    <accomplishDialog ref="accomplishDialog" :butt-joint-arr="buttJointArr" @fetchData="fetchData" />
  </div>
</template>

<script>
import columnEditor from '@/components/ColumnEditor'
import accomplishDialog from './module/accomplishDialog'
import { initData } from '@/api/data'
import { getApis } from '@/api/buttJoin'
import DateRangePicker from '@/components/DateRangePicker'
import form from './module/form'
import crudBind from '@/api/bind/bindTask'
const defaultQuery = {
  blurry: '',
  gmtCreate: '',
  states: ['SAVED', 'REVIEWED', 'SUBMITTED'],
  sort: ['id,desc'],
  current: 1,
  size: 10
}
export default {
  name: 'Bind',
  // eslint-disable-next-line vue/no-unused-components
  components: { DateRangePicker, columnEditor, accomplishDialog },
  data() {
    return {
      sheetState: [],
      dialog: false,
      tableData: [],
      query: {
        blurry: '',
        gmtCreate: '',
        sort: ['id,desc'],
        states: ['SAVED', 'REVIEWED', 'SUBMITTED'],
        current: 1,
        size: 10
      },
      loading: true,
      total: 0,
      // 表格列数据
      tableColumn: [],
      taskTableColumn: [],
      materialTableColumn: [],
      editLoading: false,
      dialogIdList: [],
      currentRow: {},
      currentDialogRowList: [],
      rejectLoading: false,
      // 终止 作废 输入框
      cause: '',
      // 终止作废原因显隐
      rejectShow: false,
      // 终止作废内容
      rejectTitle: '',
      // 选中行
      activeRow: {},
      buttJointArr: [],
      tableChecked: []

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
    // 终止
    reject(row) {
      this.$set(row, 'reason', '')
      this.activeRow = row
      this.rejectTitle = '终止原因'
      this.rejectShow = true
    },
    // 作废
    deleteOrder(row) {
      this.$set(row, 'reason', '')
      this.activeRow = row
      this.rejectTitle = '作废原因'
      this.rejectShow = true
    },
    // 关闭作废终止调
    closeReject() {
      this.activeRow = {}
      this.rejectTitle = ''
      this.rejectShow = false
    },
    // 终止作废确定
    async rejectConfirm() {
      let res = null
      let message = '终止成功'
      if (this.rejectTitle === '终止原因') {
        res = await crudBind.termination(this.activeRow.id, this.activeRow.reason)
      } else {
        res = await crudBind.deleteOrder(
          this.activeRow.id,
          this.activeRow.reason
        )
        message = '作废成功'
      }

      if (res.success) {
        console.log(res)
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
    },

    // 新增
    async openAddDialog() {
      const res1 = await crudBind.taskDetailTableColumn()
      const res2 = await crudBind.materialTableColumn()
      const res3 = await crudBind.processTableColumn()
      const postData = {
        taskTableColumn: res1.data.content,
        materialTableColumn: res2.data.content,
        processTableColumn: res3.data.content
      }
      this.$layer.iframe({
        content: {
          content: form, // 传递的组件对象
          parent: this, // 当前的vue对象
          data: { postData: postData, buttJointArr: this.buttJointArr } // props
        },
        shadeClose: false, // 点击遮罩是否关闭
        maxmin: true, // 开启最大化最小化
        shade: true,
        area: ['1000px', '775px'],
        title: '新增组装单',
        cancel: () => {
          this.fetchData()
        }
      })
    },
    // 编辑
    async edit(row, flag) {
      this.currentRow = row
      this.editLoading = true
      const res1 = await crudBind.taskDetailTableColumn()
      const res2 = await crudBind.materialTableColumn()
      const res3 = await crudBind.processTableColumn()
      const postData = {
        taskTableColumn: res1.data.content,
        materialTableColumn: res2.data.content,
        processTableColumn: res3.data.content
      }
      crudBind.queryById(row.id).then((res) => {
        if (res.success) {
          this.$set(postData, 'form', res.data.content)
          let processList = res.data.content.bindProcessDtos.map(item => {
            return {
              processId: item.processId,
              processName: item.processName,
            };
          });
          this.$layer.iframe({
            content: {
              content: form, // 传递的组件对象
              parent: this, // 当前的vue对象
              data: { postData: postData, buttJointArr: this.buttJointArr, processList: processList, materialChangeFlag: flag || false } // props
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
            shade: true,
            area: ['1000px', '775px'],
            title: '编辑组装单',
            cancel: () => {
              this.fetchData()
            }
          })
          this.editLoading = false
        }else{
          this.editLoading = false
        }
      })
    },
    // 提交
    async submitOrder(row) {
      const res = await crudBind.submitOrder(row.id)
      if (res.success) {
        this.$message({
          showClose: true,
          message: '提交成功',
          type: 'success'
        })
        this.fetchData()
      }
    },
    // 完成
    wanCheng(row) {
      this.activeRow = row
      this.$refs.accomplishDialog.show(row)
    },
    // 获取任务列配置
    async getTaskTableCoulmn() {
      const res = await crudBind.taskDetailTableColumn()
      if (res.success) {
        this.taskTableColumn = res.data.content
      }
    },

    // 获取物料列配置
    async getMaterialTableCoulmn() {
      const res = await crudBind.materialTableColumn()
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
    async querySheetState() {
      const res = await crudBind.getState()
      if (res.success) {
        const arr = []
        Object.keys(res.data).forEach((key) => {
          arr.push({ label: res.data[key], value: key })
        })
        this.sheetState = arr
      }
    },

    // 获取列配置
    getTableColumn() {
      crudBind.tableColumn().then((res) => {
        if (res.success) {
          this.tableColumn = res.data.content
        }
      })
    },

    fetchData() {
      this.loading = true
      const url = '/mes/bind/binds'
      if (this.query.blurry) {
        this.query.current = 1
      }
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
      const res = await getApis('BIND')
      if (res.success) {
        this.buttJointArr = res.data.content
      }
    },
    // 表格选中
    tableCheckChange(selection) {
      this.tableChecked = selection
    },
    // 变更物料
    materialChange() {
      this.tableChecked[0]
      this.edit(this.tableChecked[0], true)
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
