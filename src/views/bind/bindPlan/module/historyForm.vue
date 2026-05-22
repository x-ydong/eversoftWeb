<template>
  <div class="record_form">
    <el-dialog
      id="record_dialog"
      :visible.sync="recordDialogVisible"
      append-to-body
      :close-on-click-modal="false"
      width="1280px"
      top="10vh"
    >
      <div class="record_title">报工记录</div>
      <date-range-picker
        v-model="queryParams.gmtCreate"
        clearable
        size="mini"
        class="date-item"
        style="width: 230px"
        @change="getTableData"
      />
      <!-- <bl-select
        v-model="queryParams.customerId"
        :options="customers"
        :props="{ label: 'name', value: 'id' }"
        clearable
        filterable
        size="mini"
        placeholder="客户名称"
        style="width: 150px"
        @visible-change="queryCustomer"
        @change="getTableData"
      />
      <treeselect
        v-model="queryParams.deptId"
        :options="depts"
        :load-options="loadDepts"
        style="width: 150px; display: inline-block"
        placeholder="选择部门"
        @input="getTableData"
      />
      -->
      <!-- <el-select
        v-model="queryParams.peopleId"
        clearable
        filterable
        size="mini"
        placeholder="报工人"
        style="width: 120px"
        @visible-change="queryOpter"
        @change="getTableData"
      >
        <el-option
          v-for="item in opters"
          :key="item.id"
          :label="item.username"
          :value="item.id"
        />
      </el-select> -->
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
      <!-- <el-button
        size="mini"
        icon="el-icon-download"
        :loading="downLoad"
        @click="outPort"
      >导出</el-button> -->
      <columnEditor :table-column="tableColumn" style="top: 19px; left: 75px" />
      <el-table
        v-loading="tableLoading"
        :data="tableData"
        border
        style="margin-top: 15px;"
        :class="tableData.length > 9 ? 'tabBeyond tableBody' : 'tableBody'"
        height="460px"
        @selection-change="tableSelected"
      >
        <template v-for="(item, index) in tableColumn">
          <el-table-column
            v-if="item.display"
            :key="index"
            :prop="item.field"
            :label="item.title"
            :width="item.width"
            align="center"
            :fixed="item.field === 'enabled' ? 'right' : false"
            :show-overflow-tooltip="true"
          >
            <template slot-scope="scope">
              <span v-if="scope.column.property === 'deputyPeopleNames'">
                <span v-for="it in scope.row[scope.column.property]" :key="it">
                  {{ it }}</span>
              </span>
              <span v-else>{{ scope.row[scope.column.property] }}</span>
            </template>
          </el-table-column>
        </template>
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
    </el-dialog>
  </div>
</template>

<script>
import { getDepts, getDeptSuperior } from '@/api/system/dept'
import { downloadFile, handleDisabled } from '@/utils/index'
import { initData, download } from '@/api/data'
import columnEditor from '@/components/ColumnEditor'
import mesMethods from '@/api/production/mes-after'
import bindPlan from '@/api/bind/bindPlan'
import DateRangePicker from '@/components/DateRangePicker'
import Treeselect from '@riophae/vue-treeselect'
import '@riophae/vue-treeselect/dist/vue-treeselect.css'
import { LOAD_CHILDREN_OPTIONS } from '@riophae/vue-treeselect'

