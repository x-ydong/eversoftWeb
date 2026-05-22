<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader
        :state="state"
        :permission="permission"
        :customers="customers"
      />
      <crudOperation :permission="permission" />
    </div>
    <!-- 表格列控制组件 -->
    <columnEditor :table-column="tableColumn" />
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      :data="crud.data"
      stripe
      style="width: 100%"
      :row-key="getRowKeys"
      :expand-row-keys="expands"
      @selection-change="crud.selectionChangeHandler"
      @expand-change="getDetail"
    >
      <!-- 展开 -->
      <el-table-column type="expand">
        <template slot-scope="scope">
          <div v-for="item in unfold" :key="item.id" class="unfold">
            <div class="unfoldItem">
              <span class="label">部件名称 :</span>
              <el-tooltip
                class="item"
                effect="dark"
                :content="item.name"
                placement="top-start"
              >
                <span class="value">{{ item.name }} </span>
              </el-tooltip>
            </div>
            <div class="unfoldItem">
              <span class="label">工艺集合 :</span>
              <el-tooltip
                class="item"
                effect="dark"
                :content="item.printafterNameList | printaString"
                placement="top-start"
              >
                <span
                  class="value"
                >{{ item.printafterNameList | printaString }}
                </span>
              </el-tooltip>
            </div>
            <div v-show="item.page" class="unfoldItem">
              <span class="label">部件页数 :</span>
              <span class="value">{{ item.page }}页 </span>
            </div>
          </div>
        </template>
      </el-table-column>
      <template v-for="(item, index) in tableColumn">
        <el-table-column
          v-if="item.display"
          :key="index"
          :prop="item.field"
          :label="item.title"
          :width="item.width"
          align="center"
          :fixed="item.field === 'enabled' ? 'right' : false"
          :show-overflow-tooltip="item.field !== 'enabled'"
        />
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑与作废   -->
      <el-table-column
        v-permission="['admin', 'project:add' , 'project:del' , 'project:edit' ,'project:finish','project:submit']"
        label="操作"
        width="350px"
        align="center"
        fixed="right"
        class="tabl-n"
      >
        <template slot-scope="scope">
          <udOperation
            del-txt="作废"
            :edit-icon="scope.row.state==='SUBMITTED'||scope.row.state==='FINISHED'?'el-icon-view':'el-icon-edit'"
            del-icon="''"
            :edit-txt="scope.row.state==='SUBMITTED'||scope.row.state==='FINISHED'?'查看':'编辑'"
            :data="scope.row"
            :permission="permission"
            :disabled-edit="
              scope.row.state === 'DELETED'
            "
            :disabled-dle="
              scope.row.state === 'FINISHED' || scope.row.state === 'DELETED'
            "
          >
            <!-- 提交状态才能完成 -->
            <el-button
              icon="el-icon-circle-check"
              v-if="scope.row.state === 'SUBMITTED'"
              v-permission="['admin', 'project:finish']"
              style="margin-left: 0"
              type="warning"
              size="mini"
              :disabled="
                scope.row.state !== 'SUBMITTED'
              "
              @click="finishORsubmit(scope.row)"
            >
              完成
            </el-button>
            <!-- 审核状态才能提交 -->
            <el-button
              v-else
              v-permission="['admin', 'project:finish']"
              style="margin-left: 0"
              type="success"
              size="mini"
              :disabled="
                scope.row.state !== 'REVIEWED'
              "
              @click="finishORsubmit(scope.row)"
            >
              提交
            </el-button>
            <el-button
              style="margin-left: 0"
              type="success"
              size="mini"
              :loading="btnLoading[scope.row.id]"
              @click="handTailform(scope.row)"
            >
              项目跟踪
            </el-button>
            <!-- <el-button
              style="margin-left: 0"
              type="success"
              size="mini"
            >
              查看
            </el-button> -->
          </udOperation>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <!--表单渲染-->
    <eForm
      ref="form"
      :customers="customers"
    />
    <tailForm
      ref="tailForm"
      :tail-form-flag.sync="tailFormFlag"
      :tail-form="tailForm"
    />
  </div>
</template>

<script>
import plmProject from '@/api/plm/project.js'
import columnEditor from '@/components/ColumnEditor'
import eHeader from './module/header'
import eForm from './module/form'
import tailForm from './module/tailForm'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import udOperation from '@crud/UD.operation'

