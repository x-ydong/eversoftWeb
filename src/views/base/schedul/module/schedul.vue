<template>
  <div class="schedul">
    <div class="schedul_title">
      排班设置
    </div>
    <div class="head-container">
      <crudOperation :permission="permission" :show-right-btn="false" />
    </div>
    <el-table
      border
      ref="table"
      v-loading="crud.loading"
      :data="crud.data"
      @selection-change="crud.selectionChangeHandler"
    >
      <el-table-column label="开始月份" width="150px">
        <template slot-scope="{row}">
          <span>{{ row.beginMonth }}</span>
        </template>
      </el-table-column>
      <el-table-column label="结束月份" width="150px">
        <template slot-scope="{row}">
          <span>{{ row.endMonth }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="beginTime" label="上班时间" width="150px" />
      <el-table-column prop="endTime" label="下班时间" width="150px" />
      <el-table-column show-overflow-tooltip prop="machNames" label="绑定机台" />
      <el-table-column show-overflow-tooltip label="绑定人员">
        <template slot-scope="scope">
          <span>{{ scope.row.userList | handleOperator }}</span>
        </template>
      </el-table-column>
      <el-table-column show-overflow-tooltip prop="enabled" label="状态">
        <template slot-scope="scope">
          <el-switch
            v-model="scope.row.enabled"
            active-color="#409EFF"
            inactive-color="#F56C6C"
            @change="changeEnabled(scope.row, scope.row.enabled)"
          />
        </template>
      </el-table-column>
      <el-table-column
        v-permission="['admin','schedul:edit','schedul:del']"
        label="操作"
        width="150px"
        align="center"
        fixed="right"
      >
        <template slot-scope="scope">
          <el-button
            v-permission="permission.edit"
            :loading="crud.status.cu === 2"
            size="mini"
            type="primary"
            icon="el-icon-view"
            @click="crud.toEdit(scope.row)"
          >
            查看/编辑
          </el-button>
          <!-- <udOperation
            :data="scope.row"
            :show-del="false"
            :permission="permission"
          /> -->
        </template>
      </el-table-column>
    </el-table>
    <eForm />
  </div>
</template>

<script>
import eForm from './form'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import udOperation from '@crud/UD.operation'
import crudSchedul from '@/api/base/schedul'
export default {
  name: 'Schedul',
  components: { eForm, crudOperation, udOperation },
  cruds() {
    return CRUD({
      title: '排班',
      url: '/base/schedul',
      sort: ['id,desc'],
      crudMethod: { ...crudSchedul }
    })
  },
  mixins: [presenter()],
  data() {
    return {
      permission: {
        add: ['admin', 'schedul:add'],
        edit: ['admin', 'schedul:edit'],
        del: ['admin', 'schedul:del']
      }
    }
  },
  filters: {
    handleOperator(val) {
      if (val && val.length > 0) {
        return val.map(item => item.username).join(' ')
      } else {
        return ''
      }
    }
  },
  created() {
    this.crud.optShow = {
      add: true,
      edit: false,
      del: false,
      download: false
    }
  },
  methods:{
    changeEnabled(data, val) {
      let flag = ''
      val ? (flag = '启用') : (flag = '禁用')
      this.$confirm(
        '此操作将 "' + flag + '" ' + '该排班' + ', 是否继续？',
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
        .then(() => {
          data.enabled = val;
          data.month = [
            data.beginYear + '-' + data.beginMonth,
            data.endYear + '-' + data.endMonth
          ];
          this.crud.crudMethod
            .edit(data)
            .then(res => {
              if (res.success) {
                this.crud.refresh()
              } else {
                this.$message.error(res.msg)
              }
            })
        })
        .catch(() => {
          data.enabled = !data.enabled
        })
    },
  }

}
</script>
<style lang="scss" scoped>
.schedul_title{
    font-size: 16px;
    color: #888;
    height: 50px;
    line-height: 50px;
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
</style>
<style>

</style>
