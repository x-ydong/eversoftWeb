<template>
  <div class="app-container">
    <div class="head-container">
      <div>
        <el-input
          v-model="query.blurry"
          clearable
          size="small"
          placeholder="请输入你要搜索的内容"
          style="width: 200px;"
          class="filter-item"
        />
        <date-range-picker v-model="query.gmtCreate" class="date-item" />
        <el-select v-model="logType" style="width:120px" placeholder="请选择" class="filter-item" @change="fetchData">
          <el-option
            v-for="item in options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
        <el-button class="filter-item" size="mini" type="success" icon="el-icon-search" @click="fetchData">搜索</el-button>
      </div>

      <el-button
        slot="left"
        class="filter-item"
        type="danger"
        icon="el-icon-delete"
        size="mini"
        :loading="delAllLoading"
        @click="confirmDelAll()"
      >
        清空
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
    <el-table ref="table" v-loading="loading" :data="tableData" style="width: 100%;">
      <el-table-column type="expand">
        <template slot-scope="props">
          <el-form label-position="left" inline class="demo-table-expand">
            <el-form-item label="请求方法">
              <span>{{ props.row.method }}</span>
            </el-form-item>
            <el-form-item label="请求参数">
              <span>{{ props.row.params }}</span>
            </el-form-item>
          </el-form>
        </template>
      </el-table-column>
      <template v-for="(item,index) in tableColumn">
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
            <el-tag v-if="item.field==='time'&&scope.row.time <= 300">{{ scope.row.time }}ms</el-tag>
            <el-tag v-else-if="item.field==='time'&&scope.row.time <= 1000" type="warning">{{ scope.row.time }}ms</el-tag>
            <el-tag v-else-if="item.field==='time'&&scope.row.time >1000" type="danger">{{ scope.row.time }}ms</el-tag>
            <!-- scope.row[scope.column.property]:当前行的列字段--关键！！ -->
            <span v-if="item.field!=='time'">{{ scope.row[scope.column.property] }}</span>
          </template>
        </el-table-column>
      </template>
      <el-table-column />
      <el-table-column v-if="logType===1" label="异常详情" width="100px" fixed="right">
        <template slot-scope="scope">
          <el-button icon="el-icon-view" size="mini" type="text" @click="info(scope.row.id)">查看详情</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog :visible.sync="dialog" title="异常详情" append-to-body top="30px" width="85%">
      <pre v-highlightjs="errorInfo"><code class="java" /></pre>
    </el-dialog>
    <!--分页组件-->
    <el-pagination
      :current-page="query.current"
      :page-sizes="[10, 20, 30, 40,50,100]"
      :page-size="query.size"
      layout="total, prev, pager, next, sizes"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script>
import columnEditor from '@/components/ColumnEditor'
import { initData } from '@/api/data'
import DateRangePicker from '@/components/DateRangePicker'
import Search from './search'
import { delAllInfo, getErrDetail, delAllError, tableColumn } from '@/api/monitor/log'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
export default {
  name: 'Log',
  components: { Search, crudOperation, pagination, DateRangePicker, columnEditor },
  data() {
    return {
      errorInfo: '',
      dialog: false,
      tableData: [],
      logUrl: 'api/logs',
      errorLogUrl: 'api/logs/error',
      query: { blurry: '',
        gmtCreate: '',
        sort: ['id,desc'],
        current: 1,
        size: 10
      },
      delAllLoading: false,
      loading: true,
      total: 0,
      options: [{ label: '操作日志', value: 0 }, { label: '错误日志', value: 1 }],
      // 判断当前是请求的日志数据类型  0-正常 ; 1-错误
      logType: 0,
      // 表格列数据
      tableColumn: []
    }
  },

  created() {
    this.getTableColumn()
    // 默认请求非错误日志
    this.fetchData()
  },
  methods: {
    // 获取列配置
    getTableColumn() {
      tableColumn().then(res => {
        if (res.success) {
          this.tableColumn = res.data.content.filter(item => {
            return item.field !== 'exceptionDetail'
          })
        }
      })
    },

    // 获取异常详情
    info(id) {
      this.dialog = true
      getErrDetail(id).then(res => {
        if (res.success) {
          this.errorInfo = res.data.data.exception
        }
      })
    },

    fetchData() {
      let url = ''
      // 根据当前下拉框的选值切换请求的路径
      this.logType === 0 ? url = this.logUrl : url = this.errorLogUrl
      initData(url, this.query).then(res => {
        if (res.success) {
          this.total = res.data.totalElements
          this.tableData = res.data.content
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

    confirmDelAll() {
      let txt = ''
      this.logType === 0 ? txt = '操作' : txt = '错误'
      this.$confirm(`确认清空所有${txt}日志吗?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.delAllLoading = true
        this.logType === 0 ? this.delAllInfo() : this.delErrorInfo()
      }).catch(() => {
      })
    },

    delAllInfo() {
      delAllInfo().then(res => {
        if (res.success) {
          this.delAllLoading = false
          this.$notify.success('删除成功')
          this.fetchData()
        }
      }).catch(err => {
        this.delAllLoading = false
        console.log(err.response.message)
      })
    },

    delErrorInfo() {
      delAllError().then(res => {
        if (res.success) {
          this.delAllLoading = false
          this.$notify.success('删除成功')
          this.fetchData()
        }
      }).catch(err => {
        this.delAllLoading = false
        console.log(err.response.message)
      })
    }
  }
}
</script>
 <style lang="scss" scoped>
.fresh_btn{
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