const defaultQuery = {
  current: 1,
  size: 10
}
export default {
  name: 'RecordForm',
  components: {
    columnEditor,
    Treeselect,
    DateRangePicker
  },
  // props: {
  //   machineId: {
  //     type: String,
  //     required: true
  //   }
  // },
  data() {
    return {
      processList: [],
      depts: [],
      sheetTypes: [],
      machineList: null,
      queryParams: {
        current: 1,
        size: 10
      },
      tableColumn: [],
      customers: [],
      copyCus: [],
      tableData: [],
      recordDialogVisible: false,
      opters: [],
      total: null,
      downLoad: false,
      // 表格勾选
      selected: [],
      showRecordForm: false,
      recordFormObj: {},
      showBackForm: false,
      backFormObj: {},
      tableLoading: false
    }
  },
  mounted() {
    this.getDepts()
    this.setDefaultTime()
  },
  methods: {
    setDefaultTime() {
      // 获取新的时间(2019.4.12）
      const date = new Date()
      // 获取当前时间的年份转为字符串
      const year = date.getFullYear().toString() // '2019'
      // 获取月份，由于月份从0开始，此处要加1，判断是否小于10，如果是在字符串前面拼接'0'
      const month =
        date.getMonth() + 1 < 10
          ? '0' + (date.getMonth() + 1).toString()
          : (date.getMonth() + 1).toString() // '04'
      // 获取天，判断是否小于10，如果是在字符串前面拼接'0'
      const da =
        date.getDate() < 10
          ? '0' + date.getDate().toString()
          : date.getDate().toString() // '12'
      // 字符串拼接，开始时间，结束时间
      const end = year + '-' + month + '-' + da + ' ' + '23:59:59'
      const beg = year + '-' + month + '-01' + ' ' + '00:00:00'
      this.$set(this.queryParams, 'gmtCreate', [beg, end])
      this.$forceUpdate()
    },

    getDepts() {
      getDepts().then((res) => {
        this.depts = res.data.content.map(function(obj) {
          obj.isDisabled = !obj.enabled
          if (obj.hasChildren) {
            obj.children = null
          }
          return obj
        })
      })
    },
    // 获取弹窗内部门数据
    loadDepts({ action, parentNode, callback }) {
      if (action === LOAD_CHILDREN_OPTIONS) {
        getDepts({ pid: parentNode.id }).then((res) => {
          parentNode.children = res.data.content.map(function(obj) {
            obj.isDisabled = !obj.enabled
            if (obj.hasChildren) {
              obj.children = null
            }
            return obj
          })
          setTimeout(() => {
            callback()
          }, 200)
        })
      }
    },

    getSupDepts(deptId) {
      getDeptSuperior(deptId).then((res) => {
        const data = res.data.content.content
        this.buildDepts(data)
        this.depts = data
      })
    },

    buildDepts(depts) {
      depts.forEach((data) => {
        data.isDisabled = !data.enabled
        if (data.children) {
          this.buildDepts(data.children)
        }
        if (data.hasChildren && !data.children) {
          data.children = null
        }
      })
    },

    openDialog() {
      this.recordDialogVisible = true
      this.getTableColumn()
      this.getTableData()
    },

    // 导出
    outPort() {
      this.downLoad = true
      const url = '/mes/work-record/download'
      download(url, this.queryParams)
        .then((result) => {
          downloadFile(result, '印刷报工数据', 'xlsx')
          this.downLoad = false
        })
        .catch(() => {
          this.downLoad = false
        })
    },

    queryOpter(e) {
      if (e) {
        mesMethods.queryOptioner(this.machineId).then((res) => {
          if (res.success) {
            this.opters = res.data.content
          }
        })
      }
    },

    reset() {
      this.queryParams = { ...defaultQuery }
      this.getTableData()
    },
    queryCustomer(e) {
      if (e) {
        const params = {
          current: 0,
          size: 9999,
          sort: ['id,desc']
        }
        const cusUrl = '/base/customer'
        initData(cusUrl, params).then((res) => {
          if (res.success) {
            this.customers = res.data.content
            this.copyCus = res.data.content
          }
        })
      }
    },

    // 获取表格数据
    async getTableData() {
      this.tableLoading = true
      const url = '/mes/bind-record'
      const res = await initData(url, this.queryParams)
      if (res.success) {
        this.tableData = res.data.content
        this.total = res.data.totalElements
        this.tableLoading = false
      } else {
        this.tableLoading = false
      }
    },

    refreshColumn() {},

    // 获取表格列配置数据
    getTableColumn() {
      bindPlan.getHistoryTableCol().then((res) => {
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
    tableSelected(val) {
      this.selected = val
    },
    // 驳回
    async back(row) {
      this.backFormObj = row
      this.showBackForm = true
    },
    handleDisabled,
    edit(row) {
      this.recordFormObj = row
      this.showRecordForm = true
    }
  }
}
</script>
<style scoped>
.record_title {
  position: absolute;
  top: 20px;
  font-size: 18px;
  font-weight: bold;
  color: #666;
  padding-left: 2px;
}
/deep/.tabBeyond .el-table__fixed-right {
  right: 15px !important;
}
/deep/.tableBody .el-table__fixed-right {
  height: calc(100% - 15px) !important;
}
/deep/ .el-table__fixed-right-patch {
  width: 15px !important;
}
/deep/ .el-table__header-wrapper > table {
  margin-right: 15px !important;
}
/deep/.tableBody .el-table__fixed-right-patch {
  width: 15px !important;
}
/deep/.tableBody .el-table__body-wrapper::-webkit-scrollbar {
  width: 15px;
  height: 15px;
}
/deep/.tableBody
  .el-table__fixed-right
  .el-table__fixed-body-wrapper
  .el-table__body {
  margin-bottom: 9px !important;
}
</style>

<style lang="scss">
#record_dialog {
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
}
</style>
