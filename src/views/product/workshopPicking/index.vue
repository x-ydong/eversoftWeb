<template>
  <div class="app-container">
    <!--工具栏-->
    <div class="head-container">
      <eHeader
        :state="state"
        :permission="permission"
        :customers="customers"
        :section-select="sectionSelect"
        :table-column="tableColumn"
        :facility="facility"
      />
      <crudOperation :permission="permission">
        <!-- 自定义一个新增 -->
        <template slot="left">
          <el-button
            v-permission="['admin', 'workshopPicking:prodAdd']"
            class="filter-item"
            size="mini"
            type="primary"
            icon="el-icon-plus"
            @click="add"
          >
            新增
          </el-button>
        </template>
      </crudOperation>

    </div>
    <!-- 表格列控制组件 -->
    <!-- <columnEditor :table-column="tableColumn" /> -->
    <!--表格渲染-->
    <el-table
      ref="table"
      v-loading="crud.loading"
      :data="crud.data"
      stripe
      style="width: 100%"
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
          :show-overflow-tooltip="item.field !== 'enabled'"
        />
      </template>
      <!-- 弥补列数的空列 -->
      <el-table-column />
      <!--   编辑与作废   -->
      <el-table-column
        v-permission="['admin', 'archive:edit', 'archive:del']"
        label="操作"
        width="320px"
        align="center"
        fixed="right"
        class="tabl-n"
      >
        <template slot-scope="scope">
          <udOperation
            del-txt="作废"
            :data="scope.row"
            :permission="permission"
            :show-edit="false"
            :disabled-dle="
              scope.row.state !== 'SAVED'
            "
          >
            <el-button
              icon="el-icon-view"
              style="margin-left: 0"
              type="primary"
              size="mini"
              @click="editBtn(scope.row)"
            >
              查看
            </el-button>
            <el-button
              v-permission="['admin', 'workshopPicking:prodConfirm']"
              style="margin-left: 0"
              type="success"
              size="mini"
              :disabled="!(scope.row.state==='REVIEWED'&&scope.row.warehouseState!=='未出库')"
              @click="affirmReceipts(scope.row)"
            >
              确认
            </el-button>
            <el-popconfirm
              title="确认完成该任务吗?"
              @confirm="accomplish(scope.row)"
            >
              <el-button
                icon="el-icon-circle-check"
                slot="reference"
                v-permission="['admin', 'workshopPicking:finish']"
                style="margin-left: 0"
                type="warning"
                size="mini"
                :disabled="scope.row.state!=='REVIEWED'"
              >
                完成
              </el-button>
            </el-popconfirm>

          </udOperation>
        </template>
      </el-table-column>
    </el-table>
    <!--分页组件-->
    <pagination />
    <el-dialog
      v-if="showAffirm"
      class="backbills-dialog"
      append-to-body
      :visible.sync="showAffirm"
      width="1722px"
    >
      <backbills :affirm-id="affirmId" />
    </el-dialog>
  </div>
</template>

<script>
import AddEditReview from './module/AddEditReview.vue'
import { defaultWindowSize, iframeLocation } from '@/utils/index.js'
import {
  formatDatetime,
  findConfig,
  getSelectData,
  numberToUpper
} from '@/utils/configuration.js'
import WordshopPicking from '@/api/product/wordshopPicking.js'
import columnEditor from '@/components/ColumnEditor'
import eHeader from './module/header'
import backbills from './module/affirmList/index'
import CRUD, { presenter } from '@crud/crud'
import crudOperation from '@crud/CRUD.operation'
import pagination from '@crud/Pagination'
import udOperation from '@crud/UD.operation'
export default {
  name: 'WordshopPicking',
  components: {
    columnEditor,
    eHeader,
    crudOperation,
    pagination,
    udOperation,
    AddEditReview,
    backbills
  },
  cruds() {
    return CRUD({
      title: '项目单据',
      crudMethod: { ...WordshopPicking },
      url: '/mes/material-config/queryAll'
    })
  },
  mixins: [presenter()],
  data() {
    return {
      // 获取的客户信息
      customers: [],
      tableColumn: [],
      unfold: [],
      permission: {
        add: ['admin', 'archive:add'],
        edit: ['admin', 'archive:edit'],
        del: ['admin', 'workshopPicking:prodDel']
      },
      state: [],
      // 部门下拉
      sectionSelect: [],
      facility: [],
      showAffirm: false,
      affirmId: ''
    }
  },
  created() {
    this.getTableColumn()
    this.getState()
    this.getSection()
    this.getFacility()
    this.crud.optShow = {
      add: false,
      edit: false,
      del: false,
      download: false,
      upload: false,
      reset: true,
      column: true,
    }
  },
  methods: {
    saveColumn(data) {
      this.tableColumn = data;
      this.crud.refresh()
    },
    // 获取表格列配置数据
    async getTableColumn() {
      const res = await WordshopPicking.tableColumn()
      if (res.success) {
        this.tableColumn = res.data.content
      }
    },
    // 获取状态下拉框
    async getState() {
      const res = await WordshopPicking.getState()
      if (res.success) {
        Object.keys(res.data).forEach((key) => {
          this.state.push({
            value: key,
            label: res.data[key]
          })
        })
      }
    },
    // 获取部门下拉框
    async getSection() {
      const res = await WordshopPicking.getdeptList()
      if (res.success) {
        this.sectionSelect = res.data.content
      }
    },
    // 获取机台下拉框
    async getFacility() {
      const res = await WordshopPicking.getFacility()
      if (res.success) {
        this.facility = res.data.content
      }
    },
    // 新增
    add() {
      this.addEditReview({id: null})
    },
    // 编辑
    editBtn(row) {
      this.addEditReview({id: row.id})
    },
    // 打开
    addEditReview(query) {
      if(this.$store.state.tagsView.visitedViews.find(item => item.name == 'WorkshopPickingReceipt')){
        this.$message.warning('单据已经打开!')
      }else{
        this.$router.push({name:'WorkshopPickingReceipt', query})
      }
    },
    // 确认
    async affirmReceipts(row) {
      this.showAffirm = true
      this.affirmId = row.id
    },
    // 完成
    async accomplish(row) {
      const res = await WordshopPicking.accomplish(row.id)
      if (res.success) {
        console.log(res)
        this.$message({
          message: '完成成功',
          type: 'success'
        })
        this.crud.refresh()
      }
    }

  }
}
</script>

<style lang="scss" scoped>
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

