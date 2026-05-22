<template>
  <!-- <el-dialog
    append-to-body
    :close-on-click-modal="false"
    :before-close="close"
    :visible.sync="show"
    width="1200px"
  >
  </el-dialog> -->
  <div style="width: 95%;height: 95%; margin: auto">
    <div>
      <div class="head-container">
        <eHeader :depts="depts" />
        <el-button type="primary" @click="save">保存</el-button>
      </div>
    </div>
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      border
      align="center"
      :data="crud.data"
      stripe
      style="width: 100%"
    >
      <el-table-column
        type="index"
        width="50"
        align="center"
      />
      <el-table-column
        prop="deptName"
        label="部门"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        prop="staffName"
        label="职工姓名"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        prop="position"
        label="职务"
        align="center"
        show-overflow-tooltip
      />
      <el-table-column
        prop="basicWage"
        label="基本工资"
        align="center"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <el-input v-model="scope.row.basicWage" oninput="value = (value.match(/^[0-9]+(\.[0-9]{0,2})?/g) ?? [&quot;&quot;])[0]" placeholder="请输入数值" />
        </template>
      </el-table-column>
      <el-table-column
        prop="dutyWage"
        label="职务工资"
        align="center"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <el-input v-model="scope.row.dutyWage" oninput="value = (value.match(/^[0-9]+(\.[0-9]{0,2})?/g) ?? [&quot;&quot;])[0]" placeholder="请输入数值" />
        </template>
      </el-table-column>
      <el-table-column
        prop="performanceWage"
        label="绩效工资"
        align="center"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <el-input v-model="scope.row.performanceWage" oninput="value = (value.match(/^[0-9]+(\.[0-9]{0,2})?/g) ?? [&quot;&quot;])[0]" placeholder="请输入数值" />
        </template>
      </el-table-column>
      <el-table-column
        prop="techAllowance"
        label="技术津贴"
        align="center"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <el-input v-model="scope.row.techAllowance" oninput="value = (value.match(/^[0-9]+(\.[0-9]{0,2})?/g) ?? [&quot;&quot;])[0]" placeholder="请输入数值" />
        </template>
      </el-table-column>
      <el-table-column
        prop="wageCoefficient"
        label="工资系数"
        align="center"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <el-input v-model="scope.row.wageCoefficient" oninput="value = (value.match(/^[0-9]+(\.[0-9]{0,3})?/g) ?? [&quot;&quot;])[0]" placeholder="请输入数值" />
        </template>
      </el-table-column>
      <el-table-column
        prop="timeUnitPrice"
        label="计时单价"
        align="center"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <el-input v-model="scope.row.timeUnitPrice" oninput="value = (value.match(/^[0-9]+(\.[0-9]{0,2})?/g) ?? [&quot;&quot;])[0]" placeholder="请输入数值" />
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
  </div>
</template>

<script>
import * as staffApi from '@/api/staffAndSalary/staff.js'
import { getDepts } from '@/api/system/dept'
import eHeader from './module/header'
import CRUD, { presenter } from '@crud/crud'
import pagination from '@crud/Pagination'
export default {
  components: {
    eHeader,
    pagination
  },
  mixins: [presenter()],
  cruds() {
    return CRUD({
      title: '员工薪资管理',
      url: '/erp/standard-salary/query',
      sort: ['id,desc'],
      query: {
        deptId: ''
      }
    })
  },
  props: {
    layerId: {
      type: String,
    },
    selections: {
      type: Array
    }
  },
  data() {
    return {
      tableColumn: [],
      permission: ['admin', 'staffManagement:examine'],
      depts: []
    }
  },
  // computed: {
  //   show: {
  //     get() {
  //       return this.detailsShow
  //     },
  //     set(val) {
  //       this.$emit('update:detailsShow', val)
  //     }
  //   }
  // },
  created() {
    this.loadDepts()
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
    /* 请求之前 */
    async [CRUD.HOOK.beforeRefresh](crud, form) {
      crud.query.staffIds = this.selections.map(item => {
        return item.id
      })
    },
    // close() {
    //   this.show = false
    // },
    // 获取部门
    async loadDepts() {
      const res = await getDepts({
        size: 1000,
        current: -1
      })
      if (res.success) {
        this.depts = res.data.content
        this.depts.forEach((item) => {
          item.isDisabled = !item.enabled
          this.getSubDepts(item)
        })
      }
    },
    // 获取下级部门
    getSubDepts(data) {
      const _that = this
      async function fn(data) {
        if (data.hasChildren) {
          _that.$set(data, 'children', [])
          const res = await getDepts({ pid: data.id })
          if (res.success) {
            res.data.content.forEach((item) =>
              data.children.push(item)
            )
            data.children.forEach((item) => fn(item))
          }
        }
      }
      fn(data)
    },
    async save() {
      const res = await staffApi.saveSalary(this.crud.data)
      if (res.success) {
        this.$message({
          showClose: true,
          message: '保存成功',
          type: 'success'
        })
        this.crud.toQuery()
      }
    }
  }
}
</script>

<style lang="scss" scoped>
</style>