export default {
  name: 'PlmProject',
  components: {
    columnEditor,
    eHeader,
    eForm,
    tailForm,
    crudOperation,
    pagination,
    udOperation
  },
  cruds() {
    return CRUD({
      title: '项目单据',
      url: '/plm/project/queryAll',
      sort: ['id,desc'],
      crudMethod: { ...plmProject },
      query: {
        states: ['SAVED', 'REVIEWED', 'SUBMITTED']
      }
    })
  },
  filters: {
    filState(row) {
      const { state } = row
      if (state === 'REVIEWED') {
        return '提交'
      } else {
        return '完成'
      }
    },
    printaString(arr) {
      return arr.join()
    }
  },
  mixins: [presenter()],
  data() {
    return {
      // 获取的客户信息
      customers: [],
      tableColumn: [],
      unfold: [],
      permission: {
        add: ['admin', 'project:add'],
        edit: ['admin', 'project:edit'],
        del: ['admin', 'project:del']
      },
      // 状态筛选
      state: [],
      rowData: {},
      // 展开状态
      expands: [],
      tailFormFlag: false,
      tailForm: {},
      btnLoading: {}
    }
  },
  created() {
    this.getTableColumn()
    this.getCustomer()
    this.getState()
    this.crud.optShow = {
      add: true,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true
    }
  },
  methods: {
    // 请求客户数据
    async getCustomer() {
      const res = await plmProject.getClients()
      if (res.success) {
        this.customers = res.data.content
      }
    },
    // 获取展开列表数据
    async getDetail(row, expandedRows) {
      // 展开关闭判断
      if (expandedRows.length) {
        this.expands = []
        const res = await plmProject.getPart(row.id)
        if (res.success) {
          this.unfold = res.data.content
        }
        if (row) {
          this.expands.push(row.id)
        }
      } else {
        this.expands = []
      }
    },
    getRowKeys(row) {
      return row.id
    },
    /* 打开项目管理 */
    async handTailform(row) {
      this.btnLoading[row.id] = true
      const res = await plmProject.getTracking(row.id)
      if (res.success) {
        res.data.content.formingNameList = res.data.content.formingNameList.join(
          '→'
        )
        this.tailForm = res.data.content
        this.btnLoading[row.id] = false
        this.tailFormFlag = true
      }
    },
    // 获取表格列配置数据
    async getTableColumn() {
      const res = await plmProject.tableColumn()
      if (res.success) {
        this.tableColumn = res.data.content
      }
    },
    /* 编辑打开之前 */
    async [CRUD.HOOK.beforeToEdit](crud, form) {
      crud.form.formingNameList = crud.form.formingNameList.split(',')
      const res = await plmProject.getById(form.id)
      if (res.success) {
        res.data.content.projectPartDtos.forEach(item => {
          item.printafterNameStr = item.printafterNameList.join('→')
        })
        crud.form.projectPartDtos = res.data.content.projectPartDtos
        this.$refs.form.activeName = null
        if (crud.form.projectPartDtos.length > 0) {
          this.$refs.form.activeName = '0'
        }
        crud.form.formNameString = crud.form.formingNameList.join('→')
        crud.form.testRemark = res.data.content.testRemark
      }
      // 印色请求
      const res2 = await plmProject.getColor()
      if (res2.success) {
        this.$refs.form.colorArr = res2.data.content
      }
    },
    /* 新建打开之前 */
    async [CRUD.HOOK.beforeToAdd](crud, form) {
      // 印色请求
      const res2 = await plmProject.getColor()
      if (res2.success) {
        this.$refs.form.colorArr = res2.data.content
      }
    },
    /* 刷新之后  操作了crud.data的数据 */
    [CRUD.HOOK.afterRefresh](crud, form) {
      const obj = {}
      this.crud.data
        .map(item => {
          item.id
          item.formingNameList = item.formingNameList.join()
        })
        .forEach(id => {
          obj[id] = false
        })
      this.btnLoading = obj
    },
    // 获取状态管理
    async getState() {
      const res = await plmProject.getState()
      if (res.success) {
        this.state = Object.keys(res.data).map(key => {
          return {
            value: key,
            lable: res.data[key]
          }
        })
      }
    },
    /* 提交完成 */
    async finishORsubmit(obj) {
      // 审核状态 提交
      if (obj.state === 'REVIEWED') {
        const res = await plmProject.getSubmit(obj.id)
        if (res.success) {
          obj.state = res.data.content
          this.crud.refresh()
          this.$message({
            message: '提交成功',
            type: 'success'
          })
          this.crud.refresh()
        }
      } else {
        // 完成
        const res = await plmProject.getAccomplish(obj.id)
        if (res.success) {
          this.crud.refresh()
        }
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.unfold {
  display: flex;
  flex-wrap: nowrap;
  .unfoldItem {
    display: flex;
    flex-wrap: nowrap;
    margin-right: 15px;
    line-height: 40px;
    .label{
      color: #606266;
    }
    span {
      display: block;
      width: 80px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }
}
.demo-table-expand > div {
  span {
    display: block;
    width: 80px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}
</style>

